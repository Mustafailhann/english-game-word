import 'fake-indexeddb/auto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Rating } from 'ts-fsrs'
import { seed } from '../data/words'
import { advance, answer, initial, newLesson, track } from '../lib/engine'
import { checkRateLimit, isAllowedOrigin, resetRateLimits } from '../lib/rate-limit'
import { fourStrands, readingComprehension } from '../lib/strands'
import { restore } from '../lib/storage'

const at = Date.parse('2026-12-29T10:00:00Z')

test('rate limiter enforces burst and sliding window caps and origin guard rejects cross-origin calls', () => {
  resetRateLimits()
  const cfg = { limit: 4, windowMs: 600_000, burstLimit: 2 }
  assert.equal(checkRateLimit('ip-1', cfg, 1000).ok, true)
  assert.equal(checkRateLimit('ip-1', cfg, 2000).ok, true)
  const burstBlocked = checkRateLimit('ip-1', cfg, 3000)
  assert.equal(burstBlocked.ok, false)
  // After 60s burst window passes, remaining sliding window slots work
  assert.equal(checkRateLimit('ip-1', cfg, 65_000).ok, true)
  assert.equal(checkRateLimit('ip-1', cfg, 66_000).ok, true)
  assert.equal(checkRateLimit('ip-1', cfg, 130_000).ok, false)

  const sameOrigin = new Request('https://english-game-word.vercel.app/api/ai', {
    headers: { host: 'english-game-word.vercel.app', origin: 'https://english-game-word.vercel.app' },
  })
  const foreignOrigin = new Request('https://english-game-word.vercel.app/api/ai', {
    headers: { host: 'english-game-word.vercel.app', origin: 'https://evil-site.example' },
  })
  assert.equal(isAllowedOrigin(sameOrigin), true)
  assert.equal(isAllowedOrigin(foreignOrigin), false)
})

test('FSRS guards prevent intro working-memory inflation, chance-game inflation, and preserve error mode', () => {
  const s = initial()
  const w = seed[0]

  // Immediate intro check caps at Hard (Rating.Hard = 2)
  const introRating = answer(s, w, 0, true, false, 1200, at, true, { isIntroCheck: true })
  assert.equal(introRating, Rating.Hard)

  const prevDue = new Date(s.cards[w.id].card.due).getTime()
  const prevStability = s.cards[w.id].card.stability

  // Chance mini-game correct answer does NOT inflate FSRS due/stability
  answer(s, w, 0, true, false, 1500, at + 5000, false, { fromGame: true, chanceGame: true })
  assert.equal(new Date(s.cards[w.id].card.due).getTime(), prevDue)
  assert.equal(s.cards[w.id].card.stability, prevStability)
  assert.equal(s.cards[w.id].correct, 2)

  // Chance mini-game WRONG answer DOES feed Rating.Again into FSRS
  const lapseRating = answer(s, w, 0, false, false, 2000, at + 10_000, false, { fromGame: true, chanceGame: true })
  assert.equal(lapseRating, Rating.Again)
  assert.equal(s.cards[w.id].lastBad, true)

  // Missing a mode-4 contextual card re-queues it in mode 4 (not downgraded to mode 0)
  assert.equal(newLesson(s, seed, 'Bağlam'), true)
  const firstId = s.lesson!.queue[0].id
  advance(s, false)
  const requeued = s.lesson!.queue.at(-1)!
  assert.equal(requeued.id, firstId)
  assert.equal(requeued.mode, 4)
})

test('readingComprehension does not inflate coverage for unknown out-of-dictionary advanced words', () => {
  const s = initial()
  const synthetic = {
    title: 'Advanced Passage',
    level: 'C1',
    text: 'The obfuscated cryptographic hyperparameterized telemetry exacerbates ephemeral desynchronization.',
    terms: [],
    questions: [] as unknown as typeof import('../data/readings').readings[number]['questions'],
    prompt: '',
  }
  const insight = readingComprehension(s, seed, synthetic as never, 99)
  assert.ok(insight.unknownOutsideCount >= 5)
  assert.ok(insight.coverage < 30)
  assert.equal(insight.zone, 'challenging')
})

test('time-based fourStrands tracks seconds per Nation strand and persists through backup restore', () => {
  const s = initial()
  track(s, 30, 'girdi')
  track(s, 30, 'cikti')
  track(s, 30, 'dil')
  track(s, 30, 'akicilik')

  const report = fourStrands(s)
  assert.equal(report.trackingMode, 'time')
  assert.equal(report.balanceScore, 100)
  assert.equal(report.totalMinutes, 2)
  for (const st of report.strands) {
    assert.equal(st.percent, 25)
    assert.equal(st.minutes, 0.5)
  }

  const restored = restore(JSON.stringify(s))
  assert.equal(fourStrands(restored).trackingMode, 'time')
  assert.equal(fourStrands(restored).balanceScore, 100)
})
