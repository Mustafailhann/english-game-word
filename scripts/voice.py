"""Rebuild the offline voice packs using Linux eSpeak NG and LAME.

node --import tsx --input-type=module -e 'import w from "./data/words.ts"; console.log(JSON.stringify(w.seed))' | python3 scripts/voice.py
"""
import ctypes as ct
import json
import sys
from pathlib import Path

terms = json.load(sys.stdin)
speech = ct.CDLL("libespeak-ng.so.1")
mp3 = ct.CDLL("libmp3lame.so.0")
rate = speech.espeak_Initialize(2, 0, None, 0)
assert rate > 0
mp3.lame_init.restype = ct.c_void_p
speech.espeak_SetParameter(1, 145, 0)
chunks = []

@ct.CFUNCTYPE(ct.c_int, ct.POINTER(ct.c_short), ct.c_int, ct.c_void_p)
def collect(wave, length, events):
    if wave and length:
        chunks.append(ct.string_at(wave, length * 2))
    return 0

speech.espeak_SetSynthCallback(collect)

def pronounce(text):
    chunks.clear()
    data = text.encode('utf8')
    assert speech.espeak_Synth(data, len(data)+1, 0, 1, 0, 1, None, None) == 0
    raw = b''.join(chunks)
    assert len(raw) > 1500
    encoder = ct.c_void_p(mp3.lame_init())
    mp3.lame_set_num_channels(encoder, 1)
    mp3.lame_set_in_samplerate(encoder, rate)
    mp3.lame_set_brate(encoder, 48)
    mp3.lame_set_bWriteVbrTag(encoder, 0)
    assert mp3.lame_init_params(encoder) == 0
    buf = ct.create_string_buffer(len(raw)+8192)
    n = mp3.lame_encode_buffer(encoder, raw, raw, len(raw)//2, buf, len(buf))
    assert n > 0
    result = buf.raw[:n]
    n = mp3.lame_encode_flush(encoder, buf, len(buf))
    assert n >= 0
    mp3.lame_close(encoder)
    return result + buf.raw[:n]

for voice in ['en-us','en-gb']:
    assert speech.espeak_SetVoiceByName(b'en' if voice == 'en-gb' else voice.encode()) == 0
    index = {}
    payload = bytearray()
    for row in terms:
        for field in ['en','ex','technical']:
            phrase = row.get(field)
            if phrase and phrase not in index:
                data = pronounce(phrase)
                index[phrase] = [len(payload), len(data)]
                payload.extend(data)
    header = json.dumps(index).encode()
    Path('public/'+voice+'.bin').write_bytes(len(header).to_bytes(4,'little')+header+payload)
    print(voice, len(index), len(payload))
