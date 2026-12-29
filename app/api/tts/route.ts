import { NextResponse } from 'next/server'
import { z } from 'zod'
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts'
import { TTS_LIMIT, checkRateLimit, clientIp, isAllowedOrigin } from '@/lib/rate-limit'
import { chunkTextForTts, rateToSsmlPercent, resolveEdgeVoice, resolveOrpheusVoice } from '@/lib/voices'

export const runtime = 'nodejs'
export const maxDuration = 20

const requestSchema = z.object({
  text: z.string().trim().min(1).max(1500),
  accent: z.enum(['en-US', 'en-GB']).default('en-US'),
  voice: z.string().trim().max(80).optional(),
  rate: z.number().min(0.5).max(1.35).default(1),
})

type CachedAudio = {
  bytes: Uint8Array
  contentType: string
  provider: string
  voiceUsed: string
  rateApplied: boolean
}

const MAX_CACHE = 160
const audioCache = new Map<string, CachedAudio>()

function cacheGet(key: string): CachedAudio | undefined {
  const hit = audioCache.get(key)
  if (!hit) return undefined
  audioCache.delete(key)
  audioCache.set(key, hit)
  return hit
}

function cacheSet(key: string, entry: CachedAudio) {
  if (audioCache.has(key)) audioCache.delete(key)
  audioCache.set(key, entry)
  while (audioCache.size > MAX_CACHE) {
    const oldest = audioCache.keys().next().value
    if (oldest) audioCache.delete(oldest)
    else break
  }
}

async function synthesizeEdge(text: string, voiceName: string, rate: number): Promise<Uint8Array | null> {
  const tts = new MsEdgeTTS()
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const work = (async () => {
      await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3)
      const { audioStream } = tts.toStream(text, { rate: rateToSsmlPercent(rate) })
      const chunks: Buffer[] = []
      for await (const chunk of audioStream) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
      }
      return chunks.length ? new Uint8Array(Buffer.concat(chunks)) : null
    })()

    const timeout = new Promise<null>(resolve => {
      timer = setTimeout(() => resolve(null), 4800)
    })

    const result = await Promise.race([work, timeout])
    return result && result.byteLength > 100 ? result : null
  } catch {
    return null
  } finally {
    if (timer) clearTimeout(timer)
    try {
      tts.close()
    } catch {
      // ignore close errors
    }
  }
}

async function synthesizeGoogle(text: string, accent: 'en-US' | 'en-GB'): Promise<Uint8Array | null> {
  const parts = chunkTextForTts(text, 180)
  if (!parts.length) return null

  const buffers: Buffer[] = []
  for (const part of parts) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5000)
    try {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(accent)}&q=${encodeURIComponent(part)}`
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/134.0.0.0 Safari/537.36' },
        signal: controller.signal,
      })
      if (!res.ok) return null
      const buf = Buffer.from(await res.arrayBuffer())
      if (buf.byteLength < 100) return null
      buffers.push(buf)
    } catch {
      return null
    } finally {
      clearTimeout(timeout)
    }
  }
  return new Uint8Array(Buffer.concat(buffers))
}

async function synthesizeOrpheus(text: string, voice: string, apiKey: string): Promise<Uint8Array | null> {
  if (!apiKey.startsWith('gsk_') || text.length > 195) return null
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 7500)
  try {
    const res = await fetch('https://api.groq.com/openai/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: 'canopylabs/orpheus-v1-english',
        voice,
        input: text,
        response_format: 'wav',
      }),
    })
    if (!res.ok) return null
    const buf = new Uint8Array(await res.arrayBuffer())
    return buf.byteLength > 200 ? buf : null
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

function audioResponse(entry: CachedAudio) {
  return new NextResponse(Buffer.from(entry.bytes), {
    status: 200,
    headers: {
      'Content-Type': entry.contentType,
      'Cache-Control': 'private, max-age=86400',
      'X-TTS-Provider': entry.provider,
      'X-TTS-Voice': entry.voiceUsed,
      'X-TTS-Rate-Applied': entry.rateApplied ? '1' : '0',
    },
  })
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ error: 'Bu kaynaktan seslendirme erişimine izin verilmiyor.' }, { status: 403 })
  }

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: 'Geçersiz istek.' }, { status: 400 })
  }

  const parsed = requestSchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Seslendirilecek metin geçersiz.' }, { status: 400 })
  }

  const limit = checkRateLimit(`tts:${clientIp(request)}`, TTS_LIMIT)
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'Seslendirme isteği geçici olarak sınırlandı.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } },
    )
  }

  const { text, accent, voice = 'auto', rate } = parsed.data
  const rateBucket = Math.round(rate * 20) / 20
  const cacheKey = `${voice}|${accent}|${rateBucket}|${text}`
  const cached = cacheGet(cacheKey)
  if (cached) return audioResponse(cached)

  const headerKey = request.headers.get('x-gemini-key')?.trim() || ''
  const groqKey = headerKey.startsWith('gsk_')
    ? headerKey
    : process.env.GROQ_API_KEY?.trim()?.startsWith('gsk_')
      ? process.env.GROQ_API_KEY.trim()
      : ''

  // 1. Explicit Groq Orpheus studio voice
  const orpheusVoice = resolveOrpheusVoice(voice)
  if (orpheusVoice && groqKey) {
    const wav = await synthesizeOrpheus(text, orpheusVoice, groqKey)
    if (wav) {
      const entry: CachedAudio = {
        bytes: wav,
        contentType: 'audio/wav',
        provider: 'orpheus',
        voiceUsed: orpheusVoice,
        rateApplied: false,
      }
      cacheSet(cacheKey, entry)
      return audioResponse(entry)
    }
  }

  // 2. Explicit Google WaveNet fast voice
  if (voice === 'google:auto') {
    const mp3 = await synthesizeGoogle(text, accent)
    if (mp3) {
      const entry: CachedAudio = {
        bytes: mp3,
        contentType: 'audio/mpeg',
        provider: 'google',
        voiceUsed: `google-${accent}`,
        rateApplied: false,
      }
      cacheSet(cacheKey, entry)
      return audioResponse(entry)
    }
  }

  // 3. Default / Edge Neural studio voice (Ava, Andrew, Emma, Brian, Sonia, Ryan)
  const edgeVoice = resolveEdgeVoice(voice, accent)
  const edgeAudio = await synthesizeEdge(text, edgeVoice, rateBucket)
  if (edgeAudio) {
    const entry: CachedAudio = {
      bytes: edgeAudio,
      contentType: 'audio/mpeg',
      provider: 'edge',
      voiceUsed: edgeVoice,
      rateApplied: true,
    }
    cacheSet(cacheKey, entry)
    return audioResponse(entry)
  }

  // 4. Server-side automatic fallback to Google WaveNet (never fails if Edge WS is blocked)
  const fallbackGoogle = await synthesizeGoogle(text, accent)
  if (fallbackGoogle) {
    const entry: CachedAudio = {
      bytes: fallbackGoogle,
      contentType: 'audio/mpeg',
      provider: 'google',
      voiceUsed: `google-${accent}`,
      rateApplied: false,
    }
    cacheSet(cacheKey, entry)
    return audioResponse(entry)
  }

  return NextResponse.json({ error: 'Sunucu seslendirmesi şu an yanıt vermiyor.' }, { status: 503 })
}
