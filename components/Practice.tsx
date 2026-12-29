import {useEffect,useRef,useState} from 'react'
import {AudioLines,Mic,Square,Volume2} from 'lucide-react'
import {answer,clean,studyPool} from '@/lib/engine'
import {scorePronunciation,type PronunciationResult} from '@/lib/pronunciation'
import type {UI} from '@/lib/ui'
import {Toggle} from './Atoms'
import {CoachButton} from './CoachPanel'
import {Feedback} from './Learn'
import {Reading} from './Reading'
import {FluencyStudio} from './Fluency'
import {MediaLab} from './MediaLab'
import {ToneStudio} from './ToneStudio'
const tasks=['Dinleme','Konuşma','Okuma','Yazma','Akıcılık','Dizi & YouTube','Kurumsal Ton']
const prompts=['Bugün yaptığın bir şeyi anlat.','Son izlediğin bir dizi, film veya YouTube videosunu arkadaşına öner.','Hafta sonu planını veya yaşadığın eğlenceli bir anıyı anlat.','Bir teknik destek e-postası yaz.','Bir pozisyona başvur.','Denetim kanıtı talep et.','Kısa bir bulgu yaz.','Yönetim için düzeltme önerisi hazırla.','Bir yönetici özeti yaz.']
export function Practice({ui}:{ui:UI}){
const [tab,select]=useState(0),[pos,next]=useState(0),[sub,show]=useState(false),[speed,rate]=useState(ui.s.prefs.speed),[value,write]=useState(''),[ok,mark]=useState<boolean>(),[start,reset]=useState(Date.now),[list]=useState(()=>{const seen=new Set();return studyPool(ui.s,ui.words).filter(w=>{if(!w.ex||seen.has(w.ex))return false;seen.add(w.ex);return true})})
const w=list[pos%list.length]
if(!w)return <p>Örnek cümlesi olan kelime bulunamadı.</p>
function advance(){next(pos+1);write('');show(false);mark(undefined);reset(Date.now())}
const tabStrands=['girdi','cikti','girdi','cikti','akicilik','girdi','cikti'] as const
return <div className="stack focus" data-strand={tabStrands[tab]}><div className="stack" style={{gap:8}}><div className="row wrap"><small style={{minWidth:96}}>Temel Beceriler</small>{tasks.slice(0,4).map((x,i)=><Toggle key={x} active={i===tab} onClick={()=>{select(i);write('');show(false);mark(undefined);reset(Date.now())}}>{x}</Toggle>)}</div><div className="row wrap"><small style={{minWidth:96}}>İleri Stüdyolar</small>{tasks.slice(4).map((x,offset)=><Toggle key={x} active={offset+4===tab} onClick={()=>{select(offset+4);write('');show(false);mark(undefined);reset(Date.now())}}>{x}</Toggle>)}</div></div><div className="panel stack">
{tab===2?<Reading ui={ui}/>:tab===3?<Writing ui={ui}/>:tab===4?<FluencyStudio ui={ui}/>:tab===5?<MediaLab ui={ui}/>:tab===6?<ToneStudio ui={ui}/>:<><div className="between"><span className="tag">{w.cat}</span><select aria-label="Hız" value={speed} onChange={e=>rate(+e.target.value)}>{[.5,.75,1,1.25].map(x=><option key={x} value={x}>{x}×</option>)}</select></div>
{<button className="ghost" onClick={()=>ui.speak(w.ex,speed)}><Volume2/>Cümleyi Dinle</button>}
{tab===0?<><button className="textLink" onClick={()=>show(!sub)}>Altyazıyı {sub?'kapat':'aç'}</button>{sub&&<div className="example">{w.ex}</div>}{ok===undefined?<form className="stack" onSubmit={e=>{e.preventDefault();const right=clean(value)===clean(w.ex);mark(right);ui.update(t=>answer(t,w,2,right,sub,Date.now()-start))}}><input placeholder="Duyduğun cümleyi yaz" required value={value} onChange={e=>write(e.target.value)}/><button className="primary">Kontrol Et</button></form>:<Feedback ok={ok} expected={w.ex} detail={w.translation} next={advance}/>}</>:tab===1?<><h2>{w.ex}</h2><p>{w.translation}</p><Recorder key={w.id} ui={ui} expected={w.ex} grade={right=>{ui.update(t=>answer(t,w,5,right,false,Date.now()-start));advance()}}/></>:null}
<button className="textLink" onClick={advance}>Sonraki cümle</button></>}
</div></div>}
function Writing({ui}:{ui:UI}){const [k,set]=useState(0)
return <><label>Yazma görevi<select value={k} onChange={e=>set(+e.target.value)}>{prompts.map((p,i)=><option key={p} value={i}>{p}</option>)}</select></label><textarea rows={9} placeholder="İngilizce taslağını yaz…" value={ui.s.notes[k]??''} onChange={e=>ui.update(t=>{t.notes[k]=e.target.value})}/><small>Bu taslak cihazına otomatik kaydedilir.</small><button className="ghost" disabled={!ui.s.notes[k]} onClick={()=>ui.speak(ui.s.notes[k])}>Taslağı Dinle</button><CoachButton key={k} ui={ui} mode="writing" prompt={prompts[k]} draft={ui.s.notes[k]??''}/></>}
type SpeechRec={lang:string,interimResults:boolean,maxAlternatives:number,onresult:((e:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void)|null,onerror:(()=>void)|null,onend:(()=>void)|null,start:()=>void,stop:()=>void}
type SpeechWindow=Window&{SpeechRecognition?:new()=>SpeechRec,webkitSpeechRecognition?:new()=>SpeechRec}

function Recorder({ui,expected,grade}:{ui:UI,expected:string,grade:(right:boolean)=>void}){
const ref=useRef<MediaRecorder|null>(null),recRef=useRef<SpeechRec|null>(null)
const [recording,record]=useState(false),[listening,setListening]=useState(false),[url,setURL]=useState(''),[result,setResult]=useState<PronunciationResult>()
const [allowed]=useState(()=>typeof MediaRecorder!=='undefined'&&!!navigator.mediaDevices?.getUserMedia)
const [speechSupported]=useState(()=>typeof window!=='undefined'&&Boolean((window as SpeechWindow).SpeechRecognition||(window as SpeechWindow).webkitSpeechRecognition))
const mounted=useRef(true)
useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;ref.current?.stream.getTracks().forEach(t=>t.stop());recRef.current?.stop()}},[])
useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url])
async function begin(){let stream:MediaStream|undefined;try{stream=await navigator.mediaDevices.getUserMedia({audio:true});if(!mounted.current){stream.getTracks().forEach(t=>t.stop());return}const recorder=new MediaRecorder(stream);ref.current=recorder;const data:Blob[]=[];recorder.ondataavailable=e=>data.push(e.data);recorder.onstop=()=>{recorder.stream.getTracks().forEach(t=>t.stop());if(mounted.current){setURL(URL.createObjectURL(new Blob(data,{type:recorder.mimeType})));record(false)}};recorder.start();record(true)}catch{stream?.getTracks().forEach(t=>t.stop());ui.toast('Mikrofon açılamadı. Sesli tekrar edip kendini değerlendirebilirsin.')}}
function recognize(){
  if(listening){recRef.current?.stop();return}
  const Ctor=(window as SpeechWindow).SpeechRecognition||(window as SpeechWindow).webkitSpeechRecognition
  if(!Ctor)return
  try{
    const rec=new Ctor()
    recRef.current=rec
    rec.lang=ui.s.prefs.accent
    rec.interimResults=false
    rec.maxAlternatives=1
    rec.onresult=e=>{
      const transcript=e.results[0]?.[0]?.transcript??''
      if(mounted.current&&transcript)setResult(scorePronunciation(expected,transcript))
    }
    rec.onerror=()=>{if(mounted.current){setListening(false);ui.toast('Konuşma tanıma şu an çalışmadı. Kayıt alıp kendini değerlendirebilirsin.')}}
    rec.onend=()=>{if(mounted.current)setListening(false)}
    setResult(undefined)
    setListening(true)
    rec.start()
  }catch{setListening(false);ui.toast('Konuşma tanıma başlatılamadı.')}
}
return <><p>{allowed?'Kaydını dinleyip örnekle karşılaştırabilirsin.':'Cihazın kaydı desteklemiyor. Sesli tekrar edebilirsin.'}{speechSupported?' Tarayıcı desteklediği için konuşma tanıma ile otomatik puanlama da yapabilirsin.':' Otomatik konuşma tanıma bu tarayıcıda desteklenmiyor; kendini değerlendirebilirsin.'}</p><div className="row wrap">{speechSupported&&<button className="ghost" disabled={recording} onClick={recognize}>{listening?<><Square/>Dinlemeyi Durdur</>:<><AudioLines/>Telaffuzu Ölç</>}</button>}{allowed&&<button className="ghost" disabled={listening} onClick={()=>recording?ref.current?.stop():begin()}>{recording?<><Square/>Durdur</>:<><Mic/>Kayıt Başlat</>}</button>}</div>{result&&<div className={'feedback stack '+(result.passed?'correct':'wrong')}><h3>Eşleşme · %{result.score} ({result.passed?'Başarılı':'Tekrar dene'})</h3><p>Algılanan: “{result.spoken}”</p>{result.missed.length>0&&<small>Eksik veya farklı kelimeler: {result.missed.join(', ')}</small>}<button className="primary" onClick={()=>grade(result.passed)}>Bu Sonucu Kaydet</button></div>}{url&&<audio controls src={url}/>}<div className="row wrap"><button className="primary" disabled={recording||listening} onClick={()=>grade(true)}>Rahat söyledim</button><button className="ghost" disabled={recording||listening} onClick={()=>grade(false)}>Zorlandım</button></div></>}
