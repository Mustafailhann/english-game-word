export type VoiceEngine = 'neural' | 'browser'

export type VoiceProvider = 'edge' | 'google' | 'orpheus'

export type VoicePreset = {
  id: string
  label: string
  shortLabel: string
  provider: VoiceProvider
  accent: 'en-US' | 'en-GB' | 'auto'
  gender: 'female' | 'male' | 'auto'
  requiresGroq?: boolean
}

export const VOICE_PRESETS: VoicePreset[] = [
  {
    id: 'auto',
    label: 'Otomatik · Aksana göre doğal ses (Jenny / Sonia)',
    shortLabel: 'Otomatik (Doğal)',
    provider: 'edge',
    accent: 'auto',
    gender: 'female',
  },
  {
    id: 'edge:en-US-JennyNeural',
    label: 'Jenny · Amerikan Kadın (Doğal & Net)',
    shortLabel: 'Jenny (US Kadın)',
    provider: 'edge',
    accent: 'en-US',
    gender: 'female',
  },
  {
    id: 'edge:en-US-GuyNeural',
    label: 'Guy · Amerikan Erkek (Doğal & Tok)',
    shortLabel: 'Guy (US Erkek)',
    provider: 'edge',
    accent: 'en-US',
    gender: 'male',
  },
  {
    id: 'edge:en-US-AriaNeural',
    label: 'Aria · Amerikan Kadın (Canlı & Akıcı)',
    shortLabel: 'Aria (US Kadın)',
    provider: 'edge',
    accent: 'en-US',
    gender: 'female',
  },
  {
    id: 'edge:en-US-ChristopherNeural',
    label: 'Christopher · Amerikan Erkek (Kurumsal & Sakin)',
    shortLabel: 'Christopher (US Erkek)',
    provider: 'edge',
    accent: 'en-US',
    gender: 'male',
  },
  {
    id: 'edge:en-GB-SoniaNeural',
    label: 'Sonia · Britanya Kadın (Doğal & Net)',
    shortLabel: 'Sonia (UK Kadın)',
    provider: 'edge',
    accent: 'en-GB',
    gender: 'female',
  },
  {
    id: 'edge:en-GB-RyanNeural',
    label: 'Ryan · Britanya Erkek (BBC Tarzı & Net)',
    shortLabel: 'Ryan (UK Erkek)',
    provider: 'edge',
    accent: 'en-GB',
    gender: 'male',
  },
  {
    id: 'google:auto',
    label: 'Google WaveNet · Doğal Ses (Çok Hızlı)',
    shortLabel: 'Google WaveNet',
    provider: 'google',
    accent: 'auto',
    gender: 'female',
  },
  {
    id: 'orpheus:diana',
    label: 'Diana · Groq Orpheus Kadın (Stüdyo)',
    shortLabel: 'Diana (Orpheus)',
    provider: 'orpheus',
    accent: 'en-US',
    gender: 'female',
    requiresGroq: true,
  },
  {
    id: 'orpheus:troy',
    label: 'Troy · Groq Orpheus Erkek (Stüdyo)',
    shortLabel: 'Troy (Orpheus)',
    provider: 'orpheus',
    accent: 'en-US',
    gender: 'male',
    requiresGroq: true,
  },
  {
    id: 'orpheus:hannah',
    label: 'Hannah · Groq Orpheus Kadın (Sıcak)',
    shortLabel: 'Hannah (Orpheus)',
    provider: 'orpheus',
    accent: 'en-US',
    gender: 'female',
    requiresGroq: true,
  },
  {
    id: 'orpheus:daniel',
    label: 'Daniel · Groq Orpheus Erkek (Net)',
    shortLabel: 'Daniel (Orpheus)',
    provider: 'orpheus',
    accent: 'en-US',
    gender: 'male',
    requiresGroq: true,
  },
]

const ALLOWED_EDGE_VOICES = new Set(
  VOICE_PRESETS.filter(v => v.id.startsWith('edge:')).map(v => v.id.slice('edge:'.length)),
)

const LEGACY_VOICE_MAP: Record<string, string> = {
  'edge:en-US-AvaMultilingualNeural': 'edge:en-US-JennyNeural',
  'edge:en-US-AndrewMultilingualNeural': 'edge:en-US-GuyNeural',
  'edge:en-US-EmmaMultilingualNeural': 'edge:en-US-AriaNeural',
  'edge:en-US-BrianMultilingualNeural': 'edge:en-US-ChristopherNeural',
}

export function normalizeVoiceId(voiceId: string | undefined): string {
  if (!voiceId || !voiceId.trim()) return 'auto'
  const trimmed = voiceId.trim()
  return LEGACY_VOICE_MAP[trimmed] ?? trimmed
}

const ALLOWED_ORPHEUS_VOICES = new Set(['diana', 'troy', 'hannah', 'daniel', 'autumn', 'austin'])

export function resolveEdgeVoice(voiceId: string | undefined, accent: 'en-US' | 'en-GB'): string {
  const normalized = normalizeVoiceId(voiceId)
  if (normalized.startsWith('edge:')) {
    const candidate = normalized.slice('edge:'.length)
    if (ALLOWED_EDGE_VOICES.has(candidate)) return candidate
  }
  return accent === 'en-GB' ? 'en-GB-SoniaNeural' : 'en-US-JennyNeural'
}

export function resolveOrpheusVoice(voiceId: string | undefined): string | null {
  if (!voiceId || !voiceId.startsWith('orpheus:')) return null
  const candidate = voiceId.slice('orpheus:'.length).toLowerCase()
  return ALLOWED_ORPHEUS_VOICES.has(candidate) ? candidate : null
}

/**
 * Convert a UI playback rate (0.5..1.25) to an Edge Neural SSML prosody percentage string.
 * Native neural rate sounds natural and clear without audio time-stretching artifacts.
 */
export function rateToSsmlPercent(rate: number): string {
  const clamped = Math.max(0.5, Math.min(1.35, Number.isFinite(rate) ? rate : 1))
  const pct = Math.round(Math.max(-42, Math.min(28, (clamped - 1) * 85)))
  return `${pct >= 0 ? '+' : ''}${pct}%`
}

/**
 * Split longer English passages into natural sentence/clause chunks <= maxLen chars
 * for endpoints with short payload limits (e.g. Google Translate TTS).
 */
export function chunkTextForTts(text: string, maxLen = 180): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim()
  if (!normalized) return []
  if (normalized.length <= maxLen) return [normalized]

  const sentences = normalized.split(/(?<=[.!?])\s+/)
  const chunks: string[] = []
  let current = ''

  const pushPart = (part: string) => {
    const trimmed = part.trim()
    if (!trimmed) return
    if (trimmed.length <= maxLen) {
      if (!current) {
        current = trimmed
      } else if (current.length + 1 + trimmed.length <= maxLen) {
        current = `${current} ${trimmed}`
      } else {
        chunks.push(current)
        current = trimmed
      }
      return
    }
    const clauses = trimmed.split(/(?<=[,;:])\s+/)
    if (clauses.length > 1) {
      for (const c of clauses) pushPart(c)
      return
    }
    for (const word of trimmed.split(/\s+/)) {
      if (!word) continue
      if (word.length > maxLen) {
        if (current) {
          chunks.push(current)
          current = ''
        }
        for (let i = 0; i < word.length; i += maxLen) {
          chunks.push(word.slice(i, i + maxLen))
        }
      } else if (!current) {
        current = word
      } else if (current.length + 1 + word.length <= maxLen) {
        current = `${current} ${word}`
      } else {
        chunks.push(current)
        current = word
      }
    }
  }

  for (const s of sentences) pushPart(s)
  if (current) chunks.push(current)
  return chunks
}

const ROBOTIC_VOICE_RE =
  /espeak|mbrola|festival|speech-?dispatcher|flite|pico|rhvoice|compact|zarvox|trinoids|bubbles|bells|whisper|boing|albert|bad news|good news|bahh|cellos|deranged|hysterical|pipe organ/i

const PREMIUM_NEURAL_RE = /natural|neural|online\s*\(natural\)|aria|ava|andrew|jenny|guy|sonia|ryan|emma|brian|christopher/i
const GOOGLE_VOICE_RE = /^google\s+(us|uk)\s+english/i
const APPLE_ENHANCED_RE = /enhanced|premium|siri|samantha|allison|alex|daniel|karen|moira|serena|tessa|oliver/i

export type BrowserVoiceLike = {
  name: string
  lang: string
  localService?: boolean
}

/**
 * Rank Web Speech API voices by naturalness and locale fit.
 * Explicitly rejects robotic synths like Linux eSpeak (returns negative score).
 */
export function scoreBrowserVoice(voice: BrowserVoiceLike, targetLang: string): number {
  const normLang = voice.lang.toLowerCase().replace('_', '-')
  const normTarget = targetLang.toLowerCase().replace('_', '-')
  if (!normLang.startsWith('en')) return -1000
  if (ROBOTIC_VOICE_RE.test(voice.name)) return -500

  let score = normLang === normTarget ? 40 : 12
  if (PREMIUM_NEURAL_RE.test(voice.name)) score += 100
  else if (GOOGLE_VOICE_RE.test(voice.name)) score += 90
  else if (APPLE_ENHANCED_RE.test(voice.name)) score += 70
  else if (!voice.localService) score += 45
  else score += 15

  return score
}

export function pickBestBrowserVoice<T extends BrowserVoiceLike>(
  voices: readonly T[],
  targetLang: string,
  preferredName?: string,
): T | null {
  if (!voices.length) return null
  if (preferredName) {
    const exact = voices.find(v => v.name === preferredName && scoreBrowserVoice(v, targetLang) > 0)
    if (exact) return exact
  }
  let best: T | null = null
  let bestScore = 0
  for (const v of voices) {
    const s = scoreBrowserVoice(v, targetLang)
    if (s > bestScore) {
      bestScore = s
      best = v
    }
  }
  return best
}
