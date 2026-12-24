import { useState } from 'react'
import { ArrowLeft, BookOpen, Check, GraduationCap } from 'lucide-react'
import { academies, type Lesson } from '@/data/academy'
import { categories } from '@/data/words'
import { shuffle } from '@/lib/engine'
import type { UI } from '@/lib/ui'
import { Bar, Speak } from './Atoms'
import { Feedback } from './Learn'

const lessonKey = (id: string) => 'academy:' + id

export function Academy({ ui }: { ui: UI }) {
  const [selected, select] = useState<Lesson>()
  if (selected) {
    return (
      <div className="focus stack">
        <button className="textLink" onClick={() => select(undefined)}>
          <ArrowLeft size={17} /> Akademilere Dön
        </button>
        <LessonView key={selected.id} lesson={selected} ui={ui} close={() => select(undefined)} />
      </div>
    )
  }

  return (
    <div className="stack">
      <p>Mesleki çalışmalara her seviyede başlayabilirsin.</p>
      <div className="cardGrid">
        {academies.map(({ id, category, title, lessons }) => {
          const done = lessons.filter(lesson => ui.s.bests[lessonKey(lesson.id)]).length
          return (
            <section className="panel stack" key={id}>
              <h2><GraduationCap className="mint" />{title}</h2>
              <small>{done}/{lessons.length} konu tamamlandı</small>
              <Bar value={done} max={lessons.length} />
              <div className="stack">
                {lessons.map(lesson => (
                  <button className="academyLesson" key={lesson.id} onClick={() => select(lesson)}>
                    {ui.s.bests[lessonKey(lesson.id)] ? <Check size={16} className="mint" /> : <BookOpen size={16} />}
                    {lesson.title}
                  </button>
                ))}
              </div>
              <button className="ghost" onClick={() => ui.start(category)}>Kelimeleri Çalış</button>
              {id === 'audit' && <button className="primary" onClick={() => ui.go('cases')}>Denetim Vakaları</button>}
            </section>
          )
        })}
      </div>
      <h2>Diğer mesleki kelimeler</h2>
      <div className="cardGrid">
        {categories.slice(1).filter(category => !academies.some(academy => academy.category === category)).map(category => {
          const words = ui.words.filter(word => word.cat === category)
          return (
            <section className="panel stack" key={category}>
              <h3>{category}</h3>
              <small>{words.filter(word => ui.s.cards[word.id]).length} / {words.length} kelime çalışıldı</small>
              <button className="ghost" onClick={() => ui.start(category)}>Kelimeleri Çalış</button>
            </section>
          )
        })}
      </div>
    </div>
  )
}

function LessonView({ lesson, ui, close }: { lesson: Lesson; ui: UI; close: () => void }) {
  const [options] = useState(() => shuffle([lesson.answer, ...lesson.distractors]))
  const [response, choose] = useState('')
  const correct = response === lesson.answer
  return (
    <section className="panel stack">
      <h2>{lesson.title}</h2>
      <p>{lesson.explanation}</p>
      <div className="example row" lang="en">{lesson.example}<Speak ui={ui} value={lesson.example} /></div>
      <div className="row wrap">
        {lesson.vocabulary.map(term => {
          const word = ui.words.find(word => word.en === term)
          return word && <button key={term} className="chip" onClick={() => ui.inspect(word)}>{term}</button>
        })}
      </div>
      <h3 lang="en">{lesson.question}</h3>
      {response
        ? <Feedback ok={correct} expected={lesson.answer} detail={lesson.feedback} next={correct ? close : () => choose('')} />
        : <div className="options single">
            {options.map(option => (
              <button key={option} onClick={() => {
                choose(option)
                if (option === lesson.answer) ui.update(state => { state.bests[lessonKey(lesson.id)] = 1 })
              }}>{option}</button>
            ))}
          </div>}
    </section>
  )
}
