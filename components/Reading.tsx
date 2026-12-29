import {useMemo,useState} from 'react'
import {Sparkles} from 'lucide-react'
import {categories} from '@/data/words'
import {readings} from '@/data/readings'
import type {UI} from '@/lib/ui'
import {shuffle,clean} from '@/lib/engine'
import {isFamiliarWord,readingPlan,type ReadingInsight} from '@/lib/strands'
import {Bar,Speak} from './Atoms'
import {Feedback} from './Learn'

export function Reading({ui}:{ui:UI}){
  const [index,change]=useState(0)
  const plan=useMemo(()=>readingPlan(ui.s,ui.words),[ui.s,ui.words])
  const current=plan.items[index]
  const recommended=plan.items[plan.recommendedIndex]
  return (
    <div className="stack">
      <label>
        Okuma parçası
        <select value={index} onChange={e=>change(+e.target.value)}>
          {readings.map((r,i)=>{
            const info=plan.items[i]
            return (
              <option key={r.title} value={i}>
                {r.level} · {('cat' in r&&r.cat)||categories[i]} · {r.title} (%{info.coverage} · {info.zoneLabel})
              </option>
            )
          })}
        </select>
      </label>
      <section className="example stack" aria-label="Anlaşılırlık analizi">
        <div className="between wrap">
          <strong><Sparkles size={16} className="mint"/> {current.zoneLabel} · %{current.coverage} anlaşılırlık</strong>
          <small>
            {current.unfamiliarWords.length} yeni terim
            {current.unknownOutsideCount > 0 ? ` · +${current.unknownOutsideCount} sözlük dışı` : ''}
          </small>
        </div>
        <Bar value={current.coverage} max={100} color={current.zone==='ideal'?'#39d8aa':current.zone==='fluency'?'#51caff':'#ffb751'}/>
        <div className="row wrap">
          {plan.recommendedIndex!==index&&(
            <button className="textLink" onClick={()=>change(plan.recommendedIndex)}>
              Seviyene en uygun metin: {recommended.title} (%{recommended.coverage})
            </button>
          )}
          {current.unfamiliarWords.length>0&&(
            <button
              className="ghost"
              onClick={()=>{
                const ids=current.unfamiliarWords.map(w=>w.id)
                let added=0
                ui.update(t=>{
                  for(const id of ids){
                    if(!t.hard.includes(id)){t.hard.push(id);added++}
                  }
                })
                ui.toast(added?`${added} yeni terim öncelikli çalışma listene eklendi.`:'Bu metindeki yeni terimler zaten çalışma listende.')
              }}
            >
              Yeni terimleri çalışma listeme ekle ({current.unfamiliarWords.length})
            </button>
          )}
        </div>
      </section>
      <Passage ui={ui} key={index} index={index} info={current}/>
    </div>
  )
}

function Passage({ui,index,info}:{ui:UI,index:number,info:ReadingInsight}){
  const r=readings[index],[step,next]=useState(0),[score,set]=useState(0),[value,pick]=useState(''),q=r.questions[step],key='reading-'+index
  const [options]=useState(()=>r.questions.map(q=>shuffle(q.slice(1))))
  const tokens=r.text.split(' ')
  const [terms]=useState(()=>r.terms.map(en=>ui.words.find(w=>w.en===en)).filter(w=>w!==undefined))
  return (
    <div className="stack">
      <h2>{r.title}<Speak ui={ui} value={r.text}/></h2>
      {info.unfamiliarWords.length>0&&<small>Turuncu kesikli kelimeler henüz pekişmemiş +1 terimlerdir; tıklayıp anlamını görebilirsin.</small>}
      <div className="passage">
        {tokens.map((x,i)=>{
          const w=ui.words.find(w=>clean(w.en)===clean(x))
          const unfamiliar=w?!isFamiliarWord(ui.s,w):false
          return <span key={i}>{w?<button className={unfamiliar?'unfamiliar':undefined} onClick={()=>ui.inspect(w)}>{x}</button>:x} </span>
        })}
      </div>
      <Bar value={step} max={6}/>
      {q?(
        <>
          <small>{step<5?'Anlama sorusu '+(step+1)+'/5':'Ana fikir sorusu'}</small>
          <h3>{q[0]}</h3>
          {value?(
            <Feedback ok={value===q[1]} expected={q[1]} next={()=>{pick('');next(step+1)}}/>
          ):(
            <div className="options single">
              {options[step].map(x=>(
                <button key={x} onClick={()=>{
                  const n=score+Number(x===q[1])
                  set(n);pick(x)
                  if(step===5)ui.update(t=>{t.bests[key]=Math.max(t.bests[key]??0,n)})
                }}>{x}</button>
              ))}
            </div>
          )}
        </>
      ):(
        <>
          <h2>{score}/6 doğru · Rekor {ui.s.bests[key]}/6</h2>
          <h3>Kelime özeti</h3>
          {terms.map(w=><button key={w.id} className="listRow" onClick={()=>ui.inspect(w)}><b>{w.en}</b><span>{w.tr}</span></button>)}
          <label>{r.prompt}<textarea rows={5} value={ui.s.notes[key]??''} onChange={e=>ui.update(t=>{t.notes[key]=e.target.value})}/></label>
          <small>Cevabın otomatik kaydedilir.</small>
          <button className="ghost" onClick={()=>{next(0);set(0)}}>Tekrar Çöz</button>
        </>
      )}
    </div>
  )
}
