import { useMemo } from 'react'
import { ArrowRight, Target } from 'lucide-react'
import type { UI } from '@/lib/ui'
import { insights } from '@/lib/insights'

/** Weak-spot summary with actionable next steps. */
export function Insights({ ui, limit = 4 }: { ui: UI; limit?: number }) {
  const { s, words } = ui
  const data = useMemo(() => insights(s, words), [s, words])
  const studied = Object.keys(s.cards).length

  return (
    <section className="panel stack" aria-labelledby="insights-title">
      <h2 id="insights-title"><Target />Zayıf noktalar ve öneriler</h2>
      {studied === 0 && <p>Birkaç ders tamamladığında burada güçlendirmen gereken alanlar görünecek.</p>}
      {studied > 0 && data.recommendations.length === 0 && (
        <p>Şu an belirgin bir zayıf nokta yok. Yeni kelimelerle devam edebilirsin.</p>
      )}
      {data.recommendations.slice(0, limit).map(r => (
        <button
          key={r.id}
          className="listRow"
          onClick={() => r.action.kind === 'start' ? ui.start(r.action.origin) : ui.go(r.action.page)}
        >
          <b>{r.title}</b>
          <span>{r.detail}</span>
          <ArrowRight size={18} aria-hidden />
        </button>
      ))}
      {data.weak.length > 0 && (
        <>
          <h3>En zayıf kelimeler</h3>
          {data.weak.slice(0, 6).map(w => (
            <button key={w.id} className="listRow" onClick={() => ui.inspect(w)}>
              <b>{w.en}</b>
              <span>{w.tr}</span>
              <small>{s.cards[w.id].correct} doğru · {s.cards[w.id].wrong} yanlış</small>
            </button>
          ))}
        </>
      )}
    </section>
  )
}
