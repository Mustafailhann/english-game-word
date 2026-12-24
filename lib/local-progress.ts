import Dexie from 'dexie'
import { initial, type State } from './engine'

type Stored = { id: string; data: State; revision?: number; writer?: string }
type Pending = Stored & { revision: number; base: number; writer: string }
type Journal = Pick<Storage, 'length' | 'getItem' | 'setItem' | 'removeItem' | 'key'>
type JournalEntry = { key: string; raw: string; revision: number; base?: number; writer?: string; data: unknown }
type Decode = (raw: string) => State

export const legacyJournalKey = 'auditquest:pending-v1'
const journalPrefix = 'auditquest:pending-v2:'
const localId = 'local'

export class ProgressConflict extends Error {
  constructor() { super('Progress was saved in a different tab.') }
}

export function openProgressDB(name = 'AuditQuest') {
  const db = new Dexie(name)
  db.version(1).stores({ profiles: 'id' })
  db.version(2).stores({ profiles: 'id', cloud: 'id', syncBackups: 'id,savedAt' })
  return db
}

export function localProgress(db: Dexie, getJournal: () => Journal | null, writer: string, decode: Decode) {
  const table = db.table<Stored, string>('profiles')
  const journalKey = journalPrefix + writer
  let revision = 0
  let committed = 0
  let queue = Promise.resolve()

  function entries() {
    const list: JournalEntry[] = []
    try {
      const storage = getJournal()
      if (!storage) return list
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i)
        if (!key || key !== legacyJournalKey && !key.startsWith(journalPrefix)) continue
        const raw = storage.getItem(key)
        if (!raw) continue
        try {
          const parsed = JSON.parse(raw)
          if (!Number.isSafeInteger(parsed?.revision) || parsed.revision < 1) continue
          if (key !== legacyJournalKey && (
            !Number.isSafeInteger(parsed.base) || parsed.base < 0 ||
            parsed.base >= parsed.revision || parsed.writer !== key.slice(journalPrefix.length)
          )) continue
          list.push({ key, raw, revision: parsed.revision, base: parsed.base, writer: parsed.writer, data: parsed.data })
        } catch { /* Keep an invalid journal untouched. */ }
      }
    } catch { /* IndexedDB can still be used without browser storage. */ }
    return list
  }

  function removeIfUnchanged(key: string, raw: string) {
    try {
      const storage = getJournal()
      if (storage?.getItem(key) === raw) storage.removeItem(key)
    } catch { /* The next read can clear an already committed copy. */ }
  }

  function sharesBase(row: Stored | undefined, entry: { base?: number; revision: number; writer?: string }) {
    const saved = row?.revision ?? 0
    if (entry.revision <= saved) return false
    if (entry.base === undefined) return true // Pre-upgrade journal, retained for reloads and old profiles.
    return saved === entry.base || row?.writer === entry.writer && saved > entry.base
  }

  async function read() {
    const { row, cleanup } = await db.transaction('rw', table, async () => {
      const row = await table.get(localId)
      const saved = row?.revision ?? 0
      const journal = entries()
      const cleanup = journal.filter(entry =>
        entry.revision <= saved && (entry.key === legacyJournalKey || entry.writer === row?.writer))
      const candidates = journal.filter(entry => sharesBase(row, entry)).flatMap(entry => {
        try { return [{ entry, data: decode(JSON.stringify(entry.data)) }] }
        catch { return [] }
      })
      if (candidates.length !== 1) return { row, cleanup }
      const { entry, data } = candidates[0]
      const recovered = { id: localId, data, revision: entry.revision, writer: entry.writer }
      await table.put(recovered)
      return { row: recovered, cleanup: [...cleanup, entry] }
    })
    revision = committed = row?.revision ?? 0
    for (const entry of cleanup) removeIfUnchanged(entry.key, entry.raw)
    return row?.data ?? initial()
  }

  function save(data: State) {
    const pending: Pending = { id: localId, data, revision: ++revision, writer, base: committed }
    const raw = JSON.stringify(pending)
    try { getJournal()?.setItem(journalKey, raw) }
    catch { /* If the storage quota is exhausted, keep committing to IndexedDB. */ }
    queue = queue.catch(() => {}).then(async () => {
      const persisted = await db.transaction('rw', table, async () => {
        const row = await table.get(localId)
        const saved = row?.revision ?? 0
        if (row?.writer === writer && saved >= pending.revision) return saved
        if (!sharesBase(row, pending)) throw new ProgressConflict()
        await table.put({ id: localId, data, revision: pending.revision, writer })
        return pending.revision
      })
      committed = Math.max(committed, persisted)
      removeIfUnchanged(journalKey, raw)
    })
    return queue
  }

  function recoveryCopies() {
    return entries().flatMap(entry => {
      try { return [{ revision: entry.revision, data: decode(JSON.stringify(entry.data)) }] }
      catch { return [] }
    })
  }

  const readCommitted = async () => (await table.get(localId))?.data
  return { read, readCommitted, save, flushed: () => queue, recoveryCopies }
}
