import {useEffect,useRef,useState} from 'react'
import {Mic,Square,Volume2} from 'lucide-react'
import {answer,clean,studyPool} from '@/lib/engine'
import type {UI} from '@/lib/ui'
import {Toggle} from './Atoms'
import {Feedback} from './Learn'
import {Reading} from './Reading'
const tasks=['Dinleme','Konuşma','Okuma','Yazma']
const prompts=['Bugün yaptığın bir şeyi anlat.','Bir teknik destek e-postası yaz.','Bir pozisyona başvur.','Denetim kanıtı talep et.','Kısa bir bulgu yaz.','Yönetim için düzeltme önerisi hazırla.','Bir yönetici özeti yaz.']
export function Practice({ui}:{ui:UI}){
const [tab,select]=useState(0),[pos,next]=useState(0),[sub,show]=useState(false),[speed,rate]=useState(ui.s.prefs.speed),[value,write]=useState(''),[ok,mark]=useState<boolean>(),[start,reset]=useState(Date.now),[list]=useState(()=>{const seen=new Set();return studyPool(ui.s,ui.words).filter(w=>{if(!w.ex||seen.has(w.ex))return false;seen.add(w.ex);return true})})
const w=list[pos%list.length]
if(!w)return <p>Örnek cümlesi olan kelime bulunamadı.</p>
function advance(){next(pos+1);write('');show(false);mark(undefined);reset(Date.now())}
return <div className="stack focus"><div className="row wrap">{tasks.map((x,i)=><Toggle key={x} active={i===tab} onClick={()=>{select(i);write('');show(false);mark(undefined);reset(Date.now())}}>{x}</Toggle>)}</div><div className="panel stack">
{tab===2?<Reading ui={ui}/>:tab===3?<Writing ui={ui}/>:<><div className="between"><span className="tag">{w.cat}</span><select aria-label="Hız" value={speed} onChange={e=>rate(+e.target.value)}>{[.5,.75,1,1.25].map(x=><option key={x} value={x}>{x}×</option>)}</select></div>
{<button className="ghost" onClick={()=>ui.speak(w.ex,speed)}><Volume2/>Cümleyi Dinle</button>}
{tab===0?<><button className="textLink" onClick={()=>show(!sub)}>Altyazıyı {sub?'kapat':'aç'}</button>{sub&&<div className="example">{w.ex}</div>}{ok===undefined?<form className="stack" onSubmit={e=>{e.preventDefault();const right=clean(value)===clean(w.ex);mark(right);ui.update(t=>answer(t,w,2,right,sub,Date.now()-start))}}><input placeholder="Duyduğun cümleyi yaz" required value={value} onChange={e=>write(e.target.value)}/><button className="primary">Kontrol Et</button></form>:<Feedback ok={ok} expected={w.ex} detail={w.translation} next={advance}/>}</>:tab===1?<><h2>{w.ex}</h2><p>{w.translation}</p><Recorder key={w.id} ui={ui} grade={right=>{ui.update(t=>answer(t,w,5,right,false,Date.now()-start));advance()}}/></>:null}
<button className="textLink" onClick={advance}>Sonraki cümle</button></>}
</div></div>}
function Writing({ui}:{ui:UI}){const [k,set]=useState(0)
return <><label>Yazma görevi<select value={k} onChange={e=>set(+e.target.value)}>{prompts.map((p,i)=><option key={p} value={i}>{p}</option>)}</select></label><textarea rows={9} placeholder="İngilizce taslağını yaz…" value={ui.s.notes[k]??''} onChange={e=>ui.update(t=>{t.notes[k]=e.target.value})}/><small>Bu taslak cihazına otomatik kaydedilir.</small><button className="ghost" disabled={!ui.s.notes[k]} onClick={()=>ui.speak(ui.s.notes[k])}>Taslağı Dinle</button></>}
function Recorder({ui,grade}:{ui:UI,grade:(right:boolean)=>void}){
const ref=useRef<MediaRecorder|null>(null),[recording,record]=useState(false),[url,setURL]=useState(''),[allowed]=useState(()=>typeof MediaRecorder!=='undefined'&&!!navigator.mediaDevices?.getUserMedia)
const mounted=useRef(true)
useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;ref.current?.stream.getTracks().forEach(t=>t.stop())}},[])
useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url])
async function begin(){let stream:MediaStream|undefined;try{stream=await navigator.mediaDevices.getUserMedia({audio:true});if(!mounted.current){stream.getTracks().forEach(t=>t.stop());return}const recorder=new MediaRecorder(stream);ref.current=recorder;const data:Blob[]=[];recorder.ondataavailable=e=>data.push(e.data);recorder.onstop=()=>{recorder.stream.getTracks().forEach(t=>t.stop());if(mounted.current){setURL(URL.createObjectURL(new Blob(data,{type:recorder.mimeType})));record(false)}};recorder.start();record(true)}catch{stream?.getTracks().forEach(t=>t.stop());ui.toast('Mikrofon açılamadı. Sesli tekrar edip kendini değerlendirebilirsin.')}}
return <><p>{allowed?'Kaydını dinleyip örnekle karşılaştır. Sesin sunucuya gönderilmez.':'Cihazın kaydı desteklemiyor. Sesli tekrar edebilirsin.'} Telaffuzu kendin değerlendirirsin. Otomatik puanlama yapılmaz.</p>{allowed&&<button className="ghost" onClick={()=>recording?ref.current?.stop():begin()}>{recording?<><Square/>Durdur</>:<><Mic/>Kayıt Başlat</>}</button>}{url&&<audio controls src={url}/>}<div className="row wrap"><button className="primary" disabled={recording} onClick={()=>grade(true)}>Rahat söyledim</button><button className="ghost" disabled={recording} onClick={()=>grade(false)}>Zorlandım</button></div></>}
