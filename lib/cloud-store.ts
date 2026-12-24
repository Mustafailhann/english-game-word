import { type State } from './engine'
import { profileDB } from './storage'
import type { DeviceLink } from './sync-plan'

export type CloudCopy = { id: string; savedAt: string; source: 'device' | 'cloud'; data: State }

const links = profileDB.table<DeviceLink, string>('cloud')
const copies = profileDB.table<CloudCopy, string>('syncBackups')

export const getLink = () => links.get('device')

export async function linkDevice(accountId: string) {
  return profileDB.transaction('rw', links, async () => {
    const previous = await getLink()
    if (previous) return previous.accountId === accountId
    await links.add({ id: 'device', accountId, checkpoint: null })
    return true
  })
}

export async function setCheckpoint(accountId: string, checkpoint: NonNullable<DeviceLink['checkpoint']>) {
  await profileDB.transaction('rw', links, async () => {
    const link = await getLink()
    if (link?.accountId !== accountId) return
    if (link.checkpoint && link.checkpoint.revision > checkpoint.revision) return
    await links.put({ ...link, checkpoint: { revision: checkpoint.revision, snapshot: checkpoint.snapshot } })
  })
}

export function archiveCloudConflict(source: CloudCopy['source'], data: State) {
  return copies.add({ id: crypto.randomUUID(), source, data, savedAt: new Date().toISOString() })
}

export const cloudConflictCopies = () => copies.orderBy('savedAt').reverse().toArray()
