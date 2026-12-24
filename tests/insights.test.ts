import { test } from 'node:test'
import assert from 'node:assert/strict'
import { seed } from '../data/words'
import { answer, initial, newLesson, weakness, weakWords } from '../lib/engine'
import { insights, MIN_ATTEMPTS } from '../lib/insights'

const at = Date.parse('2026-12-23T10:00:00Z')

test('new and well-known cards are not weak, repeated mistakes are', () => {
  const s = initial()
  const [good, bad, unseen] = seed
  answer(s, good, 0, true, false, 900, at)
  for (let i = 0; i < 3; i++) answer(s, bad, 0, false, false, 900, at + i * 1000)
  assert.equal(weakness(s, unseen, at), 0)
  assert.equal(weakness(s, good, at + 5000), 0)
  assert.ok(weakness(s, bad, at + 5000) > 0.5)
  s.known.push(bad.id)
  assert.equal(weakness(s, bad, at + 5000), 0)
})

test('weak words are ordered weakest first and drive a remedial lesson', () => {
  const s = initial()
  const [a, b, c] = seed
  answer(s, a, 0, false, false, 900, at)
  answer(s, b, 0, false, false, 900, at)
  answer(s, b, 0, false, false, 900, at + 1000)
  answer(s, c, 0, true, false, 900, at)
  answer(s, c, 0, false, false, 900, at + 1000)
  answer(s, c, 0, true, false, 900, at + 2000)
  const order = weakWords(s, seed, at + 3000).map(w => w.id)
  assert.deepEqual(order.slice(0, 2), [b.id, a.id])
  assert.ok(newLesson(s, seed, 'Zayıf'))
  const ids = new Set(s.lesson!.queue.map(q => q.id))
  assert.ok(ids.has(a.id) && ids.has(b.id))
  assert.ok([...ids].every(id => order.includes(id)))
})

test('remedial lesson is unavailable without weak words', () => {
  const s = initial()
  assert.equal(newLesson(s, seed, 'Zayıf'), false)
})

test('insights flag the weakest skill and category and recommend actions', () => {
  const s = initial()
  const network = seed.filter(w => w.cat === 'Network').slice(0, MIN_ATTEMPTS)
  const daily = seed.filter(w => w.cat === 'Günlük İngilizce').slice(0, MIN_ATTEMPTS)
  for (const w of network) answer(s, w, 2, false, false, 900, at)
  for (const w of daily) answer(s, w, 0, true, false, 900, at)
  const result = insights(s, seed, at + 1000)
  assert.equal(result.weakSkill?.name, 'Dinleme')
  assert.equal(result.weakCategory?.name, 'Network')
  assert.ok(result.weak.length >= MIN_ATTEMPTS)
  const ids = result.recommendations.map(r => r.id)
  assert.ok(ids.includes('weak') && ids.includes('category') && ids.includes('skill'))
  const skill = result.recommendations.find(r => r.id === 'skill')!
  assert.deepEqual(skill.action, { kind: 'go', page: 'practice' })
})

test('an empty profile has no recommendations except unexplored goals', () => {
  const result = insights(initial(), seed, at)
  assert.equal(result.weak.length, 0)
  assert.equal(result.pending, 0)
  assert.ok(result.recommendations.every(r => r.id === 'coverage'))
})
