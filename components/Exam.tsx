import { useEffect, useState } from 'react'
import { ClipboardList, Clock3, NotebookPen } from 'lucide-react'
import { difficulties, examQuestions, examErrorsToIds, filterExam } from '@/data/exams'
import { chapters, grant, shuffle } from '@/lib/engine'
import type { UI } from '@/lib/ui'
import { Bar } from './Atoms'
import { Feedback } from './Learn'
import { Interview } from './Interview'

type Mode = 'Öğrenme' | 'Deneme' | 'Hız' | 'Bölüm'
type Question = typeof examQuestions[number]
type Attempt = { mode: Mode; questions: Question[]; minutes: number; chapterIndex?: number }

const categories = Array.from(new Set(examQuestions.map(q => q.category))).sort((a, b) => a.localeCompare(b, 'tr'))
const chapterTopics = [
  ['İngilizce kelime', 'İş İngilizcesi', 'Teknik İngilizce'],
  ['İş İngilizcesi', 'Teknik İngilizce', 'İngilizce kelime'],
  ['Veritabanı', 'İşletim sistemi', 'SQL', 'Yazılım'],
  ['Network', 'Bulut', 'Teknik İngilizce'],
  ['Bilgi güvenliği', 'Network', 'İşletim sistemi'],
  ['Bankacılık', 'SQL', 'Risk'],
  ['IT Audit', 'Risk', 'Bankacılık'],
  ['Risk', 'IT Audit', 'Bilgi güvenliği'],
  ['IT Audit', 'Risk', 'İş İngilizcesi'],
]

export function Exam({ ui }: { ui: UI }) {
  const [category, setCategory] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [attempt, setAttempt] = useState<Attempt>()
  const [interview, openInterview] = useState(false)
  const available = filterExam(category, difficulty)
  const errorIds = examErrorsToIds(ui.s.examErrors ?? [])
  const completedChapters = chapters.slice(0, Math.floor(ui.s.lessons / 10))
  const [selectedChapter, selectChapter] = useState<number>()
  const chapterIndex = selectedChapter ?? Math.max(0, completedChapters.length - 1)
  const chapterReward = 'chapter-exam:' + chapterIndex

  function begin(mode: Mode, questions: Question[], chapterIndex?: number) {
    const limit = mode === 'Hız' ? 8 : 12
    setAttempt({
      mode, questions: shuffle(questions).slice(0, limit),
      minutes: mode === 'Hız' ? 1 : mode === 'Öğrenme' ? 0 : 10,
      chapterIndex,
    })
  }

  if (interview) return <Interview ui={ui} close={() => openInterview(false)} />
  if (attempt) return <AttemptView attempt={attempt} ui={ui} close={() => setAttempt(undefined)} />

  return (
    <div className="split">
      <section className="panel stack">
        <h2><ClipboardList className="mint" /> BT müfettiş yardımcılığı pratiği</h2>
        <p>{examQuestions.length} özgün soru. Deneme 10 dakika, hız turu 60 saniye.</p>
        <div className="fields">
          <label>Kategori<select aria-label="Kategori" value={category} onChange={e => setCategory(e.target.value)}>
            <option value="">Tüm kategoriler</option>
            {categories.map(value => <option key={value}>{value}</option>)}
          </select></label>
          <label>Zorluk<select aria-label="Zorluk" value={difficulty} onChange={e => setDifficulty(e.target.value)}>
            <option value="">Tüm seviyeler</option>
            {difficulties.map(value => <option key={value}>{value}</option>)}
          </select></label>
        </div>
        <small>{available.length} uygun soru. Her turda en fazla 12 soru.</small>
        <div className="row wrap">
          {(['Öğrenme', 'Deneme', 'Hız'] as const).map(mode => (
            <button className="ghost" key={mode} disabled={!available.length} onClick={() => begin(mode, available)}>
              {mode}
            </button>
          ))}
        </div>
      </section>
      <div className="stack">
        <section className="panel stack">
          <h2>İngilizce Mülakat</h2>
          <p>Beş mesleki soruyla yanıtını hazırla ve örnek bir yanıtla karşılaştır.</p>
          <button className="ghost" onClick={() => openInterview(true)}>Mülakata Başla</button>
        </section>
        <section className="panel stack">
          <h2><NotebookPen className="mint" /> Hata Defteri</h2>
          <p>Yanlış cevapların burada görünür. Bir soruyu doğru yanıtlayınca bu listeden kaldırılır.</p>
          <button className="ghost" disabled={!errorIds.length}
            onClick={() => begin('Öğrenme', examQuestions.filter(q => errorIds.includes(q.id)))}>
            Hata Defterim · {errorIds.length}
          </button>
        </section>
        <section className="panel stack">
          <h2>Bölüm Sonu Sınavı</h2>
          {completedChapters.length > 0
            ? <label>Tamamlanan bölüm<select value={chapterIndex} onChange={e => selectChapter(Number(e.target.value))}>
                {completedChapters.map((title, i) => <option key={title} value={i}>{title}</option>)}
              </select></label>
            : <p>İlk 10 kariyer dersini tamamla.</p>}
          <small>Geçme sınırı %75</small>
          <button className="ghost" disabled={ui.s.lessons < 10}
            onClick={() => begin('Bölüm', examQuestions.filter(q => chapterTopics[chapterIndex].includes(q.category)), chapterIndex)}>
            {Object.hasOwn(ui.s.paid, chapterReward) ? 'Tekrar Çöz' : '250 XP İçin Başla'}
          </button>
        </section>
      </div>
    </div>
  )
}

function AttemptView({ attempt, ui, close }: { attempt: Attempt; ui: UI; close: () => void }) {
  const { questions, mode, minutes, chapterIndex } = attempt
  const [started] = useState(Date.now)
  const [now, setNow] = useState(started)
  const [index, next] = useState(0)
  const [responses, setResponses] = useState<Record<string, string>>({})
  const [options] = useState(() => questions.map(question => shuffle(question.choices)))
  const elapsed = Math.max(0, Math.floor((now - started) / 1000))
  const secondsLeft = minutes * 60 - elapsed
  const done = index >= questions.length || minutes > 0 && secondsLeft <= 0
  const correct = questions.filter(q => responses[q.id] === q.choices[0]).length
  const passed = chapterIndex !== undefined && index >= questions.length && correct / questions.length >= .75

  useEffect(() => {
    if (done) return
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [done])

  function answer(choice: string) {
    const submitted = Date.now()
    if (minutes && submitted - started >= minutes * 60000) {
      setNow(submitted)
      return
    }
    const question = questions[index]
    const response = { ...responses, [question.id]: choice }
    setResponses(response)
    setNow(submitted)
    ui.update(state => {
      const errors = new Set(examErrorsToIds(state.examErrors ?? []))
      if (choice === question.choices[0]) errors.delete(question.id)
      else errors.add(question.id)
      state.examErrors = Array.from(errors)
      if (chapterIndex === undefined || index !== questions.length - 1) return
      const score = questions.filter(q => response[q.id] === q.choices[0]).length
      if (score / questions.length >= .75) grant(state, 'chapter-exam:' + chapterIndex, 250)
    })
    if (mode !== 'Öğrenme') next(index + 1)
  }

  if (done) {
    return (
      <section className="focus panel stack">
        <h2>{correct}/{questions.length} doğru · {minutes ? Math.min(elapsed, minutes * 60) : elapsed} sn</h2>
        {chapterIndex !== undefined && <p>{passed ? 'Bölüm sınavını geçtin.' : index < questions.length ? 'Süre doldu. Bölüm sınavını tekrar çözebilirsin.' : 'Bölüm sınavında geçme sınırı %75.'}</p>}
        {questions.map(q => (
          <div className="example stack" key={q.id}>
            <b>{q.prompt}</b>
            <p>Yanıtın · {responses[q.id] || 'Boş'}</p>
            <strong>{q.choices[0]}</strong>
            <p>{q.explanation}</p>
          </div>
        ))}
        <button className="primary" onClick={close}>Sınav Merkezine Dön</button>
      </section>
    )
  }

  const question = questions[index]
  const response = responses[question.id]
  return (
    <section className="focus panel stack">
      <div className="between wrap">
        <b>{question.category} · {index + 1}/{questions.length}</b>
        <small className="row"><Clock3 size={16} />{minutes ? secondsLeft : elapsed} sn</small>
      </div>
      <Bar value={index} max={questions.length} />
      <small>{question.difficulty} · {question.format}</small>
      {question.passage && <div className="example" lang="en">{question.passage}</div>}
      <h2 lang="en">{question.prompt}</h2>
      {response
        ? <Feedback ok={response === question.choices[0]} expected={question.choices[0]}
            detail={question.explanation} next={() => { setNow(Date.now()); next(index + 1) }} />
        : <div className="options single">{options[index].map(value => (
            <button key={value} lang="en" onClick={() => answer(value)}>{value}</button>
          ))}</div>}
    </section>
  )
}
