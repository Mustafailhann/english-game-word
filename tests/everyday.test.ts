import { test } from 'node:test'
import assert from 'node:assert/strict'
import { connectedSpeech, everydayPhrases, everydaySpeakingTopics } from '../data/everyday'
import { initial } from '../lib/engine'
import { fourStrands } from '../lib/strands'

test('16 connected speech reductions have distinct options and movie lines', () => {
  assert.equal(connectedSpeech.length, 16)
  assert.equal(new Set(connectedSpeech.map(c => c.id)).size, 16)
  for (const item of connectedSpeech) {
    assert.ok(item.spoken && item.written && item.movieLine && item.movieTr && item.tip)
    const opts = [item.written, ...item.distractors]
    assert.equal(new Set(opts).size, 4, item.id)
  }
})

test('24 everyday TV/YouTube phrases have valid cloze sentences', () => {
  assert.equal(everydayPhrases.length, 24)
  assert.equal(new Set(everydayPhrases.map(p => p.id)).size, 24)
  assert.equal(new Set(everydayPhrases.map(p => p.phrase.toLowerCase())).size, 24)
  for (const item of everydayPhrases) {
    assert.ok(item.cloze.includes('____'), item.id)
    assert.ok(item.tr && item.example && item.exampleTr)
  }
})

test('6 everyday speaking topics exist and media drills count toward Four Strands', () => {
  assert.equal(everydaySpeakingTopics.length, 6)
  const s = initial()
  s.bests['media:cs:cs-gonna'] = 1
  s.bests['media:pv:ep-figure-out'] = 1
  const report = fourStrands(s)
  assert.ok(report.strands.find(st => st.id === 'girdi')!.points >= 2)
  assert.ok(report.strands.find(st => st.id === 'dil')!.points >= 2)
})
