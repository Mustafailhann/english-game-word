import { NextResponse } from 'next/server'
import { z } from 'zod'
import { evaluateLocally, type CoachFeedback } from '@/lib/coach'
import { callLlmJson } from '@/lib/llm'
import { BYOK_AI_LIMIT, SHARED_AI_LIMIT, checkRateLimit, clientIp, isAllowedOrigin } from '@/lib/rate-limit'

export const maxDuration = 30

const requestSchema = z.object({
  mode: z.enum(['interview', 'writing', 'report']),
  prompt: z.string().trim().min(1).max(1000),
  draft: z.string().trim().min(3).max(4000),
  context: z.string().trim().max(1500).optional(),
})

const feedbackSchema = z.object({
  scores: z.object({
    technical: z.number().min(0).max(100),
    clarity: z.number().min(0).max(100),
    tone: z.number().min(0).max(100),
  }),
  strengths: z.array(z.string()).min(1).max(4),
  improvements: z.array(z.string()).min(1).max(4),
  rewritten: z.string().min(5),
  followUp: z.string().min(5),
})

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ error: 'Bu kaynaktan API erişimine izin verilmiyor.' }, { status: 403 })
  }

  let rawBody: unknown
  try {
    rawBody = await request.json()
  } catch {
    return NextResponse.json({ error: 'Geçersiz istek.' }, { status: 400 })
  }

  const parsed = requestSchema.safeParse(rawBody)
  if (!parsed.success) {
    return NextResponse.json({ error: 'En az birkaç kelimelik İngilizce taslak yaz.' }, { status: 400 })
  }

  const body = parsed.data
  const userKey = request.headers.get('x-gemini-key')?.trim() || ''
  const apiKey =
    userKey ||
    process.env.GROQ_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    ''
  if (!apiKey) {
    return NextResponse.json(evaluateLocally(body))
  }

  const scope = userKey ? 'byok' : 'shared'
  const limitResult = checkRateLimit(`coach:${scope}:${clientIp(request)}`, userKey ? BYOK_AI_LIMIT : SHARED_AI_LIMIT)
  if (!limitResult.ok) {
    return NextResponse.json(
      evaluateLocally(body, `İstek limiti doldu (${limitResult.retryAfterSec} sn bekle); çevrimdışı rubrik değerlendirmesi kullanıldı.`),
      { status: 429, headers: { 'Retry-After': String(limitResult.retryAfterSec) } },
    )
  }

  const systemInstruction = `You are a Senior Bank IT Auditor and Business English Coach helping a Turkish learner improve their professional English.
Evaluate the learner's English draft strictly and constructively.
Return ONLY valid JSON matching this exact schema:
{
  "scores": { "technical": 0-100, "clarity": 0-100, "tone": 0-100 },
  "strengths": ["1-3 concise bullet points in Turkish"],
  "improvements": ["1-3 concrete grammar, phrasing, or audit-rigor fixes in Turkish"],
  "rewritten": "A polished English rewrite of the learner's draft (2-4 sentences)",
  "followUp": "One realistic follow-up question in English that an interviewer or system owner would ask next"
}`

  const userPrompt = `Task type: ${body.mode}
Task prompt: ${body.prompt}
${body.context ? `Reference context: ${body.context}\n` : ''}Learner's English draft:
"""
${body.draft}
"""`

  const res = await callLlmJson({ apiKey, systemInstruction, userPrompt, maxTokens: 650 })
  if (!res.ok) {
    return NextResponse.json(evaluateLocally(body, `${res.error}; çevrimdışı rubrik değerlendirmesi kullanıldı.`))
  }

  const validated = feedbackSchema.safeParse(res.data)
  if (!validated.success) {
    return NextResponse.json(evaluateLocally(body, 'Model biçimi beklenenden farklı; çevrimdışı rubrik değerlendirmesi kullanıldı.'))
  }

  const out: CoachFeedback = {
    source: 'gemini',
    model: res.model,
    scores: {
      technical: Math.round(validated.data.scores.technical),
      clarity: Math.round(validated.data.scores.clarity),
      tone: Math.round(validated.data.scores.tone),
    },
    strengths: validated.data.strengths,
    improvements: validated.data.improvements,
    rewritten: validated.data.rewritten,
    followUp: validated.data.followUp,
  }
  return NextResponse.json(out)
}
