import { day, grant, offset, type State } from './engine'
import type { Word } from '../data/words'

export function monday(date = day()) {
  return offset(date, -((new Date(date).getUTCDay() + 6) % 7))
}

type WeekEntry = State['days'][string]
type WeeklyTask = {
  id: string
  title: string
  description: string
  goal: number
  target: 'learn' | 'review' | 'cases'
  amount: (days: WeekEntry[]) => number
}

const weeklyTasks: WeeklyTask[] = [
  {
    id: 'vocabulary', title: 'Kelime Haftası', description: 'Bu hafta 20 yeni kelime çalış.',
    goal: 20, target: 'learn', amount: days => days.reduce((n, entry) => n + entry.words, 0),
  },
  {
    id: 'reviews', title: 'Akıllı Tekrar Haftası', description: 'Bu hafta zamanı gelen 15 tekrarı yap.',
    goal: 15, target: 'review', amount: days => days.reduce((n, entry) => n + entry.review, 0),
  },
  {
    id: 'audit', title: 'Denetim Haftası', description: 'Bu hafta üç ayrı günde birer denetim vakası tamamla.',
    goal: 3, target: 'cases', amount: days => days.filter(entry => entry.cases > 0).length,
  },
  {
    id: 'habit', title: 'Düzenli Çalışma Haftası', description: 'Bu hafta dört ayrı günde kelime çalış veya vaka çöz.',
    goal: 4, target: 'learn', amount: days => days.filter(entry => entry.attempts > 0 || entry.cases > 0).length,
  },
]

export const weeklyReward = { xp: 100, coins: 25, gems: 1 }
const epoch = Date.UTC(2026, 0, 5)
const weekMs = 7 * 24 * 60 * 60 * 1000

export function weeklyTask(state: State, date = day()) {
  const start = monday(date)
  const period = Math.floor((Date.parse(start) - epoch) / weekMs)
  const task = weeklyTasks[((period % weeklyTasks.length) + weeklyTasks.length) % weeklyTasks.length]
  const entries = Object.entries(state.days).filter(([key]) => key >= start && key <= date).map(([, entry]) => entry)
  const key = 'weekly-event:' + start
  const amount = task.amount(entries)
  return { ...task, key, start, end: offset(start, 6), amount, claimed: Object.hasOwn(state.paid, key) }
}

export function claimWeekly(state: State, date = day()) {
  const task = weeklyTask(state, date)
  if (task.amount < task.goal || !grant(state, task.key, weeklyReward.xp, weeklyReward.coins, weeklyReward.gems, date)) return false
  if (!state.inventory.includes('pin:weekly')) state.inventory.push('pin:weekly')
  return true
}

type Pin = {
  id: string
  label: string
  condition: string
  goal: number
  color: string
  progress: (state: State, words: Word[]) => number
}

export const pins: Pin[] = [
  {
    id: 'pin:words', label: 'Kelime Rozeti', condition: '50 farklı kelimeye en az bir kez doğru cevap ver.',
    goal: 50, color: 'mint', progress: state => Object.values(state.cards).filter(card => card.correct > 0).length,
  },
  {
    id: 'pin:network', label: 'Ağ Rozeti', condition: '12 farklı ağ terimine en az bir kez doğru cevap ver.',
    goal: 12, color: 'blue', progress: (state, words) => words.filter(w => w.cat === 'Network' && state.cards[w.id]?.correct > 0).length,
  },
  {
    id: 'pin:academy', label: 'Akademi Rozeti', condition: 'Dokuz akademi dersini tamamla.',
    goal: 9, color: 'violet', progress: state => Object.entries(state.bests).filter(([key, value]) => key.startsWith('academy:') && value > 0).length,
  },
  {
    id: 'pin:audit', label: 'Denetim Rozeti', condition: 'Üç farklı denetim vakasını bitir.',
    goal: 3, color: 'gold', progress: state => Object.keys(state.cases).length,
  },
  {
    id: 'pin:weekly', label: 'Etkinlik Rozeti', condition: 'Bir haftalık etkinliğin ödülünü al.',
    goal: 1, color: 'pink', progress: state => Number(state.inventory.includes('pin:weekly')),
  },
]

export function claimPin(state: State, id: string, words: Word[]) {
  const pin = pins.find(item => item.id === id)
  if (!pin || state.inventory.includes(id) || pin.progress(state, words) < pin.goal) return false
  state.inventory.push(id)
  return true
}

export function equippedPin(state: State) {
  return state.inventory.includes(state.equippedPin ?? '')
    ? pins.find(pin => pin.id === state.equippedPin)
    : undefined
}

export function equipPin(state: State, id: string | undefined) {
  if (id === undefined || state.inventory.includes(id) && pins.some(pin => pin.id === id)) {
    state.equippedPin = id
  }
}
