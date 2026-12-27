import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readings } from '../data/readings'
import { seed } from '../data/words'
import { answer, blankDay, day, initial } from '../lib/engine'
import { fourStrands, readingComprehension, readingPlan } from '../lib/strands'

const at = Date.parse('2026-12-27T10:00:00Z')

test('fourStrands scores 0 on empty profile and detects imbalance when only flashcards are studied', () => {
  const empty = fourStrands(initial())
  assert.equal(empty.total, 0)
  assert.equal(empty.balanceScore, 0)
  assert.equal(empty.strands.length, 4)

  const skewed = initial()
  for (let i = 0; i < 6; i++) answer(skewed, seed[i], 0, true, false, 3000, at)
  const report = fourStrands(skewed)
  assert.ok(report.total > 0)
  assert.equal(report.balanceScore, 0)
  const lang = report.strands.find(st => st.id === 'dil')!
  assert.equal(lang.percent, 100)
  assert.notEqual(report.weakest.id, 'dil')
})

test('fourStrands reaches high balance score when all four strands are practiced', () => {
  const s = initial()
  // Input: reading score (6)
  s.bests['reading-0'] = 6
  // Output: 2 completed cases (6)
  s.cases[0] = 4
  s.cases[1] = 4
  // Language: 6 recognition answers (6)
  for (let i = 0; i < 6; i++) answer(s, seed[i], 0, true, false, 6000, at)
  // Fluency: 2 games played (6)
  s.days[day(at)] = { ...blankDay(), games: 2 }

  const report = fourStrands(s)
  assert.equal(report.balanceScore, 100)
  for (const st of report.strands) assert.equal(st.percent, 25)
})

test('readingComprehension distinguishes unfamiliar, ideal i+1, and fluency passages', () => {
  const s = initial()
  const first = readingComprehension(s, seed, readings[0], 0)
  assert.ok(first.unfamiliarWords.length > 0)
  assert.ok(first.coverage < 100)

  // Mark all matched terms in passage 0 as known -> becomes fluency passage (100%)
  for (const w of first.unfamiliarWords) s.known.push(w.id)
  const fluent = readingComprehension(s, seed, readings[0], 0)
  assert.equal(fluent.unfamiliarWords.length, 0)
  assert.equal(fluent.coverage, 100)
  assert.equal(fluent.zone, 'fluency')
  assert.equal(fluent.zoneLabel, 'Akıcılık metni')

  // Remove 2 terms so it lands in ideal i+1
  const twoRemoved = first.unfamiliarWords.slice(0, 2).map(w => w.id)
  s.known = s.known.filter(id => !twoRemoved.includes(id))
  const ideal = readingComprehension(s, seed, readings[0], 0)
  assert.equal(ideal.zone, 'ideal')
  assert.equal(ideal.zoneLabel, 'İdeal i+1')
})

test('readingPlan recommends an ideal uncompleted passage when available', () => {
  const s = initial()
  const target = readingComprehension(s, seed, readings[1], 1)
  for (const w of target.unfamiliarWords.slice(2)) s.known.push(w.id)
  const plan = readingPlan(s, seed)
  assert.equal(plan.items.length, readings.length)
  assert.equal(plan.items[plan.recommendedIndex].zone, 'ideal')
})
