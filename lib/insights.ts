import { categories, type Word } from '../data/words'
import { count, due, ratio, skills, weakWords, type State } from './engine'
import type { Page } from './ui'

/** Minimum attempts before a skill or category is judged. Avoids noise from a handful of answers. */
export const MIN_ATTEMPTS = 8
/** Accuracy below this percentage marks a weak area. */
export const WEAK_PERCENT = 70

export type SkillReport = { index: number; name: string; ok: number; total: number; percent: number }
export type CategoryReport = { name: string; ok: number; total: number; percent: number; studied: number; size: number; coverage: number }
export type Recommendation = {
  id: string
  title: string
  detail: string
  action: { kind: 'start'; origin: string } | { kind: 'go'; page: Page }
}
export type Insights = {
  skills: SkillReport[]
  categories: CategoryReport[]
  weakSkill?: SkillReport
  weakCategory?: CategoryReport
  weak: Word[]
  pending: number
  recommendations: Recommendation[]
}

/** Skills that are trained outside regular lessons, in the language workshop. */
const workshopSkills = new Set([2, 4, 5])

export function skillReport(s: State): SkillReport[] {
  const cards = Object.values(s.cards)
  return skills.map((name, index) => {
    const ok = count(cards.map(r => r.skills[index]?.[0] ?? 0))
    const total = count(cards.map(r => r.skills[index]?.[1] ?? 0))
    return { index, name, ok, total, percent: ratio(ok, total) }
  })
}

export function categoryReport(s: State, words: Word[]): CategoryReport[] {
  return categories.map(name => {
    const inCategory = words.filter(w => w.cat === name)
    const records = inCategory.filter(w => s.cards[w.id]).map(w => s.cards[w.id])
    const ok = count(records.map(r => r.correct))
    const total = ok + count(records.map(r => r.wrong))
    return {
      name, ok, total, percent: ratio(ok, total),
      studied: records.length, size: inCategory.length, coverage: ratio(records.length, inCategory.length),
    }
  })
}

const weakest = <T extends { total: number; percent: number }>(items: T[]) =>
  items.filter(x => x.total >= MIN_ATTEMPTS && x.percent < WEAK_PERCENT).sort((a, b) => a.percent - b.percent)[0]

/** Summarise where the learner struggles and what to study next, most urgent first. */
export function insights(s: State, words: Word[], at = Date.now()): Insights {
  const skillRows = skillReport(s)
  const categoryRows = categoryReport(s, words)
  const weak = weakWords(s, words, at)
  const pending = words.filter(w => s.cards[w.id] && !s.known.includes(w.id) && due(s.cards[w.id], at)).length
  const weakSkill = weakest(skillRows)
  const weakCategory = weakest(categoryRows)
  const recommendations: Recommendation[] = []

  if (pending > 0) recommendations.push({
    id: 'review', title: pending + ' kelime tekrar bekliyor',
    detail: 'Zamanı gelen kartları tekrar etmek unutmayı en çok azaltan adımdır.',
    action: { kind: 'start', origin: 'Tekrar' },
  })
  if (weak.length >= 3) recommendations.push({
    id: 'weak', title: 'Zayıf kelimeleri güçlendir',
    detail: weak.length + ' kelimede hata oranı yüksek ya da hatırlama olasılığı düşük. En zayıf olanlarla kısa bir ders aç.',
    action: { kind: 'start', origin: 'Zayıf' },
  })
  if (weakCategory) recommendations.push({
    id: 'category', title: weakCategory.name + ' alanında doğruluk %' + weakCategory.percent,
    detail: 'Bu kategorideki kelimelere odaklanan bir ders başlat.',
    action: { kind: 'start', origin: weakCategory.name },
  })
  if (weakSkill) recommendations.push(workshopSkills.has(weakSkill.index)
    ? {
      id: 'skill', title: weakSkill.name + ' becerisi geride (%' + weakSkill.percent + ')',
      detail: 'Dil Atölyesi’ndeki dinleme ve konuşma alıştırmaları bu beceriyi hedefler.',
      action: { kind: 'go', page: 'practice' },
    }
    : {
      id: 'skill', title: weakSkill.name + ' becerisi geride (%' + weakSkill.percent + ')',
      detail: 'Zayıf kelimelerle yapılan derslerde bu beceri soru türü öne alınır.',
      action: { kind: 'start', origin: 'Zayıf' },
    })

  // Point to the least explored area of the learner's own goals.
  const goals = new Set([s.prefs.career, ...s.prefs.interests])
  const unexplored = categoryRows.filter(c => goals.has(c.name) && c.size > 0 && c.coverage < 50)
    .sort((a, b) => a.coverage - b.coverage)[0]
  if (unexplored && unexplored.name !== weakCategory?.name) recommendations.push({
    id: 'coverage', title: unexplored.name + ' kelimelerinin %' + unexplored.coverage + '’i çalışıldı',
    detail: 'Hedeflerin arasında olan bu alanda ' + (unexplored.size - unexplored.studied) + ' yeni kelime var.',
    action: { kind: 'start', origin: unexplored.name },
  })

  return { skills: skillRows, categories: categoryRows, weakSkill, weakCategory, weak, pending, recommendations }
}
