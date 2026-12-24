import { test } from 'node:test'
import assert from 'node:assert/strict'
import { interviewQuestions } from '../data/interviews'
import { seed } from '../data/words'
import { contextExample, initial, newLesson } from '../lib/engine'
import { scorePronunciation } from '../lib/pronunciation'
import { restore } from '../lib/storage'

test('contextual lesson queues mode 4 cards and persists through backup restore', () => {
  const s = initial()
  assert.equal(newLesson(s, seed, 'Bağlam'), true)
  assert.ok(s.lesson && s.lesson.queue.length > 0)
  for (const item of s.lesson.queue) {
    assert.equal(item.mode, 4)
    const w = seed.find(word => word.id === item.id)!
    assert.ok(contextExample(w), w.en)
  }
  const restored = restore(JSON.stringify(s))
  assert.deepEqual(restored.lesson, s.lesson)
})

test('contextExample prefers technical sentence when it contains the exact term', () => {
  const access = seed.find(w => w.en === 'access')!
  const ctx = contextExample(access)
  assert.ok(ctx)
  assert.equal(ctx.text, access.technical)
})

test('pronunciation scoring handles exact matches, minor typos, and missed words', () => {
  const exact = scorePronunciation('The auditor reviewed user access rights.', 'the auditor reviewed user access rights')
  assert.equal(exact.score, 100)
  assert.equal(exact.passed, true)
  assert.deepEqual(exact.missed, [])

  const minor = scorePronunciation('The auditor reviewed user access rights.', 'the auditor reviewd user access right')
  assert.equal(minor.passed, true)
  assert.ok(minor.score >= 80)

  const weak = scorePronunciation('The auditor reviewed user access rights.', 'hello world')
  assert.equal(weak.score, 0)
  assert.equal(weak.passed, false)
  assert.equal(weak.missed.length, 6)
})

test('10 unique interview questions with criteria and examples', () => {
  assert.equal(interviewQuestions.length, 10)
  assert.equal(new Set(interviewQuestions.map(q => q.id)).size, 10)
  for (const q of interviewQuestions) {
    assert.ok(q.title && q.question && q.hint && q.example)
    assert.equal(q.criteria.length, 3)
  }
})
