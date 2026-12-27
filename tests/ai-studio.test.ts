import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chatScenarios, offlineChatFallback } from '../lib/ai-studio'
import { detectProvider } from '../lib/llm'
import { initial } from '../lib/engine'
import { fourStrands } from '../lib/strands'

test('detectProvider routes Groq, OpenRouter, and Gemini keys automatically', () => {
  assert.equal(detectProvider('gsk_123456'), 'groq')
  assert.equal(detectProvider('sk-or-v1-abc'), 'openrouter')
  assert.equal(detectProvider('AIzaSyTestKey'), 'gemini')
})

test('chat scenarios include both everyday/media and professional audit roles', () => {
  assert.equal(chatScenarios.length, 6)
  assert.equal(new Set(chatScenarios.map(s => s.id)).size, 6)
  assert.ok(chatScenarios.some(s => s.category === 'Günlük & Medya'))
  assert.ok(chatScenarios.some(s => s.category === 'Mesleki & Denetim'))
  for (const sc of chatScenarios) {
    assert.ok(sc.title && sc.partner && sc.opening && sc.openingTr && sc.systemGoal)
  }
})

test('offlineChatFallback returns structured coaching fields and ai:chat contributes to Output strand', () => {
  const res = offlineChatFallback('Yes, I liked it', 'Dizi & Film Sohbeti')
  assert.equal(res.source, 'local')
  assert.ok(res.reply && res.replyTr && res.correction && res.tipTr)

  const s = initial()
  s.bests['ai:chat'] = 3
  const report = fourStrands(s)
  assert.ok(report.strands.find(st => st.id === 'cikti')!.points >= 6)
})
