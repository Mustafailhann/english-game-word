import 'fake-indexeddb/auto'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { initial } from '../lib/engine'
import { localProgress, openProgressDB, ProgressConflict } from '../lib/local-progress'
import { restore } from '../lib/storage'

function memoryJournal() {
  const data = new Map<string, string>()
  return {
    get length() { return data.size },
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value) },
    removeItem: (key: string) => { data.delete(key) },
    key: (index: number) => [...data.keys()][index] ?? null,
  }
}

test('stale tabs cannot silently overwrite IndexedDB and keep a downloadable copy', async () => {
  const db = openProgressDB('AuditQuest-conflict-test')
  const journal = memoryJournal()
  const active = localProgress(db, () => journal, 'active', restore)
  const stale = localProgress(db, () => journal, 'stale', restore)
  await Promise.all([active.read(), stale.read()])
  const latest = initial()
  latest.prefs.name = 'Deniz'
  latest.notes.audit = 'Updated on the first tab'
  await active.save(latest)
  const copy = initial()
  copy.prefs.name = 'Mert'
  await assert.rejects(stale.save(copy), ProgressConflict)
  copy.notes.audit = 'Updated on the second tab'
  await assert.rejects(stale.save(copy), ProgressConflict)
  const reopened = localProgress(db, () => journal, 'reopened', restore)
  assert.deepEqual(await reopened.read(), latest)
  assert.deepEqual(reopened.recoveryCopies().map(r => r.data), [copy])
  await db.delete()
})

test('an immediate reload can recover the most recent queued backup from the same writer', async () => {
  const db = openProgressDB('AuditQuest-reload-test')
  const journal = memoryJournal()
  const original = localProgress(db, () => journal, 'original', restore)
  await original.read()
  const one = initial()
  one.prefs.name = 'Deniz'
  const two = structuredClone(one)
  two.notes.case = 'Draft from the last edit'
  const pending = Promise.all([original.save(one), original.save(two)])
  const reopened = localProgress(db, () => journal, 'reopened', restore)
  const recovered = reopened.read()
  await pending
  assert.deepEqual(await recovered, two)
  assert.equal(reopened.recoveryCopies().length, 0)
  await db.delete()
})


test('a recoverable journal can survive a page closing before the pending write commits', async () => {
  const db = openProgressDB('AuditQuest-journal-recovery-test')
  const journal = memoryJournal()
  const state = initial()
  state.notes.case = 'Unsaved draft'
  journal.setItem('auditquest:pending-v2:closed-tab', JSON.stringify({
    id: 'local', data: state, base: 0, revision: 3, writer: 'closed-tab',
  }))
  const reopened = localProgress(db, () => journal, 'new-tab', restore)
  assert.deepEqual(await reopened.read(), state)
  assert.equal(journal.length, 0)
  assert.equal((await db.table('profiles').get('local')).revision, 3)
  await db.delete()
})
