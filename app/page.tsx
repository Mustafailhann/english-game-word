'use client'
import {useState,useRef,useEffect,useMemo,useEffectEvent,useCallback} from 'react'
import {day,initial,level,newLesson,track,vocabulary,type State,type StrandKey,type Update} from '@/lib/engine'
import {pronounce,stopVoice} from '@/lib/speech'
import {read,readCommitted,save,flushed} from '@/lib/storage'
import {isBlank,snapshot} from '@/lib/sync-plan'
import {useCloudSync} from '@/lib/use-cloud-sync'
import {ProgressConflict} from '@/lib/local-progress'
import {titles,type UI,type Page} from '@/lib/ui'
import type {Word} from '@/data/words'
import {Shell} from '@/components/Shell'
import {Dashboard,Career,Missions} from '@/components/Dashboard'
import {Profile,PreferencesForm} from '@/components/Profile'
import {Learn,Review} from '@/components/Learn'
import {Art,Modal} from '@/components/Atoms'
import {Library,Details} from '@/components/Library'
import {Games} from '@/components/Games'
import {Cases} from '@/components/Cases'
import {Stats,Awards,Shop} from '@/components/Stats'
import {Placement,Academy,Practice,Exam} from '@/components/Extra'
import {AiStudio} from '@/components/AiStudio'
const pages={home:Dashboard,map:Career,quests:Missions,review:Review,learn:Learn,library:Library,games:Games,cases:Cases,stats:Stats,awards:Awards,shop:Shop,placement:Placement,academy:Academy,practice:Practice,ai:AiStudio,exam:Exam}
export default function App(){
const [s,set]=useState<State>(initial),ref=useRef(s),cloudNotifyRef=useRef<()=>void>(()=>{}),[ready,loaded]=useState(false),[err,error]=useState(''),[page,setPage]=useState<Page>('home'),[message,info]=useState(''),timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined),[detail,inspect]=useState<Word>(),[welcome,setup]=useState<{origin:string,w?:Word}>(),[replace,ask]=useState<{origin:string,w?:Word}>(),[up,celebrate]=useState(0),[,tick]=useState(0)
function toast(msg:string){info(msg);clearTimeout(timer.current);timer.current=setTimeout(()=>info(''),2700)}
const update:Update=recipe=>{const prev=ref.current,t=structuredClone(prev);recipe(t);ref.current=t;set(t);if(level(t)>level(prev))celebrate(level(t));if(t.xp>prev.xp)toast('+'+(t.xp-prev.xp)+' XP');save(t).then(()=>cloudNotifyRef.current()).catch(reason=>error(reason instanceof ProgressConflict
  ? 'Başka bir sekme daha yeni bir ilerleme kaydetti. Bu sekmedeki değişiklikleri Profil bölümünden yedekledikten sonra sayfayı yenile.'
  : 'Kayıt yapılamadı. Sayfayı kapatmadan önce profilinden yedek al.'))}
useEffect(()=>{let active=true;read().then(data=>{if(active){ref.current=data;set(data);loaded(true)}}).catch(()=>error('Yerel kayıt açılamadı. Tarayıcının site verisi iznini kontrol et.'))
const sync=()=>{const p=location.hash.slice(1);setPage(Object.hasOwn(titles,p)?p as Page:'home');inspect(undefined);window.scrollTo(0,0);stopVoice()}
sync();window.addEventListener('hashchange',sync)
const t=setInterval(()=>tick(x=>x+1),15000)
if(process.env.NODE_ENV==='production'&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').then(async()=>{const reg=await navigator.serviceWorker.ready;reg.active?.postMessage({assets:performance.getEntriesByType('resource').map(e=>e.name).filter(x=>x.startsWith(location.origin+'/_next/static/'))})}).catch(()=>toast('Çevrimdışı önbellek kurulamadı.'))
return()=>{active=false;clearInterval(t);window.removeEventListener('hashchange',sync)}},[])
const resolveStrand=(p:Page,state:State):StrandKey|undefined=>{
  const domStrand=typeof document!=='undefined'?document.querySelector('[data-strand]')?.getAttribute('data-strand'):null
  if(domStrand==='girdi'||domStrand==='cikti'||domStrand==='dil'||domStrand==='akicilik')return domStrand
  if(p==='games')return 'akicilik'
  if(p==='cases'||p==='ai'||p==='exam')return 'cikti'
  if(p==='academy')return 'girdi'
  if(p==='review')return 'dil'
  if(p==='learn')return state.lesson?.origin==='Dinleme'?'girdi':'dil'
  if(p==='practice')return 'girdi'
  return undefined
}
const logTime=useEffectEvent(()=>update(t=>track(t,5,resolveStrand(page,t))))
useEffect(()=>{if(!ready||!['learn','games','cases','placement','exam','practice','ai','review','academy'].includes(page))return
let last=Date.now();const activity=()=>{last=Date.now()};window.addEventListener('pointerdown',activity);window.addEventListener('keydown',activity)
const id=setInterval(()=>{if(!document.hidden&&Date.now()-last<90000)logTime()},5000)
return()=>{clearInterval(id);window.removeEventListener('pointerdown',activity);window.removeEventListener('keydown',activity)}},[ready,page])
useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement||document.querySelector('dialog[open]'))return;if(/^[1-5]$/.test(e.key))document.querySelectorAll<HTMLButtonElement>('.options button')[+e.key-1]?.click()};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[])
const words=useMemo(()=>vocabulary(s),[s])
function go(p:Page){inspect(undefined);location.hash=p;setPage(p);window.scrollTo(0,0)}
function start(origin='Ders',w?:Word,force=false){inspect(undefined);if(!ref.current.setup){setup({origin,w});return}
const l=ref.current.lesson
if(l&&l.index<l.queue.length&&!force){if(!w&&l.origin===origin){go('learn');return}ask({origin,w});return}
let begun=false;update(t=>{begun=newLesson(t,vocabulary(t),origin,w)});if(begun)go('learn');else toast('Bu grupta çalışılacak kelime yok.')}
function speak(text:string,rate?:number){pronounce(text,s.prefs.accent,rate??s.prefs.speed,toast)}
const current=useCallback(()=>ref.current,[])
const flushCloud=useCallback(async()=>{
  await flushed()
  const committed=await readCommitted()
  const visible=ref.current
  if(committed?snapshot(committed)!==snapshot(visible):!isBlank(visible))throw new ProgressConflict()
},[])
const applyCloud=useCallback(async(data:State,expected:string,active:()=>boolean)=>{
  await flushed()
  const previous=ref.current
  if(!active()||snapshot(previous)!==expected)return false
  ref.current=data;set(data)
  try{await save(data);return true}
  catch(reason){if(ref.current===data){ref.current=previous;set(previous)}throw reason}
},[])
const cloud=useCloudSync(ready,current,applyCloud,flushCloud)
useEffect(()=>{cloudNotifyRef.current=cloud.scheduleSync},[cloud.scheduleSync])
const ui:UI={s,update,words,go,start,toast,inspect,speak,cloud}
const View=page==='profile'?null:pages[page]
if(!ready)return <div className="loading"><span className="shield"/>{err||'AuditQuest'}</div>
return <Shell page={page} ui={ui}>{View?<View ui={ui}/>:<Profile ui={ui} cloud={cloud}/>}{message&&<div key={message+day()} role="status" className="toast">{message}</div>}{err&&<div className="alert">{err}</div>}
{detail&&<Details ui={ui} w={detail} close={()=>inspect(undefined)}/>}
{welcome&&<Modal title="Öğrenme planını seç" close={()=>setup(undefined)}><PreferencesForm ui={ui} done={()=>{setup(undefined);start(welcome.origin,welcome.w)}}/><button className="textLink" onClick={()=>{setup(undefined);go('placement')}}>Önce seviyemi belirle</button></Modal>}
{replace&&<Modal title="Devam eden bir dersin var" close={()=>ask(undefined)}><p>Yeni çalışmaya geçersen mevcut sıran değişir. Verdiğin cevaplar ve kazandığın XP korunur.</p><button className="primary" onClick={()=>{ask(undefined);go('learn')}}>Kaldığım Yerden Devam Et</button><button className="ghost" onClick={()=>{ask(undefined);start(replace.origin,replace.w,true)}}>Yeni Çalışmaya Geç</button></Modal>}
{up>0&&<Modal title="Seviye atladın!" close={()=>celebrate(0)}><div className="stack center"><Art n={8} size={94}/><h2>Seviye {up}</h2><button className="primary" onClick={()=>celebrate(0)}>Devam Et</button></div></Modal>}</Shell>}
