import { useState } from 'react'
import { ArrowLeft, MessageSquare, RotateCcw, ShieldCheck } from 'lucide-react'
import { auditSimulations, type AuditSimulation, type SimChoice, type SimScore } from '@/data/simulations'
import { grant, ratio } from '@/lib/engine'
import type { UI } from '@/lib/ui'
import { Bar, Speak } from './Atoms'

type HistoryEntry = {
  speaker: string
  role: string
  text: string
  isUser?: boolean
  note?: string
}

export function SimulationList({ ui }: { ui: UI }) {
  const [active, setActive] = useState<AuditSimulation>()

  if (active) {
    return <SimulationRunner key={active.id} sim={active} ui={ui} back={() => setActive(undefined)} />
  }

  return (
    <div className="stack">
      <p>Gerçek banka BT denetimi toplantı ve e-posta zincirlerinde karşı tarafın itirazına yanıt ver. Seçtiğin ton ve kanıt yaklaşımı karşı tarafın cevabını değiştirir.</p>
      <div className="cardGrid">
        {auditSimulations.map(sim => {
          const best = ui.s.bests['sim:' + sim.id]
          return (
            <button key={sim.id} className="panel stack gameCard" onClick={() => setActive(sim)}>
              <div className="between wrap" style={{ width: '100%' }}>
                <span className="tag">{sim.level}</span>
                <small>{sim.channel}</small>
              </div>
              <MessageSquare className="mint" size={28} />
              <h2>{sim.title}</h2>
              <p>{sim.brief}</p>
              <small>{best !== undefined ? `En iyi skor · %${best}` : 'Simülasyonu başlat · 60 XP'}</small>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function SimulationRunner({ sim, ui, back }: { sim: AuditSimulation; ui: UI; back: () => void }) {
  const [nodeId, setNodeId] = useState(sim.start)
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    const first = sim.nodes[sim.start]
    return [{ speaker: first.speaker, role: first.role, text: first.message }]
  })
  const [scores, setScores] = useState<SimScore>({ technical: 0, clarity: 0, tone: 0 })
  const [turns, setTurns] = useState(0)

  const current = sim.nodes[nodeId]

  function choose(choice: SimChoice) {
    const nextNode = sim.nodes[choice.next]
    const nextScores: SimScore = {
      technical: scores.technical + choice.scores.technical,
      clarity: scores.clarity + choice.scores.clarity,
      tone: scores.tone + choice.scores.tone,
    }
    const nextTurns = turns + 1

    setScores(nextScores)
    setTurns(nextTurns)
    setNodeId(choice.next)
    setHistory(prev => [
      ...prev,
      { speaker: 'Sen (BT Denetçisi)', role: 'Yanıtın', text: choice.text, isUser: true, note: choice.note },
      { speaker: nextNode.speaker, role: nextNode.role, text: nextNode.message },
    ])

    if (nextNode.outcome) {
      const maxTotal = nextTurns * 6
      const total = nextScores.technical + nextScores.clarity + nextScores.tone
      const percent = ratio(total, maxTotal)
      ui.update(t => {
        t.bests['sim:' + sim.id] = Math.max(t.bests['sim:' + sim.id] ?? 0, percent)
        grant(t, 'sim:' + sim.id, 60, 10, 0)
      })
    }
  }

  function restart() {
    const first = sim.nodes[sim.start]
    setNodeId(sim.start)
    setHistory([{ speaker: first.speaker, role: first.role, text: first.message }])
    setScores({ technical: 0, clarity: 0, tone: 0 })
    setTurns(0)
  }

  const maxPerAxis = Math.max(1, turns * 2)
  const techPct = ratio(scores.technical, maxPerAxis)
  const clarityPct = ratio(scores.clarity, maxPerAxis)
  const tonePct = ratio(scores.tone, maxPerAxis)
  const overallPct = Math.round((techPct + clarityPct + tonePct) / 3)

  return (
    <div className="focus stack">
      <div className="between wrap">
        <button className="textLink" onClick={back}><ArrowLeft size={17} /> Simülasyonlara Dön</button>
        <span className="tag">{sim.channel} · {sim.level}</span>
      </div>
      <div className="panel stack">
        <h2>{sim.title}</h2>
        <p>{sim.brief}</p>
        <div className="stack">
          {history.map((entry, i) => (
            <div
              key={i}
              className="example stack"
              style={entry.isUser ? { borderColor: 'var(--mint)' } : undefined}
            >
              <div className="between wrap">
                <strong>{entry.speaker} · <small>{entry.role}</small></strong>
                {!entry.isUser && !entry.speaker.includes('Simülasyon') && <Speak ui={ui} value={entry.text} />}
              </div>
              <div lang={entry.speaker.includes('Simülasyon') ? 'tr' : 'en'}>{entry.text}</div>
              {entry.note && <small className="mint">Koç notu: {entry.note}</small>}
            </div>
          ))}
        </div>

        {current.choices && (
          <div className="stack">
            <h3>Nasıl yanıt verirsin?</h3>
            <div className="options single">
              {current.choices.map(c => (
                <button key={c.id} lang="en" onClick={() => choose(c)}>{c.text}</button>
              ))}
            </div>
          </div>
        )}

        {current.outcome && (
          <section className="panel stack" aria-label="Simülasyon karnesi">
            <div className="between wrap">
              <h3><ShieldCheck className="mint" /> {current.outcome.title}</h3>
              <span className="tag">Genel · %{overallPct}</span>
            </div>
            <p>{current.outcome.summary}</p>
            <div>
              <div className="between"><b>Teknik Doğruluk</b><small>%{techPct}</small></div>
              <Bar value={techPct} max={100} />
            </div>
            <div>
              <div className="between"><b>İngilizce Netliği</b><small>%{clarityPct}</small></div>
              <Bar value={clarityPct} max={100} />
            </div>
            <div>
              <div className="between"><b>Kurumsal Nezaket</b><small>%{tonePct}</small></div>
              <Bar value={tonePct} max={100} />
            </div>
            <div className="row wrap">
              <button className="primary" onClick={restart}><RotateCcw size={16} /> Farklı Yol Dene</button>
              <button className="ghost" onClick={back}>Diğer Simülasyonlar</button>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
