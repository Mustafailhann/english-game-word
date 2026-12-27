import { useMemo } from 'react'
import { ArrowRight, Compass } from 'lucide-react'
import { fourStrands, type StrandAction } from '@/lib/strands'
import type { UI } from '@/lib/ui'
import { Bar } from './Atoms'

export function FourStrandsPanel({ ui }: { ui: UI }) {
  const { s } = ui
  const report = useMemo(() => fourStrands(s), [s])

  function run(action: StrandAction) {
    if (action.kind === 'start') ui.start(action.origin)
    else ui.go(action.page)
  }

  return (
    <section className="panel stack" aria-labelledby="four-strands-title">
      <div className="between wrap">
        <h2 id="four-strands-title"><Compass className="mint" />4×%25 Öğrenme Dengesi</h2>
        <span className="tag">
          {report.total > 0 ? `Denge · %${report.balanceScore}` : 'Paul Nation modeli'}
        </span>
      </div>
      <p>{report.suggestion}</p>
      <div className="stack">
        {report.strands.map(st => (
          <button key={st.id} className="listRow" onClick={() => run(st.action)}>
            <div className="stack" style={{ flex: 1, gap: 6 }}>
              <div className="between wrap">
                <b>{st.title}</b>
                <small>%{st.percent} / hedef %25</small>
              </div>
              <Bar
                value={st.percent}
                max={50}
                color={st.percent >= 20 ? '#39d8aa' : st.percent >= 10 ? '#ffb751' : '#ff7b7b'}
              />
              <small>{st.subtitle}</small>
            </div>
            <ArrowRight size={18} aria-hidden />
          </button>
        ))}
      </div>
      {report.total > 0 && report.balanceScore < 80 && (
        <button className="primary" onClick={() => run(report.weakest.action)}>
          Eksik Kolu Güçlendir · {report.weakest.action.label}
        </button>
      )}
    </section>
  )
}
