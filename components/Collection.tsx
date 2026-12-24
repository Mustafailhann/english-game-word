import { Award, LockKeyhole, BookOpen, CalendarCheck, FileCheck2, GraduationCap, Network } from 'lucide-react'
import { claimPin, claimWeekly, equipPin, equippedPin, pins, weeklyReward, weeklyTask } from '@/lib/collection'
import type { State } from '@/lib/engine'
import type { UI } from '@/lib/ui'
import { Bar } from './Atoms'

const icons = {
  'pin:words': BookOpen, 'pin:network': Network, 'pin:academy': GraduationCap,
  'pin:audit': FileCheck2, 'pin:weekly': CalendarCheck,
}

export function PinIcon({ id, color, label }: { id: string; color: string; label?: string }) {
  const Icon = icons[id as keyof typeof icons] ?? Award
  return (
    <span aria-hidden={label ? undefined : true} aria-label={label} role={label ? 'img' : undefined}
      className="pinMark" data-color={color} title={label}>
      <Icon size={21} />
    </span>
  )
}

export function EquippedPin({ state }: { state: State }) {
  const pin = equippedPin(state)
  return pin && <PinIcon id={pin.id} color={pin.color} label={pin.label} />
}

export function Collection({ ui }: { ui: UI }) {
  const { s, words, update } = ui
  const ownedCount = pins.filter(pin => s.inventory.includes(pin.id)).length

  return (
    <section className="stack" aria-labelledby="collection-title">
      <div className="between wrap">
        <h2 id="collection-title"><Award className="mint" /> Rozet Koleksiyonu</h2>
        <small>{ownedCount}/{pins.length} rozet</small>
      </div>
      <div className="cardGrid">
        {pins.map(pin => {
          const owned = s.inventory.includes(pin.id)
          const value = pin.progress(s, words)
          const equipped = owned && s.equippedPin === pin.id
          return (
            <article className="panel stack collectionItem" key={pin.id} aria-label={pin.label}>
              <div className="row"><PinIcon id={pin.id} color={pin.color} /><h3>{pin.label}</h3></div>
              <p>{pin.condition}</p>
              <Bar value={value} max={pin.goal} />
              <small>{Math.min(value, pin.goal)}/{pin.goal}{owned ? ' · Koleksiyonda' : ''}</small>
              {pin.id === 'pin:weekly' && !owned
                ? <button className="ghost" onClick={() => ui.go('quests')}>Haftalık Etkinliğe Git</button>
                : <button className={owned ? 'ghost' : 'primary'} disabled={!owned && value < pin.goal}
                    onClick={() => {
                      update(t => {
                        if (owned) equipPin(t, equipped ? undefined : pin.id)
                        else claimPin(t, pin.id, words)
                      })
                    }}>
                    {equipped ? 'Rozeti Çıkar' : owned ? 'Rozeti Tak' : value < pin.goal ? <><LockKeyhole size={15} /> Henüz Açılmadı</> : 'Rozeti Al'}
                  </button>}
            </article>
          )
        })}
      </div>
    </section>
  )
}

const weekDate = (value: string) => new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric', month: 'short', timeZone: 'Europe/Istanbul',
}).format(new Date(value))

export function WeeklyEvent({ ui }: { ui: UI }) {
  const task = weeklyTask(ui.s)
  const complete = task.amount >= task.goal
  return (
    <section className="panel stack weeklyEvent" aria-label="Haftalık Etkinlik">
      <div className="between wrap">
        <h2><CalendarCheck className="mint" /> Haftalık Etkinlik</h2>
        <span className="tag">{weekDate(task.start)} – {weekDate(task.end)}</span>
      </div>
      <div className="stack">
        <h3>{task.title}</h3>
        <p>{task.description}</p>
        <Bar value={task.amount} max={task.goal} />
        <small>{Math.min(task.goal, task.amount)}/{task.goal} · {weeklyReward.xp} XP · {weeklyReward.coins} altın · {weeklyReward.gems} elmas</small>
      </div>
      {task.claimed
        ? <button className="ghost" onClick={() => ui.go('awards')}>Ödül Alındı · Koleksiyona Git</button>
        : complete
          ? <button className="primary" onClick={() => ui.update(t => { claimWeekly(t) })}>Haftalık Ödülü Al</button>
          : <button className="ghost" onClick={() => {
              if (task.target === 'learn') ui.start('Yeni')
              else ui.go(task.target)
            }}>Etkinliğe Devam Et</button>}
    </section>
  )
}
