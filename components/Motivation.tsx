import { useMemo, useState } from 'react'
import { Bell, CalendarRange, Flame, ShieldCheck } from 'lucide-react'
import { readiness, streakReminder, weeklyReport } from '@/lib/motivation'
import type { UI } from '@/lib/ui'
import { Bar } from './Atoms'

const formatDelta = (value: number, unit = '') => (value > 0 ? `+${value}` : String(value)) + unit

export function ReadinessPanel({ ui }: { ui: UI }) {
  const { s, words, go } = ui
  const report = useMemo(() => readiness(s, words), [s, words])

  return (
    <section className="panel stack" aria-labelledby="readiness-title">
      <div className="between wrap">
        <h2 id="readiness-title"><ShieldCheck className="mint" />Mülakat ve Denetim Hazırlığı</h2>
        <span className="tag">%{report.percent} · {report.label}</span>
      </div>
      <Bar value={report.percent} max={100} />
      <div className="stack">
        {report.pillars.map(p => (
          <button key={p.id} className="listRow" onClick={() => go(p.page)}>
            <b>{p.title}</b>
            <span>{p.value} / {p.max}</span>
            <small>%{p.percent}</small>
          </button>
        ))}
      </div>
    </section>
  )
}

export function WeeklyReportPanel({ ui }: { ui: UI }) {
  const { s } = ui
  const report = useMemo(() => weeklyReport(s), [s])
  const { current, delta } = report

  return (
    <section className="panel stack" aria-labelledby="weekly-report-title">
      <div className="between wrap">
        <h2 id="weekly-report-title"><CalendarRange className="mint" />Haftalık Özet</h2>
        <small>Son 7 gün · önceki 7 güne göre</small>
      </div>
      <p>{report.summary}</p>
      <div className="statGrid">
        <div>
          <small>Aktif gün</small>
          <h2>{current.activeDays} / 7</h2>
          <small>{formatDelta(delta.activeDays)} gün</small>
        </div>
        <div>
          <small>Kazanılan XP</small>
          <h2>{current.xp}</h2>
          <small>{formatDelta(delta.xp)} XP</small>
        </div>
        <div>
          <small>Yeni kelime</small>
          <h2>{current.words}</h2>
          <small>{formatDelta(delta.words)}</small>
        </div>
        <div>
          <small>Çalışma süresi</small>
          <h2>{current.minutes} dk</h2>
          <small>{formatDelta(delta.minutes, ' dk')}</small>
        </div>
      </div>
      <small>
        Tekrar: {current.review} · Vaka: {current.cases} · Oyun: {current.games}
        {current.attempts > 0 ? ` · Doğruluk: %${current.accuracy}` : ''}
      </small>
    </section>
  )
}

export function StreakBanner({ ui }: { ui: UI }) {
  const { s } = ui
  const status = useMemo(() => streakReminder(s), [s])
  if (!s.prefs.remind || !status.atRisk) return null

  return (
    <section className="panel between wrap" aria-label="Seri koruması">
      <div className="row">
        <Flame className="mint" size={22} />
        <div>
          <strong>Serini koru ({status.activeStreak} gün)</strong>
          <p>{status.message}</p>
        </div>
      </div>
      <button className="primary" onClick={() => ui.start('Tekrar')}>Hızlı Tekrar Başlat</button>
    </section>
  )
}

export function NotificationCard({ ui }: { ui: UI }) {
  const supported = typeof window !== 'undefined' && 'Notification' in window
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    supported ? Notification.permission : 'unsupported',
  )
  const status = useMemo(() => streakReminder(ui.s), [ui.s])

  async function enable() {
    if (!supported) return
    try {
      const result = await Notification.requestPermission()
      setPermission(result)
      if (result === 'granted') {
        ui.update(t => { t.prefs.remind = true })
        ui.toast('Tarayıcı hatırlatıcıları etkinleştirildi.')
      } else {
        ui.toast('Bildirim izni verilmedi. Tarayıcı ayarlarından açabilirsin.')
      }
    } catch {
      ui.toast('Bildirim izni istenemedi.')
    }
  }

  function sendTest() {
    if (!supported || permission !== 'granted') return
    try {
      new Notification('AuditQuest Çalışma Hatırlatması', {
        body: status.message,
        icon: '/icon-192.png',
      })
      ui.toast('Test bildirimi gönderildi.')
    } catch {
      ui.toast('Bildirim bu ortamda gösterilemedi.')
    }
  }

  return (
    <section className="panel stack" aria-labelledby="reminder-title">
      <h2 id="reminder-title"><Bell size={20} />Seri ve Hatırlatma Bildirimleri</h2>
      <p>{status.message}</p>
      {permission === 'unsupported' && (
        <small>Bu tarayıcı yerel bildirimleri desteklemiyor; seri uyarıları uygulama içinde gösterilir.</small>
      )}
      {permission === 'denied' && (
        <small>Tarayıcı bildirimleri engellenmiş. Site ayarlarından izin verebilirsin.</small>
      )}
      {permission === 'default' && (
        <button className="ghost" onClick={enable}>Tarayıcı Bildirimlerine İzin Ver</button>
      )}
      {permission === 'granted' && (
        <div className="row wrap">
          <span className="tag">Bildirim izni açık</span>
          <button className="ghost" onClick={sendTest}>Test Bildirimi Gönder</button>
        </div>
      )}
    </section>
  )
}
