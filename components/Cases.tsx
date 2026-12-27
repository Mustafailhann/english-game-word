import {useState} from 'react'
import {FileSearch,ShieldCheck} from 'lucide-react'
import {cases} from '@/data/cases'
import {finishCase,shuffle} from '@/lib/engine'
import type {UI} from '@/lib/ui'
import {Art,Bar,Toggle} from './Atoms'
import {CoachButton} from './CoachPanel'
import {Feedback} from './Learn'
import {SimulationList} from './Simulations'
export function Cases({ui}:{ui:UI}){
const {s,update}=ui,d=s.caseDraft,[id,open]=useState<number>(),[result,setResult]=useState<number>(),[tab,setTab]=useState<'cases'|'sim'>('cases')
if(id===undefined)return <div className="stack"><div className="row wrap"><Toggle active={tab==='cases'} onClick={()=>setTab('cases')}>Klasik Vakalar ({cases.length})</Toggle><Toggle active={tab==='sim'} onClick={()=>setTab('sim')}>Dallanan Toplantı Simülasyonu (4)</Toggle></div>{tab==='sim'?<SimulationList ui={ui}/>:<><p>Kurgusal bir bankada BT denetçisisin. Kanıtları incele, riski belirle ve uygulanabilir bir öneri seç.</p><div className="cardGrid">{cases.map((c,i)=><button key={c.title} className="panel stack gameCard" onClick={()=>{if(d&&d.id!==i&&!confirm('Devam eden vakanın yerine bu vaka başlatılsın mı?'))return;if(!d||d.id!==i)update(t=>{t.caseDraft={id:i,index:0,score:0}});open(i)}}><Art n={5} size={74}/><span className="tag">{c.level}</span><h2>{c.title}</h2><p>{c.brief}</p><small>{d?.id===i?'Devam et · '+d.index+'/4':Object.hasOwn(s.cases,i)?'Tekrar çöz · Rekor '+s.cases[i]+'/4':'Vakayı aç · 100 XP'}</small></button>)}</div></>}</div>
const c=cases[id]
if(result!==undefined)return <div className="panel focus stack"><h2><ShieldCheck className="mint"/>Vaka tamamlandı · {result}/4</h2><p>{c.questions[2][1]}</p><p>{c.questions[3][1]}</p>{id>=3&&<Report ui={ui} id={id}/>}<h3>Vakanın kelimeleri</h3>{c.vocab.map(en=>{const w=ui.words.find(w=>w.en===en);return w&&<button key={en} className="listRow" onClick={()=>ui.inspect(w)}><b>{en}</b><span>{w.tr}</span></button>})}<button className="primary" onClick={()=>ui.go('stats')}>Gelişimimi Gör</button><button className="ghost" onClick={()=>{open(undefined);setResult(undefined)}}>Vakalara Dön</button></div>
if(!d||!c.questions[d.index])return null
return <div className="split"><div className="panel stack"><span className="tag">Kurgusal dosya · {c.level}</span><h2>{c.en}</h2><p>{c.brief}</p><div className="example">{c.background}</div><h3><FileSearch size={19}/>Kanıtlar</h3>{c.evidence.map(e=><div key={e} className="evidence">{e}</div>)}</div>
<Question key={id+'-'+d.index} q={c.questions[d.index]} index={d.index} next={ok=>{const score=d.score+Number(ok);if(d.index===c.questions.length-1){update(t=>finishCase(t,id,score));setResult(score)}else update(t=>{t.caseDraft={id,index:d.index+1,score}})}}/></div>}
function Question({q,index,next}:{q:string[],index:number,next:(ok:boolean)=>void}){
const [opts]=useState(()=>shuffle(q.slice(1,5))),[value,pick]=useState('')
return <div className="panel stack"><small>{index+1}/4 · {['Risk değerlendirmesi','Kontrol değerlendirmesi','Bulgu','Öneri'][index]}</small><Bar value={index+1} max={4}/><h2>{q[0]}</h2>{value?<Feedback ok={value===q[1]} expected={q[1]} detail={q[5]} next={()=>next(value===q[1])}/>:<div className="options single">{opts.map(x=><button key={x} onClick={()=>pick(x)}>{x}</button>)}</div>}</div>}

function Report({ui,id}:{ui:UI,id:number}){
 const labels=['Riski açıkla','Kontrol eksikliğini belirt','Gerekli kanıtı iste','Bulguyu yaz','Önerini hazırla','Yöneticiye e-posta taslağı yaz']
 const [part,select]=useState(0),key='case-'+id+'-'+part
 return <div className="stack"><h3>İngilizce rapor atölyesi</h3><select aria-label="Rapor bölümü" value={part} onChange={e=>select(+e.target.value)}>{labels.map((s,i)=><option key={s} value={i}>{s}</option>)}</select>
 <textarea aria-label={labels[part]} rows={5} value={ui.s.notes[key]||''} placeholder={['There is a risk that…','The current process does not…','Could you provide…','We found that…','We recommend that…','Dear Manager,'][part]} onChange={e=>ui.update(t=>{t.notes[key]=e.target.value})}/>
 <small>Taslağın bu cihazda saklanır. E-posta gönderilmez.</small>
 <button className="ghost" disabled={!ui.s.notes[key]} onClick={()=>ui.speak(ui.s.notes[key])}>Taslağı Dinle</button>
 <CoachButton ui={ui} mode="report" prompt={labels[part]+' ('+cases[id].en+')'} draft={ui.s.notes[key]||''} context={cases[id].background}/></div>
}
