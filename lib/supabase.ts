import { createClient } from '@supabase/supabase-js'
import type { State } from './engine'
import { restore } from './storage'
import { snapshot, type RemoteProgress } from './sync-plan'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const supabase = url && key
  ? createClient(url, key, { auth: { flowType: 'pkce' } })
  : null

export async function getRemoteProgress(accountId: string): Promise<RemoteProgress | null> {
  if (!supabase) throw new Error('Cloud is not configured.')
  const { data, error } = await supabase.from('auditquest_progress')
    .select('revision,payload,saved_at').eq('user_id', accountId)
    .order('revision', { ascending: false }).limit(1).maybeSingle()
  if (error) throw error
  if (!data) return null
  if (!Number.isSafeInteger(data.revision) || data.revision < 1 || typeof data.saved_at !== 'string' || !Number.isFinite(Date.parse(data.saved_at))) {
    throw new Error('Invalid cloud revision.')
  }
  const state = restore(JSON.stringify(data.payload))
  return { revision: data.revision, data: state, snapshot: snapshot(state), savedAt: data.saved_at }
}

export async function putRemoteProgress(accountId: string, revision: number, state: State): Promise<number | null> {
  if (!supabase) throw new Error('Cloud is not configured.')
  const serialized = JSON.stringify(state)
  if (new TextEncoder().encode(serialized).byteLength > 8_000_000) throw new Error('profile-too-large')
  const { data, error } = await supabase.rpc('save_auditquest_progress', {
    p_user_id: accountId, p_expected_revision: revision, p_payload: JSON.parse(serialized),
  })
  if (error) throw error
  if (data !== null && (!Number.isSafeInteger(data) || data !== revision + 1)) throw new Error('Invalid save response.')
  return data
}
