import { NextResponse } from 'next/server'
import { z } from 'zod'
import { chatScenarios, offlineChatFallback } from '@/lib/ai-studio'
import { callLlmJson } from '@/lib/llm'
import { BYOK_AI_LIMIT, SHARED_AI_LIMIT, checkRateLimit, clientIp, isAllowedOrigin } from '@/lib/rate-limit'

export const maxDuration = 30

const chatSchema = z.object({
  mode: z.literal('chat'),
  scenarioId: z.string().min(1),
  level: z.string().min(1).max(30),
  history: z.array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(1500) })).max(20),
  message: z.string().trim().min(1).max(1500),
})

const extractSchema = z.object({
  mode: z.literal('extract'),
  text: z.string().trim().min(10).max(12000),
  level: z.string().min(1).max(30),
})

const storySchema = z.object({
  mode: z.literal('story'),
  topic: z.string().trim().min(2).max(200),
  level: z.string().min(1).max(30),
  targetWords: z.array(z.string().max(80)).max(8),
})

const bodySchema = z.discriminatedUnion('mode', [chatSchema, extractSchema, storySchema])

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ error: 'Bu kaynaktan API erişimine izin verilmiyor.' }, { status: 403 })
  }

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ error: 'Geçersiz istek.' }, { status: 400 })
  }

  const parsed = bodySchema.safeParse(raw)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Eksik veya geçersiz alanlar.' }, { status: 400 })
  }

  const body = parsed.data
  const userKey = request.headers.get('x-gemini-key')?.trim() || ''
  const apiKey =
    userKey ||
    process.env.GROQ_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    ''

  if (apiKey) {
    const scope = userKey ? 'byok' : 'shared'
    const limitResult = checkRateLimit(`ai:${scope}:${clientIp(request)}`, userKey ? BYOK_AI_LIMIT : SHARED_AI_LIMIT)
    if (!limitResult.ok) {
      return NextResponse.json(
        { error: `Çok fazla AI isteği gönderildi. Lütfen ${limitResult.retryAfterSec} saniye sonra tekrar dene veya Profil → AI Koç bölümüne kendi anahtarını ekle.` },
        { status: 429, headers: { 'Retry-After': String(limitResult.retryAfterSec) } },
      )
    }
  }

  if (body.mode === 'chat') {
    const scenario = chatScenarios.find(s => s.id === body.scenarioId) ?? chatScenarios[0]
    if (!apiKey) {
      return NextResponse.json(
        offlineChatFallback(body.message, scenario.title, 'Canlı sohbet için Profil → AI Koç bölümüne Groq (ücretsiz) veya Gemini anahtarını gir.'),
      )
    }

    const sys = `${scenario.systemGoal}
The learner is a Turkish speaker at roughly ${body.level} English level.
Keep your reply natural, friendly, 2-3 sentences, ending with a natural follow-up question.
Return ONLY valid JSON:
{
  "reply": "Your natural English reply in character",
  "replyTr": "Natural Turkish translation of your reply",
  "correction": "A more natural English way to say the learner's last message (or praise + slight upgrade if already great)",
  "tipTr": "One short practical Turkish tip about phrasing, grammar, or spoken expression"
}`
    const transcript = [...body.history.slice(-8), { role: 'user' as const, text: body.message }]
      .map(m => `${m.role === 'user' ? 'Learner' : scenario.partner}: ${m.text}`)
      .join('\n')

    const res = await callLlmJson({ apiKey, systemInstruction: sys, userPrompt: `Conversation so far:\n${transcript}`, maxTokens: 650 })
    if (!res.ok || typeof res.data.reply !== 'string') {
      return NextResponse.json(offlineChatFallback(body.message, scenario.title, `${res.ok ? 'Yanıt okunamadı' : res.error}; çevrimdışı yanıt gösteriliyor.`))
    }
    return NextResponse.json({
      source: 'gemini',
      model: res.model,
      reply: String(res.data.reply),
      replyTr: String(res.data.replyTr ?? ''),
      correction: String(res.data.correction ?? ''),
      tipTr: String(res.data.tipTr ?? ''),
    })
  }

  if (body.mode === 'extract') {
    if (!apiKey) {
      return NextResponse.json({
        source: 'local',
        items: [],
        notice: 'Metinden otomatik kelime çıkarmak için Profil → AI Koç bölümünden Groq (ücretsiz) veya Gemini anahtarını kaydet.',
      })
    }

    const sys = `You are an English vocabulary extractor for a Turkish learner at ${body.level} level.
From the user's English text (YouTube transcript, movie dialogue, or article), extract the 8 to 12 most useful vocabulary words, phrasal verbs, or everyday idioms worth learning.
Return ONLY valid JSON:
{
  "items": [
    {
      "en": "english word or phrasal verb",
      "tr": "concise natural Turkish meaning",
      "ex": "natural English example sentence containing the exact term",
      "translation": "Turkish translation of the example sentence",
      "cat": "YouTube"
    }
  ]
}`
    const res = await callLlmJson({ apiKey, systemInstruction: sys, userPrompt: `Source text:\n"""\n${body.text}\n"""`, maxTokens: 1200 })
    const rawItems = res.ok && Array.isArray(res.data.items) ? res.data.items : []
    const items = rawItems
      .filter((x: unknown): x is Record<string, unknown> => Boolean(x && typeof x === 'object'))
      .map((x: Record<string, unknown>) => ({
        en: String(x.en ?? '').trim().slice(0, 200),
        tr: String(x.tr ?? '').trim().slice(0, 200),
        ex: String(x.ex ?? '').trim().slice(0, 600),
        translation: String(x.translation ?? '').trim().slice(0, 600),
        cat: String(x.cat ?? 'YouTube').trim().slice(0, 60) || 'YouTube',
      }))
      .filter((x: { en: string; tr: string }) => x.en && x.tr)

    if (!items.length) {
      return NextResponse.json({
        source: 'local',
        items: [],
        notice: `${res.ok ? 'Kelime çıkarılamadı' : res.error}. Daha uzun bir İngilizce metin veya altyazı dene.`,
      })
    }
    return NextResponse.json({ source: 'gemini', model: res.ok ? res.model : undefined, items })
  }

  // mode === 'story'
  if (!apiKey) {
    return NextResponse.json({
      source: 'local',
      title: `${body.topic} — Örnek Metin`,
      story: `Yesterday I watched a short clip about ${body.topic}. Even when the host spoke quickly, I listened for the main idea instead of translating every word. After watching it twice, I picked up three useful expressions I can actually use in conversation.`,
      storyTr: `Dün ${body.topic} hakkında kısa bir video izledim. Sunucu hızlı konuşsa bile her kelimeyi çevirmek yerine ana fikre odaklandım. İki kez izledikten sonra sohbette gerçekten kullanabileceğim üç faydalı ifade kaptım.`,
      questions: [
        { q: 'What did the speaker focus on when the host spoke fast?', options: ['The main idea', 'Every single letter', 'Background music'] },
        { q: 'How many times did the speaker watch the clip?', options: ['Twice', 'Ten times', 'Zero times'] },
        { q: 'What was the result of watching it twice?', options: ['Picked up three useful expressions', 'Forgot the topic', 'Turned off the computer'] },
      ],
      notice: 'Kişiselleştirilmiş hikâye için Profil → AI Koç bölümüne Groq (ücretsiz) veya Gemini anahtarını kaydet.',
    })
  }

  const targets = body.targetWords.length ? `Naturally weave in these target words if they fit: ${body.targetWords.join(', ')}.` : ''
  const sys = `You are a Comprehensible Input (Krashen i+1) English author writing for a Turkish learner at ${body.level} level.
Write an engaging, natural 110-140 word English passage or short dialogue on the requested topic. ${targets}
Return ONLY valid JSON:
{
  "title": "Short engaging English title",
  "story": "110-140 word natural English text",
  "storyTr": "Natural Turkish translation",
  "questions": [
    { "q": "Comprehension question 1?", "options": ["Correct answer", "Plausible wrong 1", "Plausible wrong 2"] },
    { "q": "Comprehension question 2?", "options": ["Correct answer", "Plausible wrong 1", "Plausible wrong 2"] },
    { "q": "Main idea question?", "options": ["Correct answer", "Plausible wrong 1", "Plausible wrong 2"] }
  ]
}
IMPORTANT: In each question's "options" array, index 0 MUST always be the correct answer.`

  const res = await callLlmJson({ apiKey, systemInstruction: sys, userPrompt: `Topic: ${body.topic}`, maxTokens: 1000 })
  if (!res.ok || typeof res.data.story !== 'string' || !Array.isArray(res.data.questions)) {
    return NextResponse.json({
      source: 'local',
      title: `${body.topic} — Mini Pratik`,
      story: `Today I spent some time exploring ${body.topic} in English. Reading short, natural stories at the right level makes new expressions stick without boring memorization.`,
      storyTr: `Bugün İngilizce olarak ${body.topic} konusunu incelemeye biraz zaman ayırdım. Doğru seviyede kısa ve doğal metinler okumak, sıkıcı ezber olmadan yeni ifadelerin akılda kalmasını sağlar.`,
      questions: [
        { q: 'What makes new expressions stick according to the text?', options: ['Reading natural stories at the right level', 'Memorizing random dictionaries', 'Avoiding listening'] },
        { q: 'What language did the speaker use?', options: ['English', 'French', 'Japanese'] },
        { q: 'What is the tone of the passage?', options: ['Encouraging and practical', 'Angry', 'Confused'] },
      ],
      notice: `${res.ok ? 'Hikâye üretilemedi' : res.error}; çevrimdışı örnek gösteriliyor.`,
    })
  }

  const questions = res.data.questions
    .filter((q: unknown): q is { q: string; options: string[] } => Boolean(q && typeof q === 'object' && Array.isArray((q as { options?: unknown }).options) && (q as { options: unknown[] }).options.length >= 3))
    .slice(0, 3)
    .map((q: { q: string; options: string[] }) => ({
      q: String(q.q),
      options: [String(q.options[0]), String(q.options[1]), String(q.options[2])] as [string, string, string],
    }))

  return NextResponse.json({
    source: 'gemini',
    model: res.model,
    title: String(res.data.title ?? body.topic),
    story: String(res.data.story),
    storyTr: String(res.data.storyTr ?? ''),
    questions,
  })
}
