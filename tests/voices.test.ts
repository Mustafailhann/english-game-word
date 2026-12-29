import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  chunkTextForTts,
  pickBestBrowserVoice,
  rateToSsmlPercent,
  resolveEdgeVoice,
  resolveOrpheusVoice,
  scoreBrowserVoice,
} from '../lib/voices'

test('resolveEdgeVoice selects accent-matched neural defaults and rejects unknown voices', () => {
  assert.equal(resolveEdgeVoice('auto', 'en-US'), 'en-US-JennyNeural')
  assert.equal(resolveEdgeVoice('auto', 'en-GB'), 'en-GB-SoniaNeural')
  assert.equal(resolveEdgeVoice('edge:en-US-GuyNeural', 'en-US'), 'en-US-GuyNeural')
  assert.equal(resolveEdgeVoice('edge:en-GB-RyanNeural', 'en-US'), 'en-GB-RyanNeural')
  // Legacy MultilingualNeural IDs automatically map to verified fast neural voices
  assert.equal(resolveEdgeVoice('edge:en-US-AvaMultilingualNeural', 'en-US'), 'en-US-JennyNeural')
  assert.equal(resolveEdgeVoice('edge:en-US-AndrewMultilingualNeural', 'en-US'), 'en-US-GuyNeural')
  // Unknown or malicious voice string falls back safely to allowlisted default
  assert.equal(resolveEdgeVoice('edge:evil<script>', 'en-US'), 'en-US-JennyNeural')
})

test('resolveOrpheusVoice validates allowlisted Orpheus personas', () => {
  assert.equal(resolveOrpheusVoice('orpheus:diana'), 'diana')
  assert.equal(resolveOrpheusVoice('orpheus:TROY'), 'troy')
  assert.equal(resolveOrpheusVoice('orpheus:unknown'), null)
  assert.equal(resolveOrpheusVoice('edge:en-US-AvaMultilingualNeural'), null)
})

test('rateToSsmlPercent converts playback rates to natural SSML prosody percentages', () => {
  assert.equal(rateToSsmlPercent(1), '+0%')
  assert.equal(rateToSsmlPercent(0.75), '-21%')
  assert.equal(rateToSsmlPercent(0.5), '-42%')
  assert.equal(rateToSsmlPercent(1.25), '+21%')
})

test('chunkTextForTts splits long passages cleanly without exceeding chunk limit', () => {
  const short = chunkTextForTts('Check the firewall logs.', 180)
  assert.deepEqual(short, ['Check the firewall logs.'])

  const longPassage =
    'During the quarterly IT audit, we verified privileged access reviews across core banking systems. ' +
    'Several dormant service accounts lacked documented owner approval, and change tickets missed post-implementation testing evidence. ' +
    'Management agreed to revoke unused credentials and enforce automated alerts before the next review cycle.'
  const chunks = chunkTextForTts(longPassage, 150)
  assert.ok(chunks.length >= 2)
  assert.ok(chunks.every(c => c.length <= 150))
  assert.equal(chunks.join(' '), longPassage)
})

test('browser voice ranking rejects robotic eSpeak and prefers cloud/neural voices over localService', () => {
  const voices = [
    { name: 'English (America) espeak', lang: 'en-US', localService: true },
    { name: 'speech-dispatcher en-US', lang: 'en-US', localService: true },
    { name: 'Microsoft David Desktop', lang: 'en-US', localService: true },
    { name: 'Google US English', lang: 'en-US', localService: false },
    { name: 'Microsoft Ava Online (Natural) - English (United States)', lang: 'en-US', localService: false },
    { name: 'Türkçe (tr-TR)', lang: 'tr-TR', localService: true },
  ]

  assert.ok(scoreBrowserVoice(voices[0], 'en-US') < 0)
  assert.ok(scoreBrowserVoice(voices[1], 'en-US') < 0)
  assert.ok(scoreBrowserVoice(voices[5], 'en-US') < 0)

  const best = pickBestBrowserVoice(voices, 'en-US')
  assert.equal(best?.name, 'Microsoft Ava Online (Natural) - English (United States)')

  // If ONLY robotic Linux eSpeak voices exist, pickBestBrowserVoice returns null
  const linuxOnly = [voices[0], voices[1]]
  assert.equal(pickBestBrowserVoice(linuxOnly, 'en-US'), null)
})
