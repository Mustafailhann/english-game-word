import { readings } from '../data/readings'
import type { Word } from '../data/words'
import { clean, count, day, due, ratio, today, weakWords, type State } from './engine'
import type { Page } from './ui'

export type StrandId = 'girdi' | 'cikti' | 'dil' | 'akicilik'

export type StrandAction =
  | { kind: 'go'; page: Page; label: string }
  | { kind: 'start'; origin: string; label: string }

export type StrandMetrics = {
  id: StrandId
  title: string
  subtitle: string
  target: 25
  points: number
  percent: number
  gap: number
  action: StrandAction
}

export type FourStrandsReport = {
  total: number
  balanceScore: number
  strands: StrandMetrics[]
  weakest: StrandMetrics
  suggestion: string
}

/**
 * Paul Nation's Four Strands (4×25%):
 * 1. Meaning-Focused Input (listening, reading, academy lessons)
 * 2. Meaning-Focused Output (speaking, writing, audit cases, interview drafts)
 * 3. Language-Focused Learning (FSRS recognition, recall, contextual drills)
 * 4. Fluency Development (mini-games & fast automatic retrievals <= 4.5s)
 */
export function fourStrands(s: State): FourStrandsReport {
  const cards = Object.values(s.cards)
  const days = Object.values(s.days)

  const listenReps = count(cards.map(r => r.skills[2]?.[1] ?? 0))
  const readingScore = count(
    Object.entries(s.bests)
      .filter(([k]) => k.startsWith('reading-'))
      .map(([, v]) => v),
  )
  const academyDone = Object.keys(s.bests).filter(k => k.startsWith('academy:') && s.bests[k] > 0).length
  const mediaListening = Object.keys(s.bests).filter(k => k.startsWith('media:cs:') && s.bests[k] > 0).length
  const inputPoints = listenReps * 2 + readingScore + academyDone * 3 + mediaListening * 2

  const writeReps = count(cards.map(r => r.skills[3]?.[1] ?? 0))
  const speakReps = count(cards.map(r => r.skills[5]?.[1] ?? 0))
  const casesDone = Object.keys(s.cases).length
  const draftsCount = Object.values(s.notes).filter(text => text.trim().length >= 20).length
  const interviewChecks = Object.keys(s.bests).filter(k => k.startsWith('interview:') && s.bests[k] > 0).length
  const toneSolved = Object.keys(s.bests).filter(k => k.startsWith('tone:') && s.bests[k] > 0).length
  const simSolved = Object.keys(s.bests).filter(k => k.startsWith('sim:') && s.bests[k] > 0).length
  const aiChats = s.bests['ai:chat'] ?? 0
  const outputPoints = writeReps + speakReps * 2 + casesDone * 3 + draftsCount * 2 + interviewChecks + toneSolved * 2 + simSolved * 3 + aiChats * 2

  const recognitionReps = count(cards.map(r => (r.skills[0]?.[1] ?? 0) + (r.skills[1]?.[1] ?? 0)))
  const contextReps = count(cards.map(r => r.skills[4]?.[1] ?? 0))
  const chunkSolved = Object.keys(s.bests).filter(k => k.startsWith('chunk:') && s.bests[k] > 0).length
  const mediaPhrases = Object.keys(s.bests).filter(k => k.startsWith('media:pv:') && s.bests[k] > 0).length
  const languagePoints = recognitionReps + contextReps * 2 + chunkSolved * 2 + mediaPhrases * 2

  const gamesPlayed = count(days.map(d => d.games))
  const fluencyDrills = (s.bests['fluency:shadowing'] ?? 0) + (s.bests['fluency:432'] ?? 0) * 2
  const fastCards = cards.filter(r => {
    const attempts = r.correct + r.wrong
    return r.correct >= 2 && !r.lastBad && attempts > 0 && r.ms / attempts <= 4500
  }).length
  const fluencyPoints = gamesPlayed * 3 + fluencyDrills * 3 + fastCards * 2

  const raw: {
    id: StrandId
    title: string
    subtitle: string
    points: number
    action: StrandAction
  }[] = [
    {
      id: 'girdi',
      title: 'Anlam Odaklı Girdi',
      subtitle: 'Okuma, dinleme ve akademi metinleri',
      points: inputPoints,
      action: { kind: 'go', page: 'practice', label: 'Okuma / Dinleme Aç' },
    },
    {
      id: 'cikti',
      title: 'Anlam Odaklı Çıktı',
      subtitle: 'Konuşma, yazma, vaka ve mülakat üretimi',
      points: outputPoints,
      action: { kind: 'go', page: 'cases', label: 'Vaka / Üretim Yap' },
    },
    {
      id: 'dil',
      title: 'Dil Odaklı Çalışma',
      subtitle: 'FSRS tekrarları ve bağlamlı alıştırmalar',
      points: languagePoints,
      action: { kind: 'start', origin: 'Bağlam', label: 'Bağlamda Çalış' },
    },
    {
      id: 'akicilik',
      title: 'Akıcılık Geliştirme',
      subtitle: 'Mini oyunlar ve hızlı otomatik hatırlama',
      points: fluencyPoints,
      action: { kind: 'go', page: 'games', label: 'Mini Oyun Oyna' },
    },
  ]

  const total = count(raw.map(item => item.points))
  const strands: StrandMetrics[] = raw.map(item => {
    const percent = total ? ratio(item.points, total) : 0
    return {
      ...item,
      target: 25,
      percent,
      gap: Math.max(0, 25 - percent),
    }
  })

  // Normalized L1 distance from ideal 25/25/25/25 distribution.
  const l1 = count(strands.map(st => Math.abs(st.percent - 25)))
  const balanceScore = total ? Math.max(0, Math.round(100 - l1 / 1.5)) : 0
  const weakest = [...strands].sort((a, b) => a.points - b.points)[0]

  const suggestion = total === 0
    ? 'Paul Nation 4×%25 modeline göre girdi, çıktı, dil çalışması ve akıcılığı dengeli götürmek kalıcı akıcılık sağlar.'
    : balanceScore >= 80
      ? 'Dört öğrenme kolun çok dengeli ilerliyor. Bu ritmi koru.'
      : `En geride kalan kol: ${weakest.title} (%${weakest.percent} / hedef %25). Bugün bu alana 5–10 dakika ayırman gelişimini hızlandırır.`

  return { total, balanceScore, strands, weakest, suggestion }
}

export type ReadingItem = (typeof readings)[number]
export type ComprehensionZone = 'fluency' | 'ideal' | 'challenging'

export type ReadingInsight = {
  index: number
  title: string
  level: string
  coverage: number
  zone: ComprehensionZone
  zoneLabel: string
  familiarWords: Word[]
  unfamiliarWords: Word[]
  completed: boolean
}

export type ReadingPlan = {
  items: ReadingInsight[]
  recommendedIndex: number
}

const FUNCTION_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'to', 'of', 'in', 'on', 'at', 'for', 'by', 'with', 'from', 'as', 'into', 'against', 'between', 'during', 'before', 'after', 'within', 'without', 'through', 'about',
  'and', 'or', 'but', 'so', 'yet', 'if', 'when', 'while', 'because', 'that', 'this', 'these', 'those',
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them', 'my', 'your', 'his', 'its', 'our', 'their',
  'has', 'have', 'had', 'do', 'does', 'did', 'will', 'would', 'can', 'could', 'must', 'should',
  'not', 'no', 'only', 'also', 'still', 'all', 'both', 'every', 'each', 'more', 'most', 'same', 'next', 'last', 'new', 'old', 'small', 'large', 'quick',
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'twenty',
])

export function isFamiliarWord(s: State, w: Word): boolean {
  if (s.known.includes(w.id)) return true
  const rec = s.cards[w.id]
  return Boolean(rec && rec.correct > 0 && !rec.lastBad)
}

function tokenizeText(text: string): string[] {
  return text
    .replace(/[’']/g, "'")
    .split(/[^A-Za-z0-9']+/)
    .map(t => t.toLowerCase().replace(/^'+|'+$/g, ''))
    .filter(Boolean)
}

/**
 * Krashen Comprehensible Input (i+1) analysis for a single reading passage.
 * Ideal acquisition sits roughly around 85–97% familiar coverage; >=98% is fluency reading.
 */
export function readingComprehension(s: State, words: Word[], reading: ReadingItem, index: number): ReadingInsight {
  const byClean = new Map<string, Word>()
  for (const w of words) {
    const key = clean(w.en)
    if (!byClean.has(key)) byClean.set(key, w)
  }

  const matchedById = new Map<string, Word>()
  for (const term of reading.terms) {
    const w = byClean.get(clean(term))
    if (w) matchedById.set(w.id, w)
  }

  const tokens = tokenizeText(reading.text)
  let familiarTokens = 0
  let countedTokens = 0

  for (const tok of tokens) {
    countedTokens++
    const dictWord = byClean.get(tok)
    if (dictWord) {
      matchedById.set(dictWord.id, dictWord)
      if (isFamiliarWord(s, dictWord)) familiarTokens++
    } else if (FUNCTION_WORDS.has(tok) || /^\d+$/.test(tok)) {
      familiarTokens++
    } else {
      // Proper names or inflected forms not listed as separate dictionary entries:
      // check simple singular/stem match against dictionary before treating as neutral.
      const stem = tok.endsWith('s') && tok.length > 3 ? byClean.get(tok.slice(0, -1)) : undefined
      if (stem) {
        matchedById.set(stem.id, stem)
        if (isFamiliarWord(s, stem)) familiarTokens++
      } else {
        familiarTokens++
      }
    }
  }

  const matched = Array.from(matchedById.values())
  const familiarWords = matched.filter(w => isFamiliarWord(s, w))
  const unfamiliarWords = matched.filter(w => !isFamiliarWord(s, w))
  const coverage = countedTokens ? ratio(familiarTokens, countedTokens) : 0

  let zone: ComprehensionZone
  let zoneLabel: string
  if (unfamiliarWords.length === 0 || coverage >= 98) {
    zone = 'fluency'
    zoneLabel = 'Akıcılık metni'
  } else if (coverage >= 85 || (coverage >= 78 && unfamiliarWords.length <= 4)) {
    zone = 'ideal'
    zoneLabel = 'İdeal i+1'
  } else {
    zone = 'challenging'
    zoneLabel = 'Zorlayıcı'
  }

  const completed = (s.bests['reading-' + index] ?? 0) >= 5
  return {
    index,
    title: reading.title,
    level: reading.level,
    coverage,
    zone,
    zoneLabel,
    familiarWords,
    unfamiliarWords,
    completed,
  }
}

/** Rank all reading passages by Krashen i+1 fit and return the best next reading index. */
export function readingPlan(s: State, words: Word[]): ReadingPlan {
  const items = readings.map((r, i) => readingComprehension(s, words, r, i))
  const uncompleted = items.filter(item => !item.completed)
  const candidates = uncompleted.length ? uncompleted : items

  const ideal = candidates
    .filter(item => item.zone === 'ideal')
    .sort((a, b) => Math.abs(92 - a.coverage) - Math.abs(92 - b.coverage))
  if (ideal.length) return { items, recommendedIndex: ideal[0].index }

  const fluency = candidates.filter(item => item.zone === 'fluency')
  if (fluency.length) return { items, recommendedIndex: fluency[0].index }

  const easiest = [...candidates].sort((a, b) => b.coverage - a.coverage)
  return { items, recommendedIndex: easiest[0]?.index ?? 0 }
}

export type DailyPlanStep = {
  id: string
  strand: string
  minutes: number
  title: string
  detail: string
  done: boolean
  action: StrandAction
}

export type DailyPlan = {
  totalMinutes: number
  completedCount: number
  steps: DailyPlanStep[]
  nextStep?: DailyPlanStep
}

/**
 * Build a balanced 4-step daily routine (Nation 4×25% inspired) scaled to the
 * learner's daily time preference so they never face decision fatigue.
 */
export function dailyCoachPlan(s: State, words: Word[], at = Date.now()): DailyPlan {
  const d = day(at)
  const a = today(s, d)
  const pending = words.filter(w => s.cards[w.id] && !s.known.includes(w.id) && due(s.cards[w.id], at)).length
  const weak = weakWords(s, words, at).length
  const totalMinutes = Math.max(10, Math.min(30, s.prefs.minutes || 15))
  const perStep = Math.max(2, Math.round(totalMinutes / 4))

  const step1: DailyPlanStep = pending > 0
    ? {
      id: 'memory',
      strand: 'Dil Odaklı',
      minutes: perStep,
      title: `${pending} bekleyen FSRS tekrarını bitir`,
      detail: 'Unutma eşiğine yaklaşan kelimeleri tazele.',
      done: a.review >= Math.min(5, pending),
      action: { kind: 'start', origin: 'Tekrar', label: 'Tekrara Başla' },
    }
    : weak >= 3
      ? {
        id: 'memory',
        strand: 'Dil Odaklı',
        minutes: perStep,
        title: `Zayıf ${Math.min(5, weak)} kelimeyi güçlendir`,
        detail: 'Hata oranı yüksek kartlarda kısa pekiştirme dersi.',
        done: a.attempts >= 5,
        action: { kind: 'start', origin: 'Zayıf', label: 'Zayıf Ders Aç' },
      }
      : {
        id: 'memory',
        strand: 'Dil Odaklı',
        minutes: perStep,
        title: 'Bağlam içinde 5 kelime çalış',
        detail: 'Cümle içi boşluk doldurmayla kalıcı öğrenme.',
        done: a.words >= 3 || a.attempts >= 5,
        action: { kind: 'start', origin: 'Bağlam', label: 'Bağlamda Çalış' },
      }

  const step2: DailyPlanStep = {
    id: 'ear',
    strand: 'Girdi (Kulak)',
    minutes: perStep,
    title: 'Kulak öncelikli dinleme dersi',
    detail: 'Yazıyı görmeden sadece sesi duyarak anlam yakala (dizi & YouTube kulağı).',
    done: a.listens >= 3,
    action: { kind: 'start', origin: 'Dinleme', label: 'Kulak Dersi Başlat' },
  }

  const step3: DailyPlanStep = {
    id: 'fluency',
    strand: 'Akıcılık',
    minutes: perStep,
    title: 'Gölgeleme veya 4/3/2 akıcılık turu',
    detail: 'Zaten bildiğin cümleleri tereddütsüz ve hızla üret.',
    done: a.games > 0 || Boolean(s.paid[d + ':fluency432']) || Object.keys(s.paid).some(k => k.startsWith(d + ':shadow:') || k.startsWith(d + ':fluency432:')),
    action: { kind: 'go', page: 'practice', label: 'Dil Atölyesi’ni Aç' },
  }

  const step4: DailyPlanStep = {
    id: 'output',
    strand: 'Çıktı (Üretim)',
    minutes: Math.max(2, totalMinutes - perStep * 3),
    title: 'AI Koç ile 3 mesaj İngilizce sohbet et',
    detail: 'Dizi, günlük yaşam veya denetim senaryosunda gerçek cümle kur.',
    done: Object.keys(s.paid).some(k => k.startsWith(d + ':ai-chat:')) || a.cases > 0,
    action: { kind: 'go', page: 'ai', label: 'AI Koç ile Konuş' },
  }

  const steps = [step1, step2, step3, step4]
  const completedCount = steps.filter(st => st.done).length
  const nextStep = steps.find(st => !st.done)
  return { totalMinutes, completedCount, steps, nextStep }
}
