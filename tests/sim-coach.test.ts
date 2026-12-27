import { test } from 'node:test'
import assert from 'node:assert/strict'
import { auditSimulations } from '../data/simulations'
import { evaluateLocally } from '../lib/coach'
import { initial } from '../lib/engine'
import { fourStrands } from '../lib/strands'

test('all branching simulations have valid graph links and reachable outcomes', () => {
  assert.equal(auditSimulations.length, 4)
  assert.equal(new Set(auditSimulations.map(s => s.id)).size, 4)
  for (const sim of auditSimulations) {
    assert.ok(sim.nodes[sim.start], sim.id)
    let outcomes = 0
    for (const node of Object.values(sim.nodes)) {
      if (node.outcome) {
        outcomes++
        assert.ok(node.outcome.title && node.outcome.summary)
      } else {
        assert.ok(node.choices && node.choices.length >= 2, `${sim.id}:${node.id}`)
        for (const choice of node.choices) {
          assert.ok(sim.nodes[choice.next], `${sim.id}:${node.id}->${choice.next}`)
          assert.ok(choice.note && choice.text)
        }
      }
    }
    assert.ok(outcomes >= 2, `${sim.id} should have multiple outcomes`)
  }
})

test('evaluateLocally scores diplomatic evidence-based audit English higher than blunt short drafts', () => {
  const strong = evaluateLocally({
    mode: 'interview',
    prompt: 'Ask for evidence of disabled account',
    draft: 'During our review, we noted a former employee account remained active. Could you please share dated evidence such as the disablement ticket and access log confirming when it was closed? We recommend aligning on a remediation plan.',
  })
  const weak = evaluateLocally({
    mode: 'interview',
    prompt: 'Ask for evidence of disabled account',
    draft: 'You forgot to close it, this is broken and completely wrong',
  })

  assert.equal(strong.source, 'local')
  assert.ok(strong.scores.technical > weak.scores.technical)
  assert.ok(strong.scores.tone > weak.scores.tone)
  assert.ok(strong.scores.clarity > weak.scores.clarity)
  assert.ok(strong.rewritten.length > 20 && strong.followUp.endsWith('?'))
  assert.ok(weak.improvements.some(i => i.includes('forgot') || i.includes('broken')))
})

test('completed branching simulations contribute to Output strand in fourStrands', () => {
  const s = initial()
  s.bests['sim:leaver-pushback'] = 100
  const report = fourStrands(s)
  assert.ok(report.strands.find(st => st.id === 'cikti')!.points >= 3)
})
