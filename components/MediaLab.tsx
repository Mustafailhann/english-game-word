import { useMemo, useState } from 'react'
import { Check, Clapperboard, Ear, Plus, Sparkles, Volume2 } from 'lucide-react'
import { connectedSpeech, everydayPhrases, type ConnectedSpeechItem, type EverydayPhrase } from '@/data/everyday'
import { clean, grant, shuffle } from '@/lib/engine'
import type { UI } from '@/lib/ui'
import { Bar, Speak, Toggle } from './Atoms'
import { Feedback } from './Learn'

export function MediaLab({ ui }: { ui: UI }) {
  const [mode, setMode] = useState<'speech' | 'phrases'>('speech')
  return (
    <div className="stack">
      <div className="row wrap">
        <Toggle active={mode === 'speech'} onClick={() => setMode('speech')}>
          <Ear size={15} /> Hızlı Konuşma & Kısaltmalar ({connectedSpeech.length})
        </Toggle>
        <Toggle active={mode === 'phrases'} onClick={() => setMode('phrases')}>
          <Clapperboard size={15} /> Dizi & YouTube Deyimleri ({everydayPhrases.length})
        </Toggle>
      </div>
      {mode === 'speech' ? <ConnectedSpeechView ui={ui} /> : <EverydayPhrasesView ui={ui} />}
    </div>
  )
}

function ConnectedSpeechView({ ui }: { ui: UI }) {
  const [idx, setIdx] = useState(0)
  const item = connectedSpeech[idx]
  const solved = connectedSpeech.filter(c => Boolean(ui.s.bests['media:cs:' + c.id])).length

  return (
    <div className="stack">
      <div className="between wrap">
        <span className="tag"><Sparkles size={14} /> Doğal Konuşma Kulağı</span>
        <small>{solved} / {connectedSpeech.length} kalıp tamamlandı</small>
      </div>
      <Bar value={solved} max={connectedSpeech.length} />
      <p>Dizi, film ve YouTube’da kelimeler kitaptaki gibi ayrı okunmaz. Önce cümleyi dinle, sonra duyduğun kısaltmanın standart karşılığını seç.</p>
      <ConnectedSpeechCard
        key={item.id}
        item={item}
        ui={ui}
        onNext={() => setIdx((idx + 1) % connectedSpeech.length)}
      />
    </div>
  )
}

function ConnectedSpeechCard({ item, ui, onNext }: { item: ConnectedSpeechItem; ui: UI; onNext: () => void }) {
  const options = useMemo(() => shuffle([item.written, ...item.distractors]), [item])
  const [showText, setShowText] = useState(true)
  const [picked, setPicked] = useState('')
  const [rate, setRate] = useState(1)
  const ok = picked === item.written

  function choose(option: string) {
    setPicked(option)
    if (option === item.written) {
      ui.update(t => {
        t.bests['media:cs:' + item.id] = 1
        grant(t, 'media:cs:' + item.id, 15, 2, 0)
      })
    }
  }

  return (
    <div className="stack">
      <div className="between wrap">
        <div className="row wrap">
          <button className="primary" onClick={() => ui.speak(item.movieLine, rate)}>
            <Volume2 size={17} /> Repliği Dinle ({rate}×)
          </button>
          <Toggle active={rate === 1.15} onClick={() => setRate(rate === 1.15 ? 1 : 1.15)}>
            Doğal Hız (1.15×)
          </Toggle>
        </div>
        <button className="textLink" onClick={() => setShowText(!showText)}>
          {showText ? 'Altyazıyı gizle (kulaktan çöz)' : 'Altyazıyı göster'}
        </button>
      </div>

      <div className="example stack">
        <div className="between wrap">
          <strong lang="en" style={{ fontSize: 21 }}>“{item.spoken}”</strong>
          <small>{item.tr}</small>
        </div>
        {showText ? (
          <>
            <div lang="en">{item.movieLine}</div>
            <p>{item.movieTr}</p>
          </>
        ) : (
          <small>Altyazı kapalı — önce kulakla dinleyip tahmin et.</small>
        )}
      </div>

      <h3>“{item.spoken}” ifadesi hangi standart yapının hızlı söylenişidir?</h3>
      {picked ? (
        <Feedback
          ok={ok}
          expected={`${item.spoken} = ${item.written}`}
          detail={item.tip}
          next={ok ? onNext : () => setPicked('')}
        />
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

function EverydayPhrasesView({ ui }: { ui: UI }) {
  const [idx, setIdx] = useState(0)
  const item = everydayPhrases[idx]
  const solved = everydayPhrases.filter(p => Boolean(ui.s.bests['media:pv:' + p.id])).length

  return (
    <div className="stack">
      <div className="between wrap">
        <span className="tag">Günlük & Medya Deyimleri</span>
        <small>{solved} / {everydayPhrases.length} ifade tamamlandı</small>
      </div>
      <Bar value={solved} max={everydayPhrases.length} />
      <PhraseCard
        key={item.id}
        item={item}
        ui={ui}
        onNext={() => setIdx((idx + 1) % everydayPhrases.length)}
      />
    </div>
  )
}

function PhraseCard({ item, ui, onNext }: { item: EverydayPhrase; ui: UI; onNext: () => void }) {
  const options = useMemo(() => {
    const distractors = shuffle(everydayPhrases.filter(p => p.id !== item.id)).slice(0, 3).map(p => p.phrase)
    return shuffle([item.phrase, ...distractors])
  }, [item])
  const [picked, setPicked] = useState('')
  const ok = picked === item.phrase
  const alreadyInLibrary = ui.words.some(w => clean(w.en) === clean(item.phrase))
  const done = Boolean(ui.s.bests['media:pv:' + item.id])

  function choose(option: string) {
    setPicked(option)
    if (option === item.phrase) {
      ui.update(t => {
        t.bests['media:pv:' + item.id] = 1
        grant(t, 'media:pv:' + item.id, 15, 2, 0)
      })
    }
  }

  function addToDeck() {
    if (alreadyInLibrary) {
      ui.toast('Bu ifade zaten kütüphanende var.')
      return
    }
    ui.update(t => {
      const id = 'user-' + crypto.randomUUID()
      t.words = [{
        id,
        en: item.phrase,
        tr: item.tr,
        cat: 'Günlük İngilizce',
        level: 'B1',
        ex: item.example,
        translation: item.exampleTr,
        source: 'Kişisel',
        verified: false,
        tags: ['Dizi & YouTube'],
      }, ...t.words]
      t.hard.push(id)
    })
    ui.toast(`“${item.phrase}” FSRS destene eklendi!`)
  }

  return (
    <div className="stack">
      <div className="between wrap">
        <small>{item.context}</small>
        {done && <small className="mint"><Check size={14} /> Tamamlandı</small>}
      </div>
      <div className="example stack">
        <div lang="en" style={{ fontSize: 19 }}>{item.cloze}</div>
        <p>{item.exampleTr}</p>
        <small>Aranan günlük ifade: <strong>{item.tr}</strong></small>
      </div>
      {picked ? (
        <div className="stack">
          <Feedback ok={ok} expected={item.phrase} detail={item.example} next={ok ? onNext : () => setPicked('')} />
          <div className="row wrap">
            <Speak ui={ui} value={item.example} />
            <button className="ghost" disabled={alreadyInLibrary} onClick={addToDeck}>
              <Plus size={15} /> {alreadyInLibrary ? 'Destende var' : 'FSRS Desteme Ekle'}
            </button>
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
