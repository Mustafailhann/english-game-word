import { academies } from '../data/academy'
import { cases } from '../data/cases'
import { interviewQuestions } from '../data/interviews'
import { categories, type Word } from '../data/words'
import { day, offset, ratio, streaks, today, type State } from './engine'
import type { Page } from './ui'

export type ReadinessPillar = {
  id: 'vocab' | 'cases' | 'academy' | 'interview'
  title: string
  value: number
  max: number
  percent: number
  page: Page
}

export type ReadinessReport = {
  percent: number
  label: string
  pillars: ReadinessPillar[]
}

export type WeekWindow = {
  xp: number
  words: number
  review: number
  minutes: number
  attempts: number
  correct: number
  accuracy: number
  activeDays: number
  cases: number
  games: number
}

export type WeeklyReport = {
  current: WeekWindow
  previous: WeekWindow
  delta: { xp: number; words: number; minutes: number; activeDays: number }
  summary: string
}

export type StreakStatus = {
  activeStreak: number
  studiedToday: boolean
  atRisk: boolean
  message: string
}

const PRO_VOCAB_TARGET = 60
const proCategories = new Set(categories.slice(1))

/**
 * Compute an overall IT Audit & Interview readiness score (0–100)
 * from four concrete, verifiable progress pillars.
 */
export function readiness(s: State, words: Word[]): ReadinessReport {
  const proStudied = words.filter(w => proCategories.has(w.cat) && Boolean(s.cards[w.id])).length
  const casesDone = Object.keys(s.cases).length
  const academyLessons = academies.flatMap(a => a.lessons)
  const academyDone = academyLessons.filter(l => Boolean(s.bests['academy:' + l.id])).length
  const interviewMax = interviewQuestions.reduce((sum, q) => sum + q.criteria.length, 0)
  const interviewDone = interviewQuestions.reduce(
    (sum, q) => sum + q.criteria.filter((_, i) => Boolean(s.bests['interview:' + q.id + ':' + i])).length,
    0,
  )

  const pillars: ReadinessPillar[] = [
    {
      id: 'vocab',
      title: 'Mesleki kelime',
      value: Math.min(proStudied, PRO_VOCAB_TARGET),
      max: PRO_VOCAB_TARGET,
      percent: Math.min(100, ratio(proStudied, PRO_VOCAB_TARGET)),
      page: 'learn',
    },
    {
      id: 'cases',
      title: 'Denetim vakaları',
      value: casesDone,
      max: cases.length,
      percent: Math.min(100, ratio(casesDone, cases.length)),
      page: 'cases',
    },
    {
      id: 'academy',
      title: 'Mesleki akademi',
      value: academyDone,
      max: academyLessons.length,
      percent: Math.min(100, ratio(academyDone, academyLessons.length)),
      page: 'academy',
    },
    {
      id: 'interview',
      title: 'Mülakat pratiği',
      value: interviewDone,
      max: interviewMax,
      percent: Math.min(100, ratio(interviewDone, interviewMax)),
      page: 'exam',
    },
  ]

  const percent = Math.round(pillars.reduce((sum, p) => sum + p.percent, 0) / pillars.length)
  const label = percent >= 80
    ? 'Mülakata hazır'
    : percent >= 50
      ? 'Güçlü ilerleme'
      : percent >= 20
        ? 'Temel oluşuyor'
        : 'Başlangıç aşaması'

  return { percent, label, pillars }
}

function summarizeWindow(s: State, endDay: string, length: number): WeekWindow {
  let xp = 0, words = 0, review = 0, seconds = 0, attempts = 0, correct = 0, activeDays = 0, caseCount = 0, games = 0
  for (let i = 0; i < length; i++) {
    const entry = today(s, offset(endDay, -i))
    xp += entry.xp
    words += entry.words
    review += entry.review
    seconds += entry.seconds
    attempts += entry.attempts
    correct += entry.correct
    caseCount += entry.cases
    games += entry.games
    if (entry.attempts || entry.xp || entry.games || entry.cases) activeDays++
  }
  return {
    xp,
    words,
    review,
    minutes: Math.floor(seconds / 60),
    attempts,
    correct,
    accuracy: ratio(correct, attempts),
    activeDays,
    cases: caseCount,
    games,
  }
}

/** Compare the last 7 Istanbul calendar days against the prior 7 days. */
export function weeklyReport(s: State, d = day()): WeeklyReport {
  const current = summarizeWindow(s, d, 7)
  const previous = summarizeWindow(s, offset(d, -7), 7)
  const delta = {
    xp: current.xp - previous.xp,
    words: current.words - previous.words,
    minutes: current.minutes - previous.minutes,
    activeDays: current.activeDays - previous.activeDays,
  }

  let summary: string
  if (current.activeDays === 0) {
    summary = 'Son 7 günde kayıtlı çalışma yok. Kısa bir dersle haftayı başlatabilirsin.'
  } else if (delta.xp > 0 && previous.xp > 0) {
    summary = `Geçen haftaya göre +${delta.xp} XP daha fazla kazandın (${current.activeDays}/7 aktif gün).`
  } else if (current.activeDays >= 5) {
    summary = `Harika istikrar: son 7 günün ${current.activeDays} gününde çalıştın.`
  } else {
    summary = `Son 7 günde ${current.words} yeni kelime, ${current.review} tekrar ve ${current.xp} XP tamamladın.`
  }

  return { current, previous, delta, summary }
}

/** Check whether the learner has an active streak from yesterday that needs today's activity. */
export function streakReminder(s: State, d = day()): StreakStatus {
  const st = streaks(s, d)
  const a = today(s, d)
  const studiedToday = Boolean(a.attempts || a.xp || a.games || a.cases)
  const atRisk = st.current > 0 && !studiedToday
  const message = atRisk
    ? `${st.current} günlük serin bugün risk altında. 3 dakikalık kısa bir tekrar serini korur.`
    : studiedToday
      ? `Bugün çalıştın (${st.current} günlük seri güvende).`
      : 'Bugün ilk çalışmanı yaparak yeni bir seri başlatabilirsin.'
  return { activeStreak: st.current, studiedToday, atRisk, message }
}
