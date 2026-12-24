import { initial, type State } from './engine'

export type Checkpoint = { revision: number; snapshot: string }
export type RemoteProgress = Checkpoint & { savedAt: string; data: State }
export type DeviceLink = { id: 'device'; accountId: string; checkpoint: Checkpoint | null }

type Plan =
  | { action: 'synced'; checkpoint: Checkpoint }
  | { action: 'pull'; remote: RemoteProgress }
  | { action: 'push'; expectedRevision: number }
  | { action: 'conflict'; remote: RemoteProgress }
  | { action: 'missing' }
  | { action: 'unchanged' }

function orderedJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(orderedJson)
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([key, item]) => [key, orderedJson(item)]))
}

/** Serialize dates the same way as a profile backup and ignore key order. */
export function snapshot(data: State) {
  return JSON.stringify(orderedJson(JSON.parse(JSON.stringify(data))))
}

export function isBlank(data: State) {
  const blank = initial()
  blank.created = data.created
  return snapshot(data) === snapshot(blank)
}

export function planSync(local: State, remote: RemoteProgress | null, base: Checkpoint | null): Plan {
  const current = snapshot(local)
  if (!remote) {
    if (base && base.revision > 0) return { action: 'missing' }
    if (isBlank(local)) return { action: 'unchanged' }
    return { action: 'push', expectedRevision: 0 }
  }
  if (remote.snapshot === current) {
    return { action: 'synced', checkpoint: { revision: remote.revision, snapshot: current } }
  }
  if (!base) return isBlank(local) ? { action: 'pull', remote } : { action: 'conflict', remote }
  if (remote.revision < base.revision) return { action: 'missing' }
  if (remote.snapshot === base.snapshot) {
    return { action: 'push', expectedRevision: remote.revision }
  }
  if (current === base.snapshot && remote.revision > base.revision) return { action: 'pull', remote }
  return { action: 'conflict', remote }
}
