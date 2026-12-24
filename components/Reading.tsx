import {useState} from 'react'
import {categories} from '@/data/words'
import {readings} from '@/data/readings'
import type {UI} from '@/lib/ui'
import {shuffle,clean} from '@/lib/engine'
import {Bar,Speak} from './Atoms'
import {Feedback} from './Learn'
export function Reading({ui}:{ui:UI}){
const [index,change]=useState(0)
return <div className="stack"><label>Okuma parçası<select value={index} onChange={e=>change(+e.target.value)}>{readings.map((r,i)=><option key={r.title} value={i}>{r.level} · {('cat' in r&&r.cat)||categories[i]} · {r.title}</option>)}</select></label><Passage ui={ui} key={index} index={index}/></div>}
function Passage({ui,index}:{ui:UI,index:number}){
const r=readings[index],[step,next]=useState(0),[score,set]=useState(0),[value,pick]=useState(''),q=r.questions[step],key='reading-'+index
const [options]=useState(()=>r.questions.map(q=>shuffle(q.slice(1))))
const tokens=r.text.split(' ')
const [terms]=useState(()=>r.terms.map(en=>ui.words.find(w=>w.en===en)).filter(w=>w!==undefined))
return <div className="stack"><h2>{r.title}<Speak ui={ui} value={r.text}/></h2><div className="passage">{tokens.map((x,i)=>{const w=ui.words.find(w=>clean(w.en)===clean(x));return <span key={i}>{w?<button onClick={()=>ui.inspect(w)}>{x}</button>:x} </span>})}</div>
<Bar value={step} max={6}/>{q?<><small>{step<5?'Anlama sorusu '+(step+1)+'/5':'Ana fikir sorusu'}</small><h3>{q[0]}</h3>{value?<Feedback ok={value===q[1]} expected={q[1]} next={()=>{pick('');next(step+1)}}/>:<div className="options single">{options[step].map(x=><button key={x} onClick={()=>{const n=score+Number(x===q[1]);set(n);pick(x);if(step===5)ui.update(t=>{t.bests[key]=Math.max(t.bests[key]??0,n)})}}>{x}</button>)}</div>}</>:<><h2>{score}/6 doğru · Rekor {ui.s.bests[key]}/6</h2><h3>Kelime özeti</h3>{terms.map(w=><button key={w.id} className="listRow" onClick={()=>ui.inspect(w)}><b>{w.en}</b><span>{w.tr}</span></button>)}<label>{r.prompt}<textarea rows={5} value={ui.s.notes[key]??''} onChange={e=>ui.update(t=>{t.notes[key]=e.target.value})}/></label><small>Cevabın otomatik kaydedilir.</small><button className="ghost" onClick={()=>{next(0);set(0)}}>Tekrar Çöz</button></>}</div>}
