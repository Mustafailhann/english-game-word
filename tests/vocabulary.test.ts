import 'fake-indexeddb/auto'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { categories, expansionIds, seed, starter } from '../data/words'
import { answer, choices, clean, initial, newLesson, vocabulary } from '../lib/engine'
import { read, restore, save } from '../lib/storage'
import { findTerm, maskTerm, sentenceParts } from '../lib/term'

const expansion = seed.filter(word => expansionIds.has(word.id))
const oldBuildHash = 'f4f56352ea1b84b1f5fb70d203da8ff5d6a25c2ab2fe2f4290250d4b257065ea'

test('the starter entries, their identities and their order are unchanged', () => {
  const hash = createHash('sha256').update(JSON.stringify(starter)).digest('hex')
  assert.equal(hash, oldBuildHash)
  assert.deepEqual(seed.slice(0, 500), starter)
})

test('2,000 unique cards with 1,500 original bilingual additions', () => {
  assert.equal(seed.length, 2000)
  assert.equal(expansion.length, 1500)
  assert.equal(new Set(seed.map(word => word.id)).size, 2000)
  assert.equal(new Set(seed.map(word => clean(word.en))).size, 2000)
  assert.deepEqual(categories.map(cat => seed.filter(word => word.cat === cat).length),
    [700, 300, 250, 210, 160, 260, 120])
  assert.equal(new Set(expansion.map(word => word.ex)).size, 150)
  for (const word of expansion) {
    assert.ok(word.tr && word.translation.includes(' ') && word.source.startsWith('AuditQuest'), word.en)
    assert.ok(word.ex !== word.translation, word.en)
    assert.ok(findTerm(word.ex, word.en) >= 0, word.en)
    assert.equal(word.verified, false)
    for (const reverse of [false, true]) {
      const options = choices(word, seed, reverse)
      assert.equal(new Set(options.map(clean)).size, 4, word.en)
      assert.equal(options.filter(value => value === (reverse ? word.en : word.tr)).length, 1, word.en)
    }
  }
})

test('blanking a term does not remove a matching part of a different word', () => {
  assert.equal(findTerm('A warm room with room service.', 'arm'), -1)
  assert.equal(findTerm('A HOT drink with hot chocolate.', 'hot'), 2)
  assert.equal(findTerm('The bank tests end-to-end tests.', 'end-to-end test'), -1)
  assert.equal(findTerm('We track an IP address.', 'IP address'), 12)
  assert.equal(findTerm('Run with -a. Then stop.', '-a'), 9)
})

test('existing IndexedDB state and a legacy backup retain personal cards and references', async () => {
  const state = initial()
  state.setup = true
  state.prefs.name = 'Deniz'
  state.notes['interview:introduce'] = 'My trial interview.'
  state.bests['academy:recovery'] = 1
  state.caseDraft = { id: 0, index: 2, score: 1 }
  state.favorite.push(starter[0].id)
  state.hidden.push(starter[1].id)
  state.known.push(starter[2].id)
  const personal = { ...expansion[0], id: 'user-legacy-alarm', tr: 'uyarı zili', source: 'Kişisel' }
  state.words.push(personal)
  answer(state, starter[0], 0, true, false, 1000)
  answer(state, personal, 0, true, false, 1000)
  assert.ok(newLesson(state, [personal, ...starter], 'Kişisel', personal))
  const before = structuredClone(state)

  await save(state)
  const persisted = await read()
  const imported = restore(JSON.stringify(persisted))
  assert.deepEqual(imported, before)
  const cards = vocabulary(imported)
  assert.deepEqual(cards.filter(word => clean(word.en) === clean(personal.en)), [personal])
  assert.equal(cards.length, 1999)
  assert.equal(cards.find(word => word.id === imported.lesson?.queue[0].id)?.tr, 'uyarı zili')

  const newCard = expansion.find(word => word.en === 'tabletop exercise')!
  answer(imported, newCard, 0, true, false, 1000)
  assert.ok(newLesson(imported, vocabulary(imported), 'IT Audit', newCard))
  const roundTrip = restore(JSON.stringify(imported))
  assert.deepEqual(roundTrip.cards[personal.id], before.cards[personal.id])
  assert.deepEqual(roundTrip.cards[starter[0].id], before.cards[starter[0].id])
  assert.equal(roundTrip.lesson?.queue[0].id, newCard.id)
  assert.equal(roundTrip.cards[newCard.id].correct, 1)
})


test('long contexts stay playable and a repeated expression does not disclose its answer', () => {
  const example = 'The network team updates the list in the morning and checks every record. Later, the team will send the final screen to the manager.'
  assert.equal(maskTerm(example, 'team'), example.replaceAll('team', '____'))
  assert.equal(maskTerm('The seat is near the station.', 'sea'), 'The seat is near the station.')
  const parts = sentenceParts(example)
  assert.ok(parts.length <= 18)
  assert.equal(parts.join(' '), example)
})
