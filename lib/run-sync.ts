import type { State } from './engine'
import { planSync, snapshot, type Checkpoint, type DeviceLink, type RemoteProgress } from './sync-plan'

export type SyncResult =
  | { kind: 'synced' | 'unlinked' | 'mismatch' | 'missing' | 'retry' | 'cancelled' }
  | { kind: 'conflict'; remote: RemoteProgress }

export type SyncResolution = {
  keep: 'device' | 'cloud'
  cloud: Pick<Checkpoint, 'revision' | 'snapshot'>
}

type SyncIO = {
  active: () => boolean
  getLink: () => Promise<DeviceLink | undefined>
  current: () => State
  flushed: () => Promise<void>
  apply: (remote: State, expected: string, active: () => boolean) => Promise<boolean>
  getRemote: (account: string) => Promise<RemoteProgress | null>
  putRemote: (account: string, rev: number, data: State) => Promise<number | null>
  setCheckpoint: (account: string, checkpoint: Checkpoint) => Promise<void>
  archive: (source: 'device' | 'cloud', state: State) => Promise<unknown>
}

export async function runSync(io: SyncIO, account: string, resolution?: SyncResolution): Promise<SyncResult> {
  const link = await io.getLink()
  if (!io.active()) return { kind: 'cancelled' }
  if (!link) return { kind: 'unlinked' }
  if (link.accountId !== account) return { kind: 'mismatch' }

  // After another device wins a write, fetch again. Never reuse the stale
  // expected revision or automatically retry an explicit conflict decision.
  for (let attempt = 0; attempt < 2; attempt++) {
    await io.flushed()
    if (!io.active()) return { kind: 'cancelled' }
    const remote = await io.getRemote(account)
    if (!io.active()) return { kind: 'cancelled' }
    const latestLink = await io.getLink()
    if (latestLink?.accountId !== account || !io.active()) return { kind: 'cancelled' }
    await io.flushed()
    if (!io.active()) return { kind: 'cancelled' }
    const local = io.current()
    const serialized = snapshot(local)

    if (resolution) {
      if (!remote) return { kind: 'missing' }
      if (remote.revision !== resolution.cloud.revision || remote.snapshot !== resolution.cloud.snapshot) {
        return { kind: 'conflict', remote }
      }
      if (resolution.keep === 'cloud') {
        if (serialized !== remote.snapshot) await io.archive('device', local)
        if (!io.active()) return { kind: 'cancelled' }
        if (!await io.apply(remote.data, serialized, io.active)) return { kind: 'retry' }
        if (io.active()) await io.setCheckpoint(account, remote)
        return { kind: 'synced' }
      }
      if (serialized !== remote.snapshot) await io.archive('cloud', remote.data)
      else {
        await io.setCheckpoint(account, remote)
        return { kind: 'synced' }
      }
      await io.flushed()
      if (!io.active()) return { kind: 'cancelled' }
      if (snapshot(io.current()) !== serialized) return { kind: 'retry' }
      const revision = await io.putRemote(account, remote.revision, local)
      if (!io.active()) return { kind: 'cancelled' }
      if (revision === null) {
        const updated = await io.getRemote(account)
        return updated ? { kind: 'conflict', remote: updated } : { kind: 'missing' }
      }
      await io.setCheckpoint(account, { revision, snapshot: serialized })
      return { kind: 'synced' }
    }

    const plan = planSync(local, remote, latestLink.checkpoint)
    switch (plan.action) {
      case 'synced':
        await io.setCheckpoint(account, plan.checkpoint)
        return { kind: 'synced' }
      case 'unchanged':
        return { kind: 'synced' }
      case 'missing':
        return { kind: 'missing' }
      case 'conflict':
        return { kind: 'conflict', remote: plan.remote }
      case 'pull':
        if (!await io.apply(plan.remote.data, serialized, io.active)) return { kind: 'retry' }
        if (io.active()) await io.setCheckpoint(account, plan.remote)
        return { kind: 'synced' }
      case 'push': {
        const revision = await io.putRemote(account, plan.expectedRevision, local)
        if (!io.active()) return { kind: 'cancelled' }
        if (revision === null) continue
        await io.setCheckpoint(account, { revision, snapshot: serialized })
        return { kind: 'synced' }
      }
    }
  }
  return { kind: 'retry' }
}
