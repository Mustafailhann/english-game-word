import { useState } from 'react'
import { interviewQuestions } from '@/data/interviews'
import type { UI } from '@/lib/ui'
import { Speak } from './Atoms'
import { CoachButton } from './CoachPanel'

export function Interview({ ui, close }: { ui: UI; close: () => void }) {
  const [index, select] = useState(0)
  const [revealed, reveal] = useState(false)
  const question = interviewQuestions[index]
  const key = 'interview:' + question.id
  const criteriaCount = question.criteria.filter((_, i) => ui.s.bests[key + ':' + i]).length
  return (
    <div className="focus panel stack">
      <div className="between wrap">
        <h2>İngilizce Mülakat</h2>
        <button className="textLink" onClick={close}>Sınav Merkezine Dön</button>
      </div>
      <label>Mülakat sorusu
        <select value={index} onChange={e => { select(Number(e.target.value)); reveal(false) }}>
          {interviewQuestions.map((q, i) => <option key={q.id} value={i}>{q.title}</option>)}
        </select>
      </label>
      <div className="example row">
        <div lang="en">{question.question}</div>
        <Speak ui={ui} value={question.question} />
      </div>
      <p>{question.hint}</p>
      <label>İngilizce yanıtın
        <textarea rows={5} value={ui.s.notes[key] ?? ''} onChange={e => ui.update(state => {
          state.notes[key] = e.target.value
        })} />
      </label>
      <div className="row wrap">
        <button className="ghost" disabled={!ui.s.notes[key]} onClick={() => ui.speak(ui.s.notes[key])}>Yanıtımı Dinle</button>
        <button className="ghost" onClick={() => reveal(!revealed)}>{revealed ? 'Örnek Yanıtı Gizle' : 'Örnek Yanıtı Göster'}</button>
      </div>
      <CoachButton key={key} ui={ui} mode="interview" prompt={question.question} draft={ui.s.notes[key] ?? ''} context={question.example} />
      {revealed && <div className="example row">
        <div lang="en">{question.example}</div>
        <Speak ui={ui} value={question.example} />
      </div>}
      <h3>Kendi yanıtını değerlendir · {criteriaCount}/{question.criteria.length}</h3>
      {question.criteria.map((criterion, i) => {
        const criterionKey = key + ':' + i
        return <label className="row" key={criterion}>
          <input type="checkbox" checked={!!ui.s.bests[criterionKey]} onChange={e => {
            ui.update(state => { state.bests[criterionKey] = Number(e.target.checked) })
          }} />
          {criterion}
        </label>
      })}
      <small>Taslak ve işaretlerin bu cihazda saklanır.</small>
    </div>
  )
}
