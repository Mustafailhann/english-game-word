import { test } from 'node:test'
import assert from 'node:assert/strict'
import { academies } from '../data/academy'
import { cases } from '../data/cases'
import { interviewQuestions } from '../data/interviews'
import { seed } from '../data/words'
import { answer, blankDay, initial, offset } from '../lib/engine'
import { readiness, streakReminder, weeklyReport } from '../lib/motivation'

const dayStr = '2026-12-26'

test('readiness starts at 0% and reaches 100% when all four pillars are met', () => {
  const empty = readiness(initial(), seed)
  assert.equal(empty.percent, 0)
  assert.equal(empty.pillars.length, 4)

  const full = initial()
  const pro = seed.filter(w => w.cat !== 'Günlük İngilizce').slice(0, 60)
  for (const w of pro) answer(full, w, 0, true, false, 800, Date.parse('2026-12-26T10:00:00Z'))
  for (let i = 0; i < cases.length; i++) full.cases[i] = 4
  for (const lesson of academies.flatMap(a => a.lessons)) full.bests['academy:' + lesson.id] = 1
  for (const q of interviewQuestions) {
    q.criteria.forEach((_, i) => { full.bests['interview:' + q.id + ':' + i] = 1 })
  }

  const done = readiness(full, seed)
  assert.equal(done.percent, 100)
  assert.equal(done.label, 'Mülakata hazır')
})

test('weeklyReport compares last 7 days against previous 7 days', () => {
  const s = initial()
  s.days[offset(dayStr, -1)] = { ...blankDay(), xp: 150, words: 8, review: 4, seconds: 600, attempts: 10, correct: 9 }
  s.days[dayStr] = { ...blankDay(), xp: 100, words: 5, review: 2, seconds: 300, attempts: 5, correct: 4, cases: 1 }
  s.days[offset(dayStr, -8)] = { ...blankDay(), xp: 80, words: 4, seconds: 240, attempts: 4, correct: 4 }

  const report = weeklyReport(s, dayStr)
  assert.equal(report.current.activeDays, 2)
  assert.equal(report.current.xp, 250)
  assert.equal(report.current.words, 13)
  assert.equal(report.current.minutes, 15)
  assert.equal(report.current.cases, 1)
  assert.equal(report.previous.xp, 80)
  assert.equal(report.delta.xp, 170)
  assert.equal(report.delta.activeDays, 1)
})

test('streakReminder flags at-risk streak when studied yesterday but not today', () => {
  const s = initial()
  s.days[offset(dayStr, -2)] = { ...blankDay(), xp: 50, attempts: 3 }
  s.days[offset(dayStr, -1)] = { ...blankDay(), xp: 70, attempts: 5 }

  const risk = streakReminder(s, dayStr)
  assert.equal(risk.activeStreak, 2)
  assert.equal(risk.studiedToday, false)
  assert.equal(risk.atRisk, true)

  s.days[dayStr] = { ...blankDay(), xp: 40, attempts: 2 }
  const safe = streakReminder(s, dayStr)
  assert.equal(safe.activeStreak, 3)
  assert.equal(safe.studiedToday, true)
  assert.equal(safe.atRisk, false)
})
