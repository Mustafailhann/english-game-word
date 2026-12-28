import type { Word } from '../data/words'
import { clean, type State } from './engine'

export type CoachMode = 'interview' | 'writing' | 'report'

export type CoachRequest = {
  mode: CoachMode
  prompt: string
  draft: string
  context?: string
}

export type CoachFeedback = {
  source: 'gemini' | 'local'
  model?: string
  scores: {
    technical: number
    clarity: number
    tone: number
  }
  strengths: string[]
  improvements: string[]
  rewritten: string
  followUp: string
  notice?: string
}

const KEY_STORAGE = 'auditquest:gemini-key'

export function getStoredGeminiKey(): string {
  try {
    return typeof window === 'undefined' ? '' : (window.localStorage.getItem(KEY_STORAGE) ?? '')
  } catch {
    return ''
  }
}

export function setStoredGeminiKey(key: string) {
  try {
    if (typeof window === 'undefined') return
    const trimmed = key.trim()
    if (trimmed) window.localStorage.setItem(KEY_STORAGE, trimmed)
    else window.localStorage.removeItem(KEY_STORAGE)
  } catch {
    // Ignore restricted storage contexts
  }
}

const AUDIT_TERMS = [
  'evidence', 'control', 'risk', 'access', 'review', 'policy', 'ticket', 'log', 'logs',
  'approval', 'remediation', 'deadline', 'sla', 'compensating', 'segregation', 'verify',
  'confirm', 'audit', 'backup', 'restore', 'account', 'privilege', 'exception', 'finding',
  'cutoff', 'reconciliation', 'patch', 'vulnerability', 'incident', 'owner', 'dated',
]

const DIPLOMATIC_MARKERS = [
  'could you', 'please', 'would', 'appreciate', 'thank', 'noted', 'observed',
  'recommend', 'understand', 'align', 'confirm whether', 'suggest',
]

const BLUNT_MARKERS = [
  'forgot', 'your fault', 'stupid', 'broken', 'completely wrong', 'never', 'must fix now', 'unacceptable',
]

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)))

/**
 * Deterministic offline rubric evaluator so writing & interview coaching works
 * with zero network or API key, and provides a graceful fallback if AI is unavailable.
 */
export function evaluateLocally(req: CoachRequest, notice?: string): CoachFeedback {
  const text = req.draft.trim()
  const lower = text.toLowerCase()
  const words = text.split(/\s+/).filter(Boolean)
  const sentences = text.split(/[.!?]+/).map(s => s.trim()).filter(Boolean)

  const matchedTerms = AUDIT_TERMS.filter(term => new RegExp(`\\b${term}\\b`, 'i').test(lower))
  const diplomaticHits = DIPLOMATIC_MARKERS.filter(m => lower.includes(m))
  const bluntHits = BLUNT_MARKERS.filter(m => lower.includes(m))

  const lengthScore = words.length >= 25 ? 45 : words.length >= 12 ? 30 : 15
  const sentenceScore = sentences.length >= 2 ? 35 : 18
  const punctuationOk = /[.!?]$/.test(text) ? 20 : 10
  const clarity = clamp(lengthScore + sentenceScore + punctuationOk)

  const technical = clamp(35 + Math.min(55, matchedTerms.length * 14) + (words.length >= 18 ? 10 : 0))
  const tone = clamp(55 + Math.min(35, diplomaticHits.length * 14) - bluntHits.length * 22 + (words.length >= 12 ? 10 : 0))

  const strengths: string[] = []
  const improvements: string[] = []

  if (matchedTerms.length >= 2) {
    strengths.push(`Mesleki terminoloji kullanılmış (${matchedTerms.slice(0, 4).join(', ')}).`)
  } else {
    improvements.push('Yanıtına en az 2 somut denetim terimi ekle (ör. dated evidence, control, risk, remediation plan).')
  }

  if (diplomaticHits.length >= 1 && bluntHits.length === 0) {
    strengths.push('Kurumsal ve yapıcı bir iletişim tonu yakalanmış.')
  } else if (bluntHits.length > 0) {
    improvements.push(`Sert veya suçlayıcı ifadelerden (${bluntHits.join(', ')}) kaçınıp “we noted / could you confirm” kalıplarını kullan.`)
  } else {
    improvements.push('Talebi yumuşatmak için “Could you share…”, “We noted that…” veya “I recommend…” gibi kurumsal kalıplar ekle.')
  }

  if (words.length >= 20 && sentences.length >= 2) {
    strengths.push('Yeterli bağlam ve çok cümleli yapı kurulmuş.')
  } else {
    improvements.push('Yanıtı 2–3 net cümleye genişlet: (1) gözlem/bağlam, (2) risk veya gerekçe, (3) somut sonraki adım.')
  }

  if (!strengths.length) strengths.push('İngilizce üretim adımını başlatmış olman aktif hatırlamayı güçlendirir.')

  const rewritten = req.mode === 'interview'
    ? 'During my review, I focus on objective, dated evidence rather than assumptions. First, I would verify the control records and system logs to confirm the exact scope. Then I would align with the system owner on a practical remediation plan and target completion date.'
    : 'During our review, we noted a potential control gap requiring clarification. Could you please share dated evidence confirming the current control status and outline any remediation steps or compensating controls in place?'

  const followUp = req.mode === 'interview'
    ? 'What specific dated evidence would you request first, and how would you verify that the extracted data is complete?'
    : 'Could you specify the target completion date and who owns the remediation action?'

  return {
    source: 'local',
    scores: { technical, clarity, tone },
    strengths,
    improvements,
    rewritten,
    followUp,
    notice: notice ?? 'Çevrimdışı rubrik değerlendirmesi kullanıldı. Canlı Gemini Flash geri bildirimi için Profil → AI Koç bölümünden anahtar ekleyebilirsin.',
  }
}

export async function requestCoach(req: CoachRequest): Promise<CoachFeedback> {
  const localKey = getStoredGeminiKey()
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (localKey) headers['x-gemini-key'] = localKey
    const res = await fetch('/api/coach', {
      method: 'POST',
      headers,
      body: JSON.stringify(req),
    })
    if (!res.ok) return evaluateLocally(req, 'Sunucu yanıt vermedi; çevrimdışı rubrik değerlendirmesi gösteriliyor.')
    return (await res.json()) as CoachFeedback
  } catch {
    return evaluateLocally(req, 'Çevrimdışı bağlantı: yerel rubrik değerlendirmesi kullanıldı.')
  }
}

/**
 * Turn an AI phrasing correction into a personal FSRS flashcard so the learner
 * reviews their own real mistakes on an optimal spaced-repetition schedule.
 */
export function saveCorrectionAsCard(
  s: State,
  allWords: Word[],
  params: { wrong: string; right: string; tip?: string; tag?: string },
): { added: boolean; word?: Word } {
  const en = params.right.trim().slice(0, 300)
  if (!en) return { added: false }
  const key = clean(en)
  if (allWords.some(w => clean(w.en) === key) || s.words.some(w => clean(w.en) === key)) {
    return { added: false }
  }
  const tr = (params.tip?.trim() || 'Doğal ifade düzeltmesi').slice(0, 300)
  const wrongClean = params.wrong.trim().slice(0, 300)
  const translation = wrongClean
    ? `Önceki ifadem: "${wrongClean}"${params.tip ? ` · ${params.tip.trim()}` : ''}`.slice(0, 1200)
    : tr
  const tags = Array.from(new Set(['AI Düzeltme', ...(params.tag ? [params.tag] : [])]))
  const word: Word = {
    id: 'user-' + crypto.randomUUID(),
    en,
    tr,
    cat: 'Kişisel Hatalarım',
    level: s.prefs.level,
    ex: en,
    translation,
    source: 'Kişisel',
    verified: false,
    tags,
  }
  s.words = [word, ...s.words]
  if (!s.hard.includes(word.id)) s.hard.push(word.id)
  return { added: true, word }
}
