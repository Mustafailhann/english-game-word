import { getStoredGeminiKey } from './coach'
import { normalizeVoiceId, pickBestBrowserVoice, scoreBrowserVoice, type VoiceEngine } from './voices'

export type VoicePrefs = {
  engine: VoiceEngine
  voice: string
  browserVoice: string
}

const VOICE_PREFS_KEY = 'auditquest:voice-prefs-v1'
const DEFAULT_VOICE_PREFS: VoicePrefs = {
  engine: 'neural',
  voice: 'auto',
  browserVoice: '',
}

const listeners = new Set<() => void>()

export function getVoicePrefs(): VoicePrefs {
  if (typeof window === 'undefined') return { ...DEFAULT_VOICE_PREFS }
  try {
    const raw = window.localStorage.getItem(VOICE_PREFS_KEY)
    if (!raw) return { ...DEFAULT_VOICE_PREFS }
    const parsed = JSON.parse(raw) as Partial<VoicePrefs>
    return {
      engine: parsed.engine === 'browser' ? 'browser' : 'neural',
      voice: normalizeVoiceId(typeof parsed.voice === 'string' ? parsed.voice : 'auto'),
      browserVoice: typeof parsed.browserVoice === 'string' ? parsed.browserVoice : '',
    }
  } catch {
    return { ...DEFAULT_VOICE_PREFS }
  }
}

export function setVoicePrefs(patch: Partial<VoicePrefs>): VoicePrefs {
  const next: VoicePrefs = { ...getVoicePrefs(), ...patch }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(VOICE_PREFS_KEY, JSON.stringify(next))
    } catch {
      // ignore storage restrictions
    }
  }
  for (const fn of listeners) fn()
  return next
}

export function subscribeVoicePrefs(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function listNaturalBrowserVoices(targetLang: string): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !window.speechSynthesis) return []
  return window.speechSynthesis
    .getVoices()
    .filter(v => scoreBrowserVoice(v, targetLang) > 0)
    .sort((a, b) => scoreBrowserVoice(b, targetLang) - scoreBrowserVoice(a, targetLang))
}

function loadBrowserVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !window.speechSynthesis) return Promise.resolve([])
  const existing = window.speechSynthesis.getVoices()
  if (existing.length) return Promise.resolve(existing)
  return new Promise(resolve => {
    let settled = false
    const finish = () => {
      if (settled) return
      settled = true
      window.speechSynthesis.removeEventListener?.('voiceschanged', finish)
      resolve(window.speechSynthesis.getVoices())
    }
    window.speechSynthesis.addEventListener?.('voiceschanged', finish)
    setTimeout(finish, 250)
  })
}

type Pack = { bytes: ArrayBuffer; index: Record<string, [number, number]>; offset: number }
type CachedClip = { url: string; rateApplied: boolean; provider: string; voiceUsed: string }

let lastPlaybackInfo = ''
const statusListeners = new Set<() => void>()
function setPlaybackInfo(info: string) {
  lastPlaybackInfo = info
  for (const fn of statusListeners) fn()
}
export function getLastPlaybackInfo(): string {
  return lastPlaybackInfo
}
export function subscribePlaybackInfo(listener: () => void): () => void {
  statusListeners.add(listener)
  return () => {
    statusListeners.delete(listener)
  }
}

const packs = new Map<string, Promise<Pack>>()
const neuralCache = new Map<string, CachedClip>()
const MAX_NEURAL_CACHE = 120

let player: HTMLAudioElement | undefined
let localSrc = ''
let sequence = 0
let stepTimer: ReturnType<typeof setTimeout> | undefined
let inflight: AbortController | undefined

function cacheClip(key: string, clip: CachedClip) {
  if (neuralCache.has(key)) neuralCache.delete(key)
  neuralCache.set(key, clip)
  while (neuralCache.size > MAX_NEURAL_CACHE) {
    const oldest = neuralCache.keys().next().value
    if (!oldest) break
    const evicted = neuralCache.get(oldest)
    neuralCache.delete(oldest)
    if (evicted) URL.revokeObjectURL(evicted.url)
  }
}

function pack(locale: string) {
  const url = '/' + locale.toLowerCase() + '.bin'
  if (!packs.has(url)) {
    packs.set(
      url,
      fetch(url)
        .then(async res => {
          if (!res.ok) throw new Error('Ses paketi bulunamadı')
          const bytes = await res.arrayBuffer()
          const n = new DataView(bytes).getUint32(0, true)
          return {
            bytes,
            index: JSON.parse(new TextDecoder().decode(bytes.slice(4, 4 + n))),
            offset: n + 4,
          }
        })
        .catch(e => {
          packs.delete(url)
          throw e
        }),
    )
  }
  return packs.get(url)!
}

export function stopVoice() {
  sequence++
  if (stepTimer) {
    clearTimeout(stepTimer)
    stepTimer = undefined
  }
  if (inflight) {
    inflight.abort()
    inflight = undefined
  }
  if (typeof window !== 'undefined') window.speechSynthesis?.cancel()
  if (player) {
    player.pause()
    player.onended = null
    player.onerror = null
  }
  if (localSrc) {
    URL.revokeObjectURL(localSrc)
    localSrc = ''
  }
}

async function fetchNeuralClip(
  text: string,
  lang: string,
  rate: number,
  voice: string,
  signal?: AbortSignal,
): Promise<CachedClip | null> {
  const accent = lang.toLowerCase().startsWith('en-gb') ? 'en-GB' : 'en-US'
  const rateBucket = Math.round(Math.max(0.5, Math.min(1.35, rate)) * 20) / 20
  const key = `${voice}|${accent}|${rateBucket}|${text}`
  const hit = neuralCache.get(key)
  if (hit) {
    neuralCache.delete(key)
    neuralCache.set(key, hit)
    return hit
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  const userKey = getStoredGeminiKey()
  if (userKey.startsWith('gsk_')) headers['x-gemini-key'] = userKey

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers,
      signal,
      body: JSON.stringify({ text, accent, voice, rate: rateBucket }),
    })
    if (!res.ok) return null
    const blob = await res.blob()
    if (blob.size < 100) return null
    const clip: CachedClip = {
      url: URL.createObjectURL(blob),
      rateApplied: res.headers.get('X-TTS-Rate-Applied') === '1',
      provider: res.headers.get('X-TTS-Provider') ?? 'neural',
      voiceUsed: res.headers.get('X-TTS-Voice') ?? voice,
    }
    cacheClip(key, clip)
    return clip
  } catch {
    return null
  }
}

function playAudioUrl(
  url: string,
  playbackRate: number,
  current: number,
  onEnd?: () => void,
): Promise<boolean> {
  return new Promise(resolve => {
    if (sequence !== current) {
      resolve(false)
      return
    }
    const audio = new Audio(url)
    audio.preservesPitch = true
    audio.playbackRate = playbackRate
    player = audio
    if (onEnd) {
      audio.onended = () => {
        if (sequence === current) onEnd()
      }
      audio.onerror = () => {
        if (sequence === current) onEnd()
      }
    }
    void audio.play().then(
      () => resolve(true),
      () => resolve(false),
    )
  })
}

async function speakLocalPack(
  text: string,
  lang: string,
  rate: number,
  current: number,
  onEnd?: () => void,
): Promise<boolean> {
  if (sequence !== current) return false
  try {
    const { index, bytes, offset } = await pack(lang)
    if (sequence !== current) return false
    const lookup = Object.hasOwn(index, text)
      ? text
      : Object.hasOwn(index, text.toLowerCase())
        ? text.toLowerCase()
        : ''
    if (!lookup) return false
    const [start, len] = index[lookup]
    if (localSrc) URL.revokeObjectURL(localSrc)
    localSrc = URL.createObjectURL(new Blob([bytes.slice(start + offset, start + offset + len)], { type: 'audio/mpeg' }))
    return await playAudioUrl(localSrc, rate, current, onEnd)
  } catch {
    return false
  }
}

async function speakBrowserNatural(
  text: string,
  lang: string,
  rate: number,
  current: number,
  preferredName: string,
  onEnd?: () => void,
  onFail?: () => void,
): Promise<boolean> {
  if (typeof window === 'undefined' || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return false
  const voices = await loadBrowserVoices()
  if (sequence !== current) return false
  const voice = pickBestBrowserVoice(voices, lang, preferredName)
  if (!voice) return false

  const u = new SpeechSynthesisUtterance(text)
  u.lang = voice.lang || lang
  u.voice = voice
  u.rate = rate
  if (onEnd) u.onend = () => { if (sequence === current) onEnd() }
  u.onerror = e => {
    if (sequence !== current) return
    if (['canceled', 'interrupted'].includes(e.error)) return
    if (onFail) onFail()
    else onEnd?.()
  }
  window.speechSynthesis.speak(u)
  return true
}

export function pronounce(text: string, lang: string, rate: number, notify: (s: string) => void) {
  const cleanText = text.trim()
  if (!cleanText) return
  stopVoice()
  const current = sequence
  const prefs = getVoicePrefs()

  const run = async () => {
    const online = typeof navigator === 'undefined' ? true : navigator.onLine

    const tryNeural = async () => {
      if (!online) return false
      const ctrl = new AbortController()
      inflight = ctrl
      const clip = await fetchNeuralClip(cleanText, lang, rate, prefs.voice, ctrl.signal)
      if (inflight === ctrl) inflight = undefined
      if (!clip || sequence !== current) return false
      setPlaybackInfo(`${clip.voiceUsed} (${clip.provider === 'edge' ? 'Stüdyo Neural' : clip.provider === 'orpheus' ? 'Groq Orpheus' : 'Google WaveNet'})`)
      return await playAudioUrl(clip.url, clip.rateApplied ? 1 : rate, current)
    }

    const tryFallback = async () => {
      if (sequence !== current) return
      const localOk = await speakLocalPack(cleanText, lang, rate, current)
      if (!localOk && sequence === current) {
        notify('Ses açılamadı. Ses düğmesine tekrar dokun veya internet bağlantını kontrol et.')
      }
    }

    if (prefs.engine === 'neural') {
      if (await tryNeural()) return
      if (sequence !== current) return
      const browserOk = await speakBrowserNatural(cleanText, lang, rate, current, prefs.browserVoice, undefined, () => {
        void tryFallback()
      })
      if (browserOk) return
      await tryFallback()
      return
    }

    // Browser engine selected: try natural browser voice first, upgrade to neural if OS only has robotic synths
    const browserOk = await speakBrowserNatural(cleanText, lang, rate, current, prefs.browserVoice, undefined, () => {
      void tryNeural().then(ok => {
        if (!ok) void tryFallback()
      })
    })
    if (browserOk) return
    if (sequence !== current) return
    if (await tryNeural()) return
    await tryFallback()
  }

  void run()
}

/**
 * Speak a sentence word-by-word with explicit pauses between words using the active
 * studio neural voice (with lookahead prefetching) so adjacent English sounds never blur together.
 */
export function pronounceWordByWord(
  text: string,
  lang: string,
  notify: (s: string) => void,
  onWord?: (index: number) => void,
) {
  stopVoice()
  const current = sequence
  const words = text.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return
  const prefs = getVoicePrefs()
  const online = typeof navigator === 'undefined' ? true : navigator.onLine
  const cleanTokens = words.map(w => w.replace(/^["'“”‘’(]+|["'“”‘’).,!?;:]+$/g, '') || w)
  const prefetched = new Map<number, Promise<CachedClip | null>>()

  const warmIndex = (i: number) => {
    if (i < 0 || i >= cleanTokens.length || prefetched.has(i)) return
    if (prefs.engine !== 'neural' || !online) return
    prefetched.set(i, fetchNeuralClip(cleanTokens[i], lang, 0.9, prefs.voice))
  }

  const speakIndex = async (i: number) => {
    if (sequence !== current) return
    if (i >= words.length) {
      onWord?.(-1)
      return
    }
    onWord?.(i)
    const token = cleanTokens[i]

    // Pre-fetch the next 2 words while the current word plays for seamless pacing
    warmIndex(i + 1)
    warmIndex(i + 2)

    const scheduleNext = () => {
      if (sequence !== current) return
      stepTimer = setTimeout(() => {
        void speakIndex(i + 1)
      }, 320)
    }

    if (prefs.engine === 'neural' && online) {
      warmIndex(i)
      const clip = await prefetched.get(i)
      if (sequence !== current) return
      if (clip) {
        const ok = await playAudioUrl(clip.url, clip.rateApplied ? 1 : 0.9, current, scheduleNext)
        if (ok) return
      }
    }

    if (sequence !== current) return
    const browserOk = await speakBrowserNatural(token, lang, 0.88, current, prefs.browserVoice, scheduleNext, scheduleNext)
    if (browserOk) return

    if (sequence !== current) return
    const localOk = await speakLocalPack(token, lang, 0.9, current, scheduleNext)
    if (localOk) return

    if (sequence === current) {
      if (i === 0) {
        onWord?.(-1)
        notify('Tane tane seslendirme için internet bağlantısı veya tarayıcıda doğal İngilizce ses gerekiyor.')
      } else {
        scheduleNext()
      }
    }
  }

  warmIndex(0)
  warmIndex(1)
  void speakIndex(0)
}
