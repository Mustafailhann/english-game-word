import { useCallback, useEffect, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { archiveCloudConflict, getLink, linkDevice, setCheckpoint } from './cloud-store'
import { getRemoteProgress, putRemoteProgress, supabase } from './supabase'
import { runSync, type SyncResolution, type SyncResult } from './run-sync'
import type { State } from './engine'
import { ProgressConflict } from './local-progress'

type UIStatus =
  | { kind: 'loading' | 'busy' | 'offline' }
  | { kind: 'error'; notice: string }
  | SyncResult

type SyncOptions = { enable?: boolean; decision?: SyncResolution }
type PendingSync = { account: string; options?: SyncOptions }

export function useCloudSync(ready: boolean, current: () => State,
  apply: (value: State, expected: string, active: () => boolean) => Promise<boolean>, flushed: () => Promise<void>) {
  const [session, setSession] = useState<Session | null>()
  const [status, setStatus] = useState<UIStatus>({ kind: 'loading' })
  const [online, setOnline] = useState(true)
  const [archiveVersion, setArchiveVersion] = useState(0)
  const active = useRef<string | undefined>(undefined)
  const working = useRef(false)
  const requested = useRef<PendingSync | undefined>(undefined)
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const dirtyWhileOpen = useRef(false)
  const [followUp, setFollowUp] = useState<PendingSync>()

  const run = useCallback(async (account: string, options?: SyncOptions) => {
    if (active.current !== account || !ready) return
    if (working.current) {
      if (options || !requested.current) requested.current = { account, options }
      return
    }
    if (!navigator.onLine) {
      setStatus(prev => prev.kind === 'conflict' ? prev : { kind: 'offline' })
      return
    }
    working.current = true
    const stillActive = () => active.current === account
    setStatus(prev => prev.kind === 'conflict' && !options?.decision ? prev : { kind: 'busy' })
    try {
      if (options?.enable && !await linkDevice(account)) {
        if (stillActive()) setStatus({ kind: 'mismatch' })
        return
      }
      const result = await runSync({
        active: stillActive, getLink, current, apply, flushed,
        getRemote: getRemoteProgress, putRemote: putRemoteProgress, setCheckpoint,
        archive: async (source, data) => {
          await archiveCloudConflict(source, data)
          setArchiveVersion(n => n + 1)
        },
      }, account, options?.decision)
      if (stillActive()) setStatus(result)
    } catch (error) {
      if (stillActive()) setStatus(!navigator.onLine
        ? { kind: 'offline' }
        : { kind: 'error', notice: error instanceof ProgressConflict
          ? 'Bu sekme güncel yerel kaydın gerisinde. Sayfayı yenileyip eşitlemeyi tekrar dene.'
          : error instanceof Error && error.message === 'profile-too-large'
          ? 'Bu profil buluta sığacak boyuttan büyük. Yerel kopyan korunuyor.'
          : 'Eşitleme tamamlanamadı. Yerel ilerlemen korunuyor.' })
    } finally {
      working.current = false
      const pending = requested.current
      requested.current = undefined
      if (pending && active.current === pending.account) setFollowUp(pending)
    }
  }, [apply, current, flushed, ready])

  useEffect(() => {
    if (!supabase) return
    const events = supabase.auth.onAuthStateChange((_event, next) => {
      const nextAccount = next?.user.id
      if (active.current !== nextAccount) setStatus({ kind: 'loading' })
      active.current = nextAccount
      setSession(next)
    })
    return () => {
      active.current = undefined
      events.data.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const check = () => {
      setOnline(navigator.onLine)
      const account = session?.user.id
      if (!account) return
      if (document.visibilityState === 'visible') {
        void run(account)
      } else if (dirtyWhileOpen.current && navigator.onLine) {
        dirtyWhileOpen.current = false
        clearTimeout(debounceTimer.current)
        void run(account)
      }
    }
    const flushBeforeLeave = () => {
      const account = session?.user.id
      if (account && dirtyWhileOpen.current && navigator.onLine) {
        dirtyWhileOpen.current = false
        clearTimeout(debounceTimer.current)
        void run(account)
      }
    }
    check()
    const interval = window.setInterval(check, 15_000)
    window.addEventListener('online', check)
    window.addEventListener('offline', check)
    window.addEventListener('focus', check)
    window.addEventListener('pagehide', flushBeforeLeave)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearTimeout(debounceTimer.current)
      window.clearInterval(interval)
      window.removeEventListener('online', check)
      window.removeEventListener('offline', check)
      window.removeEventListener('focus', check)
      window.removeEventListener('pagehide', flushBeforeLeave)
      document.removeEventListener('visibilitychange', check)
    }
  }, [session?.user.id, run])

  useEffect(() => {
    if (!followUp) return
    setFollowUp(undefined)
    void run(followUp.account, followUp.options)
  }, [followUp, run])

  const scheduleSync = useCallback((delayMs = 1200) => {
    const account = active.current
    if (!account) return
    dirtyWhileOpen.current = true
    clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => {
      dirtyWhileOpen.current = false
      if (active.current === account && navigator.onLine) void run(account)
    }, delayMs)
  }, [run])

  function sync(options?: SyncOptions) {
    if (session?.user.id) {
      dirtyWhileOpen.current = false
      clearTimeout(debounceTimer.current)
      return run(session.user.id, options)
    }
  }

  return { session, status, online, archiveVersion, sync, scheduleSync, configured: supabase !== null }
}

export type CloudSync = ReturnType<typeof useCloudSync>
