import { test } from 'node:test'
import assert from 'node:assert/strict'
import { seed } from '../data/words'
import { saveCorrectionAsCard } from '../lib/coach'
import { answer, initial, newLesson, vocabulary } from '../lib/engine'
import { restore } from '../lib/storage'
import { dailyCoachPlan } from '../lib/strands'

const at = Date.parse('2026-12-28T10:00:00Z')

test('saveCorrectionAsCard creates a personal FSRS card once and prioritizes it in hard list', () => {
  const s = initial()
  const first = saveCorrectionAsCard(s, seed, {
    wrong: 'I very enjoyed this movie.',
    right: 'I really enjoyed this movie.',
    tip: 'Fiillerden önce very yerine really kullanılır.',
    tag: 'Dizi & Film Sohbeti',
  })
  assert.equal(first.added, true)
  assert.ok(first.word)
  assert.equal(first.word.cat, 'Kişisel Hatalarım')
  assert.ok(s.hard.includes(first.word.id))
  assert.ok(s.words.some(w => w.id === first.word!.id))

  // Duplicate correction is ignored
  const second = saveCorrectionAsCard(s, vocabulary(s), {
    wrong: 'I very enjoyed this movie.',
    right: 'I really enjoyed this movie.',
  })
  assert.equal(second.added, false)

  // Persists cleanly through backup validation
  const restored = restore(JSON.stringify(s))
  assert.equal(restored.words.length, 1)
})

test('Audio-First Dinleme lesson queues mode 2 cards and persists through backup restore', () => {
  const s = initial()
  assert.equal(newLesson(s, seed, 'Dinleme'), true)
  assert.ok(s.lesson && s.lesson.queue.length > 0)
  for (const item of s.lesson.queue) assert.equal(item.mode, 2)
  const restored = restore(JSON.stringify(s))
  assert.deepEqual(restored.lesson, s.lesson)
})

test('dailyCoachPlan builds 4 balanced steps and marks listening step done after 3 listens', () => {
  const s = initial()
  const plan0 = dailyCoachPlan(s, seed, at)
  assert.equal(plan0.steps.length, 4)
  assert.equal(plan0.completedCount, 0)
  assert.ok(plan0.nextStep)

  for (let i = 0; i < 3; i++) answer(s, seed[i], 2, true, false, 1500, at + i * 1000)
  const plan1 = dailyCoachPlan(s, seed, at + 5000)
  assert.equal(plan1.steps.find(st => st.id === 'ear')!.done, true)
  assert.ok(plan1.completedCount >= 1)
})
