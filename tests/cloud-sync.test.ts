import 'fake-indexeddb/auto'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import Dexie from 'dexie'
import { starter } from '../data/words'
import { answer, initial, newLesson, type State } from '../lib/engine'
import { localProgress, openProgressDB } from '../lib/local-progress'
import { runSync } from '../lib/run-sync'
import { restore } from '../lib/storage'
import { snapshot, type DeviceLink, type RemoteProgress } from '../lib/sync-plan'

function cloud() {
  let latest: RemoteProgress | null = null
  let writes = 0
  const getRemote = async () => structuredClone(latest)
  const putRemote = async (_account: string, expected: number, data: State) => {
    if ((latest?.revision ?? 0) !== expected) return null
    const revision = expected + 1
    latest = { revision, data: structuredClone(data), snapshot: snapshot(data), savedAt: '2026-12-24T12:00:00Z' }
    writes++
    return revision
  }
  return { getRemote, putRemote, writes: () => writes }
}

function device(transport: ReturnType<typeof cloud>, start = initial()) {
  let data = start
  let link: DeviceLink | undefined = { id: 'device', accountId: 'account', checkpoint: null }
  const copies: { source: 'device' | 'cloud'; data: State }[] = []
  return {
    io: {
      ...transport,
      active: () => true,
      getLink: async () => structuredClone(link),
      current: () => data,
      flushed: async () => {},
      apply: async (remote: State, expected: string, active: () => boolean) => {
        if (!active() || expected !== snapshot(data)) return false
        data = structuredClone(remote)
        return true
      },
      setCheckpoint: async (account: string, checkpoint: NonNullable<DeviceLink['checkpoint']>) => {
        if (link?.accountId === account) link = { ...link, checkpoint }
      },
      archive: async (source: 'device' | 'cloud', data: State) => { copies.push({ source, data: structuredClone(data) }) },
    },
    edit: (change: (value: State) => void) => { const next = structuredClone(data); change(next); data = next },
    unlink: () => { link = undefined },
    copies,
  }
}

test('ilk eşitlemede mevcut XP, tekrar kartı ve yarım ders buluta çıkar ve boş cihazda açılır', async () => {
  const transport = cloud()
  const old = initial()
  old.setup = true
  old.prefs.name = 'Mustafa'
  answer(old, starter[0], 0, true, false, 900)
  newLesson(old, starter, 'Ders', starter[1])
  const first = device(transport, old)
  const second = device(transport)
  assert.equal((await runSync(first.io, 'account')).kind, 'synced')
  assert.equal((await runSync(second.io, 'account')).kind, 'synced')
  assert.deepEqual(second.io.current(), old)
  assert.equal(transport.writes(), 1)
  await runSync(first.io, 'account')
  await runSync(second.io, 'account')
  assert.equal(transport.writes(), 1)
})

test('iki cihaz çakıştığında otomatik yazılmaz, bulutu seçince cihazın kopyası saklanır', async () => {
  const transport = cloud()
  const first = device(transport)
  first.edit(data => { data.setup = true })
  await runSync(first.io, 'account')
  const second = device(transport)
  await runSync(second.io, 'account')
  first.edit(data => { data.prefs.name = 'Masaüstü' })
  second.edit(data => { data.notes.practice = 'Çevrimdışı not' })
  await runSync(first.io, 'account')
  const conflict = await runSync(second.io, 'account')
  assert.equal(conflict.kind, 'conflict')
  if (conflict.kind !== 'conflict') return
  assert.equal(transport.writes(), 2)
  assert.equal(second.io.current().notes.practice, 'Çevrimdışı not')
  await runSync(second.io, 'account', { keep: 'cloud', cloud: conflict.remote })
  assert.equal(second.io.current().prefs.name, 'Masaüstü')
  assert.equal(second.copies[0].data.notes.practice, 'Çevrimdışı not')
  assert.equal(second.copies[0].source, 'device')
  assert.equal(transport.writes(), 2)
})

test('cihaz kopyası seçilince önce bulut yedeği alınır ve eski çakışma kararı yeni sürümü ezemez', async () => {
  const transport = cloud()
  const first = device(transport)
  first.edit(data => { data.prefs.name = 'İlk' })
  await runSync(first.io, 'account')
  const second = device(transport)
  second.edit(data => { data.prefs.name = 'İkinci' })
  const conflict = await runSync(second.io, 'account')
  assert.equal(conflict.kind, 'conflict')
  if (conflict.kind !== 'conflict') return
  first.edit(data => { data.prefs.name = 'Yeni bulut' })
  await runSync(first.io, 'account')
  const updated = await runSync(second.io, 'account', { keep: 'device', cloud: conflict.remote })
  assert.equal(updated.kind, 'conflict')
  assert.equal((await transport.getRemote())?.data.prefs.name, 'Yeni bulut')
  if (updated.kind !== 'conflict') return
  await runSync(second.io, 'account', { keep: 'device', cloud: updated.remote })
  assert.equal((await transport.getRemote())?.data.prefs.name, 'İkinci')
  assert.equal(second.copies[0].source, 'cloud')
  assert.equal(second.copies[0].data.prefs.name, 'Yeni bulut')
})

test('eşzamanlı ilk yazımda yalnızca bir cihaz kazanır, diğeri çakışma alır', async () => {
  const transport = cloud()
  const first = device(transport)
  const second = device(transport)
  first.edit(data => { data.prefs.name = 'İlk' })
  second.edit(data => { data.prefs.name = 'İkinci' })
  const result = await Promise.all([runSync(first.io, 'account'), runSync(second.io, 'account')])
  assert.deepEqual(result.map(item => item.kind).sort(), ['conflict', 'synced'])
  assert.equal(transport.writes(), 1)
})

test('bağlanmamış veya farklı hesaba ait bir tarayıcı ilerlemeyi göndermez', async () => {
  const transport = cloud()
  const first = device(transport)
  first.edit(data => { data.prefs.name = 'Yerel' })
  assert.equal((await runSync(first.io, 'other')).kind, 'mismatch')
  first.unlink()
  assert.equal((await runSync(first.io, 'account')).kind, 'unlinked')
  assert.equal(transport.writes(), 0)
})

test('IndexedDB şema yükseltmesi eski profil sürümünü ve verisini korur', async () => {
  const old = new Dexie('AuditQuest-before-cloud')
  old.version(1).stores({ profiles: 'id' })
  const previous = initial()
  previous.prefs.name = 'Eski kayıt'
  answer(previous, starter[0], 0, true, false, 950)
  await old.table('profiles').put({ id: 'local', revision: 7, writer: 'old', data: previous })
  old.close()
  const upgraded = openProgressDB(old.name)
  const progress = localProgress(upgraded, () => null, 'new', restore)
  assert.deepEqual(await progress.read(), previous)
  const profile = await upgraded.table('profiles').get('local')
  assert.equal(profile.revision, 7)
  assert.equal(await upgraded.table('cloud').count(), 0)
  assert.equal(await upgraded.table('syncBackups').count(), 0)
  await upgraded.delete()
})
