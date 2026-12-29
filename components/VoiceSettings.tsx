'use client'
import { useEffect, useState } from 'react'
import { AudioLines, Volume2 } from 'lucide-react'
import { getStoredGeminiKey } from '@/lib/coach'
import {
  getLastPlaybackInfo,
  getVoicePrefs,
  listNaturalBrowserVoices,
  setVoicePrefs,
  subscribePlaybackInfo,
  subscribeVoicePrefs,
  type VoicePrefs,
} from '@/lib/speech'
import { VOICE_PRESETS } from '@/lib/voices'
import type { UI } from '@/lib/ui'
import { Toggle } from './Atoms'

const SAMPLE_SENTENCE = 'Good morning! Let us review the access logs before the audit meeting.'

function useVoicePrefs(): VoicePrefs {
  const [prefs, setPrefs] = useState<VoicePrefs>(() => getVoicePrefs())
  useEffect(() => {
    const sync = () => setPrefs(getVoicePrefs())
    sync()
    return subscribeVoicePrefs(sync)
  }, [])
  return prefs
}

export function CompactVoiceSelect({ ui }: { ui: UI }) {
  const prefs = useVoicePrefs()
  const value = prefs.engine === 'browser' ? '__browser__' : prefs.voice

  return (
    <select
      aria-label="Seslendirmen"
      value={value}
      onChange={e => {
        const next = e.target.value
        if (next === '__browser__') {
          setVoicePrefs({ engine: 'browser' })
          ui.toast('Tarayıcı doğal sesi seçildi.')
        } else {
          setVoicePrefs({ engine: 'neural', voice: next })
          const preset = VOICE_PRESETS.find(v => v.id === next)
          ui.toast(`Seslendirmen: ${preset?.shortLabel ?? 'Doğal Ses'}`)
        }
      }}
    >
      <optgroup label="Stüdyo Doğal Sesler (Ücretsiz)">
        {VOICE_PRESETS.filter(v => v.provider === 'edge').map(v => (
          <option key={v.id} value={v.id}>
            {v.shortLabel}
          </option>
        ))}
      </optgroup>
      <optgroup label="Hızlı Doğal Ses">
        {VOICE_PRESETS.filter(v => v.provider === 'google').map(v => (
          <option key={v.id} value={v.id}>
            {v.shortLabel}
          </option>
        ))}
      </optgroup>
      <optgroup label="Groq Orpheus (Stüdyo)">
        {VOICE_PRESETS.filter(v => v.provider === 'orpheus').map(v => (
          <option key={v.id} value={v.id}>
            {v.shortLabel}
          </option>
        ))}
      </optgroup>
      <optgroup label="Çevrimdışı / Yerel">
        <option value="__browser__">Tarayıcı Sesi</option>
      </optgroup>
    </select>
  )
}

export function VoiceSettingsCard({ ui }: { ui: UI }) {
  const prefs = useVoicePrefs()
  const [browserVoices, setBrowserVoices] = useState<SpeechSynthesisVoice[]>([])
  const [hasGroqKey] = useState(() => getStoredGeminiKey().startsWith('gsk_'))
  const [lastPlayed, setLastPlayed] = useState(() => getLastPlaybackInfo())

  useEffect(() => subscribePlaybackInfo(() => setLastPlayed(getLastPlaybackInfo())), [])

  useEffect(() => {
    const refresh = () => setBrowserVoices(listNaturalBrowserVoices(ui.s.prefs.accent))
    refresh()
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.addEventListener?.('voiceschanged', refresh)
      return () => window.speechSynthesis.removeEventListener?.('voiceschanged', refresh)
    }
  }, [ui.s.prefs.accent])

  const activePreset = VOICE_PRESETS.find(v => v.id === prefs.voice) ?? VOICE_PRESETS[0]

  return (
    <section className="panel stack" aria-labelledby="voice-studio-title">
      <div className="between wrap">
        <h2 id="voice-studio-title">
          <AudioLines size={19} /> Seslendirme Stüdyosu
        </h2>
        <span className="tag">
          {prefs.engine === 'neural' ? activePreset.shortLabel : 'Tarayıcı Sesi'}
        </span>
      </div>
      <p>
        Robotik sistem sesleri yerine doğal insan tonlamalı yapay zekâ seslendirmesi kullanılır. Yavaşlatmada
        kelimeler boğuklaşmadan doğal hızda okunur.
      </p>

      <div className="row wrap">
        <Toggle
          active={prefs.engine === 'neural'}
          onClick={() => {
            setVoicePrefs({ engine: 'neural' })
            ui.toast('Yapay Zekâ Doğal Ses motoru aktif.')
          }}
        >
          Yapay Zekâ Doğal Ses (Önerilen)
        </Toggle>
        <Toggle
          active={prefs.engine === 'browser'}
          onClick={() => {
            setVoicePrefs({ engine: 'browser' })
            ui.toast('Tarayıcı sesi seçildi.')
          }}
        >
          Tarayıcı Sesi (Çevrimdışı)
        </Toggle>
      </div>

      {prefs.engine === 'neural' ? (
        <label>
          Seslendirmen
          <select
            aria-label="Seslendirmen seçimi"
            value={prefs.voice}
            onChange={e => {
              const next = e.target.value
              setVoicePrefs({ voice: next })
              const found = VOICE_PRESETS.find(v => v.id === next)
              ui.toast(`Seslendirmen güncellendi: ${found?.shortLabel ?? next}`)
            }}
          >
            <optgroup label="Stüdyo Doğal Sesler (Ücretsiz · Anahtarsız)">
              {VOICE_PRESETS.filter(v => v.provider === 'edge').map(v => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Hızlı Doğal Ses">
              {VOICE_PRESETS.filter(v => v.provider === 'google').map(v => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Groq Orpheus Stüdyo (Groq anahtarı gerekir)">
              {VOICE_PRESETS.filter(v => v.provider === 'orpheus').map(v => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
      ) : (
        <div className="stack">
          {browserVoices.length > 0 ? (
            <label>
              Tarayıcıdaki doğal İngilizce ses
              <select
                aria-label="Tarayıcı sesi"
                value={prefs.browserVoice}
                onChange={e => setVoicePrefs({ browserVoice: e.target.value })}
              >
                <option value="">Otomatik (en doğal ses)</option>
                {browserVoices.map(v => (
                  <option key={v.name} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <small>
              Bu tarayıcıda yerleşik doğal İngilizce ses bulunamadı (robotik eSpeak sesleri otomatik elenir).
              Çevrimiçiysen otomatik olarak Yapay Zekâ Doğal Ses kullanılır.
            </small>
          )}
        </div>
      )}

      {prefs.engine === 'neural' && activePreset.requiresGroq && !hasGroqKey && (
        <small>
          Groq Orpheus sesleri sunucu veya kişisel <code>gsk_…</code> anahtarıyla çalışır; anahtar yoksa
          otomatik olarak ücretsiz stüdyo doğal sese geçer.
        </small>
      )}

      <div className="row wrap">
        <button
          type="button"
          className="ghost"
          onClick={() => ui.speak(SAMPLE_SENTENCE, ui.s.prefs.speed)}
        >
          <Volume2 size={17} /> Örnek Cümleyle Sesi Test Et
        </button>
        {lastPlayed && <small className="mint">Son çalan: {lastPlayed}</small>}
      </div>
    </section>
  )
}
