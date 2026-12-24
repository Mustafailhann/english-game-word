import 'fake-indexeddb/auto'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { claimPin, claimWeekly, equipPin, equippedPin, monday, weeklyTask, weeklyReward } from '../lib/collection'
import { blankDay, initial, offset } from '../lib/engine'
import { restore } from '../lib/storage'
import { seed } from '../data/words'

test('the weekly event rotates at Istanbul midnight on Monday and grants its reward once', () => {
  const s = initial()
  const sunday = '2026-12-27'
  const start = monday(sunday)
  assert.equal(start, '2026-12-21')
  const first = weeklyTask(s, sunday)
  s.days['2026-12-17'] = { ...blankDay(), words: 20, review: 20, attempts: 20, cases: 3 }
  s.days['2026-12-28'] = { ...blankDay(), words: 20, review: 20, attempts: 20, cases: 3 }
  assert.equal(first.key, 'weekly-event:2026-12-21')
  assert.equal(weeklyTask(s, sunday).amount, 0)
  assert.equal(claimWeekly(s, sunday), false)
  for (let i = 0; i < 4; i++) {
    s.days[offset(start, i)] = { ...blankDay(), words: 6, review: 5, attempts: 10, cases: 1 }
  }
  assert.equal(claimWeekly(s, sunday), true)
  assert.equal(claimWeekly(s, sunday), false)
  assert.equal(s.xp, weeklyReward.xp)
  assert.equal(s.coins, weeklyReward.coins)
  assert.equal(s.gems, weeklyReward.gems)
  assert.deepEqual(s.inventory, ['pin:weekly'])
  assert.equal(weeklyTask(s, sunday).claimed, true)
  const next = weeklyTask(s, '2026-12-28')
  assert.equal(next.start, '2026-12-28')
  assert.equal(next.claimed, false)
  assert.notEqual(next.id, first.id)
})

test('a pin needs the measured achievement and backup restores the equipped pin', () => {
  const s = initial()
  assert.equal(claimPin(s, 'pin:audit', seed), false)
  equipPin(s, 'pin:audit')
  assert.equal(equippedPin(s), undefined)
  s.cases = { 0: 3, 1: 2, 2: 4 }
  assert.equal(claimPin(s, 'pin:audit', seed), true)
  assert.equal(claimPin(s, 'pin:audit', seed), false)
  equipPin(s, 'pin:audit')
  assert.equal(equippedPin(restore(JSON.stringify(s)))?.id, 'pin:audit')
  equipPin(s, 'pin:unowned')
  assert.equal(equippedPin(s)?.id, 'pin:audit')
  equipPin(s, undefined)
  assert.equal(equippedPin(s), undefined)
  assert.deepEqual(s.inventory, ['pin:audit'])
})
