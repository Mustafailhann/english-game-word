import { useMemo, useState } from 'react'
import { BriefcaseBusiness, Check, Layers, Sparkles } from 'lucide-react'
import { lexicalChunks, toneChallenges, type LexicalChunk, type ToneChallenge } from '@/data/register'
import { grant, shuffle } from '@/lib/engine'
import type { UI } from '@/lib/ui'
import { Bar, Speak, Toggle } from './Atoms'
import { Feedback } from './Learn'

export function ToneStudio({ ui }: { ui: UI }) {
  const [mode, setMode] = useState<'tone' | 'chunks'>('tone')
  return (
    <div className="stack">
      <div className="row wrap">
        <Toggle active={mode === 'tone'} onClick={() => setMode('tone')}>
          <BriefcaseBusiness size={15} /> Diplomatik Ton Dönüştürücü
        </Toggle>
        <Toggle active={mode === 'chunks'} onClick={() => setMode('chunks')}>
          <Layers size={15} /> Kalıp Öbekleri ({lexicalChunks.length})
        </Toggle>
      </div>
      {mode === 'tone' ? <RegisterView ui={ui} /> : <ChunksView ui={ui} />}
    </div>
  )
}

function RegisterView({ ui }: { ui: UI }) {
  const [idx, setIdx] = useState(0)
  const item = toneChallenges[idx]
  const solvedCount = toneChallenges.filter(c => Boolean(ui.s.bests['tone:' + c.id])).length

  return (
    <div className="stack">
      <div className="between wrap">
        <span className="tag"><Sparkles size={14} /> Kurumsal Denetim Tonu</span>
        <small>{solvedCount} / {toneChallenges.length} senaryo tamamlandı</small>
      </div>
      <Bar value={solvedCount} max={toneChallenges.length} />
      <label>
        Senaryo seç
        <select value={idx} onChange={e => setIdx(Number(e.target.value))}>
          {toneChallenges.map((c, i) => (
            <option key={c.id} value={i}>
              {ui.s.bests['tone:' + c.id] ? '✓ ' : ''}{c.situation}
            </option>
          ))}
        </select>
      </label>
      <RegisterCard
        key={item.id}
        item={item}
        ui={ui}
        onNext={() => setIdx((idx + 1) % toneChallenges.length)}
      />
    </div>
  )
}

function RegisterCard({ item, ui, onNext }: { item: ToneChallenge; ui: UI; onNext: () => void }) {
  const [options] = useState(() => shuffle([...item.choices]))
  const [picked, setPicked] = useState('')
  const best = item.choices[0]
  const ok = picked === best

  function choose(option: string) {
    setPicked(option)
    if (option === best) {
      ui.update(t => {
        t.bests['tone:' + item.id] = 1
        grant(t, 'tone:' + item.id, 25, 3, 0)
      })
    }
  }

  return (
    <div className="stack">
      <div className="example stack">
        <small>Sert / ham ifade (kaçınılması gereken ton)</small>
        <div lang="en">“{item.blunt}”</div>
        <p><strong>Hedef:</strong> {item.targetTone}</p>
      </div>
      <h3>En uygun kurumsal denetim ifadesini seç</h3>
      {picked ? (
        <div className="stack">
          <Feedback ok={ok} expected={best} detail={item.explanation} next={ok ? onNext : () => setPicked('')} />
          <div className="example stack">
            <div className="between wrap">
              <strong>Öne çıkan kalıplar</strong>
              <Speak ui={ui} value={best} />
            </div>
            {item.keyChunks.map(k => (
              <div key={k.en} className="between wrap">
                <b lang="en">{k.en}</b>
                <small>{k.tr}</small>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="options single">
          {options.map(opt => (
            <button key={opt} lang="en" onClick={() => choose(opt)}>{opt}</button>
          ))}
        </div>
      )}
    </div>
  )
}

function ChunksView({ ui }: { ui: UI }) {
  const [idx, setIdx] = useState(0)
  const item = lexicalChunks[idx]
  const mastered = lexicalChunks.filter(c => Boolean(ui.s.bests['chunk:' + c.id])).length

  return (
    <div className="stack">
      <div className="between wrap">
        <span className="tag">Lexical Approach · Kalıp Çalışması</span>
        <small>{mastered} / {lexicalChunks.length} kalıp tamamlandı</small>
      </div>
      <Bar value={mastered} max={lexicalChunks.length} />
      <ChunkCard
        key={item.id}
        item={item}
        ui={ui}
        onNext={() => setIdx((idx + 1) % lexicalChunks.length)}
      />
    </div>
  )
}

function ChunkCard({ item, ui, onNext }: { item: LexicalChunk; ui: UI; onNext: () => void }) {
  const options = useMemo(() => {
    const distractors = shuffle(lexicalChunks.filter(c => c.id !== item.id)).slice(0, 3).map(c => c.chunk)
    return shuffle([item.chunk, ...distractors])
  }, [item])
  const [picked, setPicked] = useState('')
  const ok = picked === item.chunk
  const alreadyDone = Boolean(ui.s.bests['chunk:' + item.id])

  function choose(option: string) {
    setPicked(option)
    if (option === item.chunk) {
      ui.update(t => {
        t.bests['chunk:' + item.id] = 1
        grant(t, 'chunk:' + item.id, 15, 2, 0)
      })
    }
  }

  return (
    <div className="stack">
      <div className="between wrap">
        <small>{item.category}</small>
        {alreadyDone && <small className="mint"><Check size={14} /> Tamamlandı</small>}
      </div>
      <div className="example stack">
        <div lang="en" style={{ fontSize: 19 }}>{item.cloze}</div>
        <p>{item.exampleTr}</p>
        <small>Aranan kalıp anlamı: <strong>{item.tr}</strong></small>
      </div>
      {picked ? (
        <div className="stack">
          <Feedback ok={ok} expected={item.chunk} detail={item.example} next={ok ? onNext : () => setPicked('')} />
          <div className="row">
            <Speak ui={ui} value={item.example} />
            <small>Tam cümleyi dinle ve yüksek sesle tekrar et.</small>
          </div>
        </div>
      ) : (
        <div className="options">
          {options.map((opt, i) => (
            <button key={opt} lang="en" onClick={() => choose(opt)}>
              <span>{i + 1}</span>{opt}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
