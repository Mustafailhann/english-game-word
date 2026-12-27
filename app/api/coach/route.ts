import { NextResponse } from 'next/server'
import { z } from 'zod'
import { evaluateLocally, type CoachFeedback } from '@/lib/coach'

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
  const apiKey = process.env.GEMINI_API_KEY?.trim() || request.headers.get('x-gemini-key')?.trim() || ''
  if (!apiKey) {
    return NextResponse.json(evaluateLocally(body))
  }

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash-lite'
  const systemInstruction = `You are a Senior Bank IT Auditor and Business English Coach helping a Turkish learner improve their professional English.
Evaluate the learner's English draft strictly and constructively.
Return ONLY valid JSON matching this exact schema:
{
  "scores": { "technical": 0-100, "clarity": 0-100, "tone": 0-100 },
  "strengths": ["1-3 concise bullet points in Turkish"],
  "improvements": ["1-3 concrete grammar, phrasing, or audit-rigor fixes in Turkish"],
  "rewritten": "A polished Senior IT Auditor English rewrite of the learner's draft (2-4 sentences)",
  "followUp": "One realistic follow-up question in English that an interviewer or system owner would ask next"
}`

  const userPrompt = `Task type: ${body.mode}
Task prompt: ${body.prompt}
${body.context ? `Reference context: ${body.context}\n` : ''}Learner's English draft:
"""
${body.draft}
"""`

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 18000)
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 650,
            responseMimeType: 'application/json',
          },
        }),
      },
    )
    clearTimeout(timeout)

    if (!response.ok) {
      return NextResponse.json(
        evaluateLocally(body, `Gemini API hatası (${response.status}); çevrimdışı rubrik değerlendirmesi kullanıldı.`),
      )
    }

    const payload = await response.json()
    const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text
    if (typeof text !== 'string') {
      return NextResponse.json(evaluateLocally(body, 'Gemini yanıtı okunamadı; çevrimdışı rubrik değerlendirmesi kullanıldı.'))
    }

    const jsonText = text.replace(/^```json\s*|\s*```$/g, '').trim()
    const validated = feedbackSchema.safeParse(JSON.parse(jsonText))
    if (!validated.success) {
      return NextResponse.json(evaluateLocally(body, 'Gemini biçimi beklenenden farklı; çevrimdışı rubrik değerlendirmesi kullanıldı.'))
    }

    const out: CoachFeedback = {
      source: 'gemini',
      model,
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
  } catch {
    return NextResponse.json(
      evaluateLocally(body, 'Gemini bağlantısına ulaşılamadı; çevrimdışı rubrik değerlendirmesi kullanıldı.'),
    )
  }
}
