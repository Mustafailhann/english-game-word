import { getStoredGeminiKey } from './coach'

export type ChatScenario = {
  id: string
  category: 'Günlük & Medya' | 'Mesleki & Denetim'
  title: string
  partner: string
  opening: string
  openingTr: string
  systemGoal: string
}

export const chatScenarios: ChatScenario[] = [
  {
    id: 'movie-chat',
    category: 'Günlük & Medya',
    title: 'Dizi & Film Sohbeti',
    partner: 'Sam (Arkadaşın)',
    opening: 'Hey! Did you watch anything good on Netflix or YouTube lately? I am looking for a new series to start tonight.',
    openingTr: 'Selam! Son zamanlarda Netflix veya YouTube’da güzel bir şey izledin mi? Bu gece başlamak için yeni bir dizi arıyorum.',
    systemGoal: 'Act as a friendly native English-speaking friend chatting casually about movies, TV series, and YouTube videos. Use natural everyday expressions and phrasal verbs.',
  },
  {
    id: 'coffee-chat',
    category: 'Günlük & Medya',
    title: 'Kafede Günlük Sohbet',
    partner: 'Maya (Kafedeki arkadaşın)',
    opening: 'I finally grabbed us a quiet table by the window! How has your week been going so far?',
    openingTr: 'Sonunda cam kenarında sakin bir masa buldum! Haftan şu ana kadar nasıl gidiyor?',
    systemGoal: 'Act as a warm friend catching up at a coffee shop. Talk about daily life, weekend plans, hobbies, and food using natural conversational English.',
  },
  {
    id: 'travel-airport',
    category: 'Günlük & Medya',
    title: 'Seyahat & Havaalanı',
    partner: 'Alex (Görevli / Yol arkadaşı)',
    opening: 'Welcome! Are you flying direct today, or do you have a layover? Let me know if you need help finding your gate or checking your bag.',
    openingTr: 'Hoş geldiniz! Bugün direkt mi uçuyorsunuz yoksa aktarmanız mı var? Kapınızı bulmak veya bagaj vermek için yardıma ihtiyacınız olursa söyleyin.',
    systemGoal: 'Act as a helpful airport/travel companion practicing real-world travel English (boarding, hotel, directions, restaurants).',
  },
  {
    id: 'youtube-tech',
    category: 'Günlük & Medya',
    title: 'YouTube & Teknoloji Muhabbeti',
    partner: 'Leo (İçerik üreticisi)',
    opening: 'I just watched a wild tech review on YouTube about AI gadgets. What kind of channels or podcasts do you usually follow?',
    openingTr: 'Az önce YouTube’da yapay zekâ cihazlarıyla ilgili acayip bir inceleme izledim. Sen genelde ne tür kanallar veya podcastler takip ediyorsun?',
    systemGoal: 'Act as a curious friend discussing YouTube videos, podcasts, tech gadgets, and productivity habits in natural spoken English.',
  },
  {
    id: 'audit-interview',
    category: 'Mesleki & Denetim',
    title: 'BT Denetimi Mülakatı',
    partner: 'Claire (Denetim Müdürü)',
    opening: 'Thanks for joining today. To start, could you tell me a bit about your background and what interests you most about IT audit?',
    openingTr: 'Bugün katıldığınız için teşekkürler. Başlarken kısaca geçmişinizden ve BT denetiminde en çok neyin ilginizi çektiğinden bahseder misiniz?',
    systemGoal: 'Act as a supportive but realistic Bank IT Audit Manager interviewing a candidate in English. Ask practical follow-up questions about controls, access reviews, SQL, or risk.',
  },
  {
    id: 'audit-pushback',
    category: 'Mesleki & Denetim',
    title: 'Sistem Sahibiyle Bulgu Toplantısı',
    partner: 'David (BT Operasyon Lideri)',
    opening: 'Thanks for setting up this call. About the two former contractor accounts—their VPN was already disabled, so do we really need to log a formal finding?',
    openingTr: 'Bu görüşmeyi ayarladığınız için teşekkürler. İki eski yüklenici hesabıyla ilgili—VPN’leri zaten kapatılmıştı, yine de resmi bulgu yazmamız şart mı?',
    systemGoal: 'Act as an IT Operations Lead pushing back mildly on an audit observation. Respond realistically to the user’s diplomacy, evidence requests, and reasoning.',
  },
]

export type ChatTurn = {
  role: 'user' | 'assistant'
  text: string
  tr?: string
  correction?: string
  tipTr?: string
}

export type ChatReply = {
  source: 'gemini' | 'local'
  model?: string
  reply: string
  replyTr: string
  correction: string
  tipTr: string
  notice?: string
}

export type ExtractedVocabItem = {
  en: string
  tr: string
  ex: string
  translation: string
  cat: string
}

export type ExtractResponse = {
  source: 'gemini' | 'local'
  model?: string
  items: ExtractedVocabItem[]
  notice?: string
}

export type GeneratedStory = {
  source: 'gemini' | 'local'
  model?: string
  title: string
  story: string
  storyTr: string
  questions: { q: string; options: [string, string, string] }[]
  notice?: string
}

async function postAi<T>(body: unknown): Promise<T> {
  const key = getStoredGeminiKey()
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (key) headers['x-gemini-key'] = key
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`API ${res.status}`)
  return (await res.json()) as T
}

export function offlineChatFallback(userMessage: string, scenarioTitle: string, notice?: string): ChatReply {
  const short = userMessage.trim().split(/\s+/).length < 6
  return {
    source: 'local',
    reply: `That makes sense! Could you tell me a little more about that in the context of ${scenarioTitle}? What happened next, or what would you recommend?`,
    replyTr: 'Mantıklı! Bu konuda biraz daha detay verebilir misin? Sonrasında ne oldu veya ne önerirsin?',
    correction: short
      ? 'Yanıtını tam bir cümle + kısa bir gerekçe ile genişletmeyi dene (ör. “Actually, I really enjoyed it because…”).'
      : 'Cümlen anlaşılır görünüyor; canlı gramer ve doğallık düzeltmesi için Gemini anahtarının aktif olduğundan emin ol.',
    tipTr: 'Kısa cevaplar yerine “because / actually / for example” ile 2 cümle kurmak akıcılığı hızlandırır.',
    notice: notice ?? 'Çevrimdışı modda basit yanıt üretildi. Canlı Gemini Flash sohbeti için Profil → AI Koç anahtarını kontrol et.',
  }
}

export async function sendAiChat(params: {
  scenarioId: string
  level: string
  history: { role: 'user' | 'assistant'; text: string }[]
  message: string
}): Promise<ChatReply> {
  const scenario = chatScenarios.find(s => s.id === params.scenarioId) ?? chatScenarios[0]
  try {
    return await postAi<ChatReply>({ mode: 'chat', ...params })
  } catch {
    return offlineChatFallback(params.message, scenario.title, 'Sunucuya ulaşılamadı; çevrimdışı yanıt kullanıldı.')
  }
}

export async function extractVocabWithAi(text: string, level: string): Promise<ExtractResponse> {
  try {
    return await postAi<ExtractResponse>({ mode: 'extract', text, level })
  } catch {
    return {
      source: 'local',
      items: [],
      notice: 'Çevrimdışı bağlantıda otomatik çıkarım çalışmadı. Kütüphane → AI / YouTube’dan İçe Aktar ile hazır listeni yapıştırabilirsin.',
    }
  }
}

export async function generateStoryWithAi(topic: string, level: string, targetWords: string[]): Promise<GeneratedStory> {
  try {
    return await postAi<GeneratedStory>({ mode: 'story', topic, level, targetWords })
  } catch {
    return {
      source: 'local',
      title: `${topic} — Mini Pratik`,
      story: `Today I spent twenty minutes exploring ${topic}. At first, a few fast expressions felt tricky, so I paused and listened again. By focusing on the overall context, everything started to make sense.`,
      storyTr: `Bugün ${topic} konusunu inceleyerek yirmi dakika geçirdim. Başta birkaç hızlı ifade zorlayıcı geldi, bu yüzden durdurup tekrar dinledim. Genel bağlama odaklanınca her şey mantıklı gelmeye başladı.`,
      questions: [
        { q: 'How long did the speaker spend on the topic?', options: ['Twenty minutes', 'Two hours', 'Five seconds'] },
        { q: 'What helped everything make sense?', options: ['Focusing on the overall context', 'Skipping the audio', 'Turning off the screen'] },
        { q: 'What did the speaker do when expressions felt tricky?', options: ['Paused and listened again', 'Closed the app', 'Wrote a complaint'] },
      ],
      notice: 'Çevrimdışı örnek metin gösteriliyor. Canlı kişiselleştirilmiş hikâye için Gemini anahtarını kontrol et.',
    }
  }
}
