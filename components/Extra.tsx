import {useState} from 'react'
import {Volume2} from 'lucide-react'
import {starter as seed} from '@/data/words'
import {grammar,reading} from '@/data/questions'
import {choices,shuffle,count} from '@/lib/engine'
import type {UI} from '@/lib/ui'
import {Bar} from './Atoms'
export {Exam} from './Exam'
export {Practice} from './Practice'
export {Academy} from './Academy'
const areas=['Kelime','Dil bilgisi','Okuma','Dinleme','Teknik kelime']
function adaptive(i:number,d:number){
const kind=i%5
if(kind===1)return grammar[Math.min(6,Math.floor(i/5)+d)]
if(kind===2)return reading[Math.min(6,Math.floor(i/5)+d)]
const start=kind===4?[250,300,420][d]:[0,80,160][d],w=seed[start+Math.floor(i/5)*6+kind]
const reverse=kind===3,expected=reverse?w.en:w.tr
return [w.en,expected,...choices(w,seed,reverse).filter(x=>x!==expected)]}
export function Placement({ui}:{ui:UI}){
const [i,inc]=useState(0),[scores,set]=useState([0,0,0,0,0]),[difficulty,adjust]=useState(0),[q,ask]=useState(()=>adaptive(0,0))
const area=i%5
if(i===20)return <div className="panel focus stack"><h2>Yaklaşık düzeyin · {ui.s.prefs.level}</h2><p>Bu sonuç bir çalışma önerisidir. Resmî CEFR belgesi sağlamaz.</p>{areas.map((name,k)=><div key={name}><div className="between">{name}<small>{scores[k]}/4</small></div><Bar value={scores[k]} max={4}/></div>)}<button className="primary" onClick={()=>ui.start()}>Derse Başla</button></div>
return <div className="focus panel stack"><div className="between"><h3>{areas[area]}</h3><small>{i+1}/20</small></div><Bar value={i} max={20}/>{area===3?<button className="ghost" onClick={()=>ui.speak(q[0])}><Volume2/>Kelimeyi Dinle</button>:<h2>{q[0]}</h2>}<Options key={i} q={q} choose={x=>{const ok=x===q[1],newScores=scores.map((v,k)=>v+Number(k===area&&ok)),next=Math.max(0,Math.min(2,difficulty+(ok?1:-1)));set(newScores);adjust(next);inc(i+1);if(i===19)ui.update(t=>{t.placement=Object.fromEntries(areas.map((name,j)=>[name,newScores[j]]));t.prefs.level=count(newScores)<8?'A1':count(newScores)<14?'A2':count(newScores)<18?'B1':'B2'});else ask(adaptive(i+1,next))}}/></div>}
function Options({q,choose}:{q:string[],choose:(x:string)=>void}){const [opts]=useState(()=>shuffle(q.slice(1,5)));return <div className="options">{opts.map(x=><button key={x} onClick={()=>choose(x)}>{x}</button>)}</div>}
