import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lexicalChunks, toneChallenges } from '../data/register'
import { initial } from '../lib/engine'
import { fourStrands } from '../lib/strands'

test('12 unique corporate register challenges with 3 distinct options and key chunks', () => {
  assert.equal(toneChallenges.length, 12)
  assert.equal(new Set(toneChallenges.map(c => c.id)).size, 12)
  for (const item of toneChallenges) {
    assert.ok(item.situation && item.blunt && item.targetTone && item.explanation)
    assert.equal(item.choices.length, 3)
    assert.equal(new Set(item.choices).size, 3)
    assert.ok(item.keyChunks.length >= 2)
  }
})

test('24 unique lexical chunks with valid cloze sentences', () => {
  assert.equal(lexicalChunks.length, 24)
  assert.equal(new Set(lexicalChunks.map(c => c.id)).size, 24)
  assert.equal(new Set(lexicalChunks.map(c => c.chunk.toLowerCase())).size, 24)
  for (const c of lexicalChunks) {
    assert.ok(c.cloze.includes('____'), c.id)
    assert.ok(c.example.toLowerCase().includes(c.chunk.toLowerCase()), c.id)
    assert.ok(c.tr && c.exampleTr)
  }
})

test('tone and chunk completions contribute to Output and Language strands', () => {
  const s = initial()
  s.bests['tone:active-leaver'] = 1
  s.bests['chunk:c-sod'] = 1
  const report = fourStrands(s)
  assert.ok(report.strands.find(st => st.id === 'cikti')!.points >= 2)
  assert.ok(report.strands.find(st => st.id === 'dil')!.points >= 2)
})
