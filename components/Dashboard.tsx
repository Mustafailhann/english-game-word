import {BookOpen,CalendarCheck,Check,ChevronRight,Clock3,Cloud,CloudOff,Gamepad2,Headphones,Layers3,LockKeyhole,Map,MapPinned,Play,RefreshCw,RotateCcw,ShieldCheck,Star,Target,Zap} from 'lucide-react'
import {useEffect,useState} from 'react'
import {chapter,chapterCats,chapters,claim,day,due,quests,today,offset,count,grant} from '@/lib/engine'
import type {UI} from '@/lib/ui'
import {categories} from '@/data/words'
import {Art,Bar,Modal,Speak} from './Atoms'
import {WeeklyEvent} from './Collection'
import {StreakBanner} from './Motivation'
import {DailyPlanCard} from './Strands'
export function Hero({ui}:{ui:UI}){
const {s,start,go}=ui,c=chapter(s),progress=Math.min(10,s.lessons-c*10)
return <section className="hero">
<div className="chapter"><MapPinned size={16}/> BÖLÜM {String(c+1).padStart(2,'0')}</div>
<h1>{chapters[c]}</h1>
<p>{['Günlük İngilizcenin temellerini keşfet.','Toplantı ve iş görüşmelerinde kendini ifade et.','Yazılım ve donanım terimlerini öğren.','Ağ teknolojilerinin dilini keşfet.','Güvenlik kontrollerini öğren.','Bankacılık süreçlerini tanı.','Kanıttan bulguya ilerle.','Risk ve uyum terimlerini keşfet.','Denetim İngilizceni geliştir.'][c]}</p>
<div className="chapterTrack"><div className="between"><span>Bölüm ilerlemesi</span><strong>{progress} <em>/ 10 ders</em></strong></div><Bar value={progress} max={10}/></div>
<div className="row"><button className="primary" onClick={()=>s.lesson?go('learn'):start()}><Play size={18} fill="currentColor"/>{s.lesson?'Devam Et':s.lessons?'Sıradaki Ders':'Derse Başla'}</button><button className="ghost" onClick={()=>go('map')}><Map size={18}/>Harita</button></div>
</section>}
function timeLeft(){const t=new Date(Date.now()+10800000);return [23-t.getUTCHours(),59-t.getUTCMinutes(),59-t.getUTCSeconds()].map(x=>String(x).padStart(2,'0')).join(':')}
export function QuestPanel({ui}:{ui:UI}){
const {s,update,start,go}=ui,qs=quests(s),chest=day()+':chest',unlocked=qs.every(q=>q.done)
const [clock,setClock]=useState(timeLeft),[open,setOpen]=useState(false)
useEffect(()=>{const t=setInterval(()=>setClock(timeLeft()),1000);return()=>clearInterval(t)},[])
return <section className="panel tasks">
<div className="between"><h2><Target className="mint"/>Günlük Görevler</h2><span className="timer" title="İstanbul saatine göre yenilenme süresi"><Clock3 size={15}/>{clock}</span></div>
{qs.map(q=><button key={q.key} className="task" onClick={()=>{if(q.done){if(s.paid[q.key])ui.toast('Bu ödülü aldın.');else update(t=>claim(t,q.key))}else if(q.to==='cases'||q.to==='games'||q.to==='practice')go(q.to);else start(q.to)}}>
<Art n={q.icon} size={52}/><div className="taskText"><strong>{q.title}</strong><div className="row"><Bar value={q.value} max={q.max} color={['#43e9b3','#51caff','#8c8cff','','#4ddadc','#ffb751'][q.icon]}/><small>{Math.min(q.max,q.value)}/{q.max}</small></div></div>
<span className={'xp '+(q.done?'ready':'')}>{s.paid[q.key]?<><Check size={16}/>Alındı</>:q.done?'Ödülü al':<><Zap size={15} fill="currentColor"/>100 XP</>}</span></button>)}
<button className="chest" disabled={!unlocked||Object.hasOwn(s.paid,chest)} onClick={()=>{update(t=>claim(t,chest));setOpen(true)}}><Art n={3} size={48}/><b>{Object.hasOwn(s.paid,chest)?'Sandık açıldı':unlocked?'Sandığı aç':'Günlük ödül sandığı'}</b><span>{qs.filter(q=>q.done).length}/3</span>{unlocked?<Check size={16}/>:<LockKeyhole size={16}/>}</button>
{open&&<Modal title="Günlük ödülün" close={()=>setOpen(false)}><div className="center stack"><Art n={3} size={120}/><h2>50 altın ve 2 elmas kazandın!</h2></div></Modal>}</section>}
function CloudBanner({ui}:{ui:UI}){
const cloud=ui.cloud
if(!cloud?.configured||cloud.session===undefined)return null
if(!cloud.session){
  return <section className="panel between wrap" aria-label="Bulut eşitleme durumu">
    <div className="row wrap"><CloudOff size={19}/><div><b>Bulut Eşitleme Hazır</b><p>Ev, ofis ve telefonda aynı veriyi görmek için hesabına giriş yap.</p></div></div>
    <button className="primary" onClick={()=>ui.go('profile')}>Bulut Hesabına Giriş Yap</button>
  </section>
}
if(cloud.status.kind==='unlinked'){
  return <section className="panel between wrap" aria-label="Bulut eşitleme durumu">
    <div className="row wrap"><Cloud className="mint" size={19}/><div><b>{cloud.session.user.email}</b><p>Bu cihazda otomatik bulut eşitlemeyi tek tıkla başlat.</p></div></div>
    <button className="primary" disabled={!cloud.online} onClick={()=>void cloud.sync({enable:true})}>Bu Cihazda Eşitlemeyi Aç</button>
  </section>
}
if(cloud.status.kind==='conflict'){
  const remote=cloud.status.remote
  return <section className="panel stack" aria-label="Bulut çakışma seçimi">
    <div className="row wrap"><Cloud className="mint" size={19}/><b>Cihaz ve bulut verisi farklı — hangisiyle devam edilsin?</b></div>
    <p>Seçmediğin kopya silinmez; Profil bölümünde indirilebilir yedek olarak saklanır.</p>
    <div className="row wrap">
      <button className="primary" disabled={!cloud.online} onClick={()=>void cloud.sync({decision:{keep:'cloud',cloud:remote}})}>Bulut Kopyasını Kullan ({remote.data.xp} XP · {Object.keys(remote.data.cards).length} kelime)</button>
      <button className="ghost" disabled={!cloud.online} onClick={()=>void cloud.sync({decision:{keep:'device',cloud:remote}})}>Bu Cihazı Kullan ({ui.s.xp} XP · {Object.keys(ui.s.cards).length} kelime)</button>
    </div>
  </section>
}
return <section className="panel between wrap" aria-label="Bulut eşitleme aktif" style={{padding:'13px 18px'}}>
  <small className="row wrap"><Cloud className="mint" size={16}/><b>Bulut Eşitleme Aktif</b> · {cloud.session.user.email} · {cloud.status.kind==='busy'||cloud.status.kind==='loading'?'Eşitleniyor…':!cloud.online?'Çevrimdışı (bağlanınca eşitlenir)':'Tüm cihazlarla senkron'}</small>
  <button className="textLink" disabled={!cloud.online||cloud.status.kind==='busy'} onClick={()=>void cloud.sync()}><RefreshCw size={14}/>Şimdi Eşitle</button>
</section>}
export function Dashboard({ui}:{ui:UI}){
const {s,words,go}=ui,a=today(s),pending=words.filter(w=>!s.known.includes(w.id)&&s.cards[w.id]&&due(s.cards[w.id])).length
const dailyWords=words.filter(w=>w.cat===s.prefs.career||s.prefs.interests.includes(w.cat))
const age=Math.max(0,Math.floor((Date.parse(day())-Date.parse(s.created??day()))/86400000))
const word=(age===0?words.find(w=>w.id==='word-access'):dailyWords[age%dailyWords.length])??words[age%words.length]
const quick=[{label:'Kelime Öğren',sub:a.words+' / '+s.prefs.target+' kelime',icon:Layers3,action:()=>ui.start('Yeni')},{label:'Akıllı Tekrar',sub:pending+' kelime hazır',icon:RotateCcw,action:()=>go('review')},{label:'Mini Oyunlar',sub:'Oynamaya başla',icon:Gamepad2,action:()=>go('games')},{label:'Dinleme',sub:'Sesli alıştırma',icon:Headphones,action:()=>go('practice')}]
return <div className="dashboard stack"><Hero ui={ui}/><CloudBanner ui={ui}/><StreakBanner ui={ui}/><DailyPlanCard ui={ui}/>
<div className="quick">{quick.map(({label,sub,icon:Icon,action})=><button key={label} onClick={action}><span className="tile"><Icon size={23}/></span><div><b>{label}</b><small>{sub}</small></div><ChevronRight className="chev" size={17}/></button>)}</div>
<div className="split"><QuestPanel ui={ui}/>
{word&&<section className="panel daily stack"><div className="between"><h2><BookOpen className="mint"/>Günün Kelimesi</h2><button className="icon" title="Favori" aria-label="Favori" onClick={()=>ui.update(t=>{t.favorite=t.favorite.includes(word.id)?t.favorite.filter(id=>id!==word.id):[...t.favorite,word.id]})}><Star size={21} fill={s.favorite.includes(word.id)?'#ffc34e':'none'}/></button></div>
<div><span className="tag">{word.cat}</span><div className="row"><h3>{word.en}</h3><Speak ui={ui} value={word.en}/></div><div className="meaning">{word.tr}</div></div>
<div className="example"><div>{word.ex}</div><p>{word.translation}</p></div>
<button className="textLink" onClick={()=>ui.inspect(word)}>Kelimeyi incele <ChevronRight size={17}/></button></section>}</div></div>}
export function Missions({ui}:{ui:UI}){const {s,update}=ui,d=day(),week=offset(d,-((new Date(d).getUTCDay()+6)%7)),month=d.slice(0,7)
return <div className="stack"><WeeklyEvent ui={ui}/><div className="split"><QuestPanel ui={ui}/><div className="panel stack"><div className="between"><b>Günlük süre</b><small>{Math.floor(today(s).seconds/60)} / {s.prefs.minutes} dk</small></div><Bar value={today(s).seconds} max={s.prefs.minutes*60}/><h2><CalendarCheck/>Uzun Vadeli Hedefler</h2>{[[week,'Haftalık XP',7*100],[month,'Aylık XP',3000]].map(([start,title,max])=>{const val=count(Object.entries(s.days).filter(([k])=>k>=start).map(([,a])=>a.xp));return <div key={title} className="stack"><b>{title}</b><Bar value={val} max={+max}/><small>{val} / {max} XP</small><button className="ghost" disabled={val<+max||Object.hasOwn(s.paid,'bonus'+start)} onClick={()=>{update(t=>{grant(t,'bonus'+start,0,50,1)});ui.toast('50 altın ve 1 elmas kazandın.')}}>{Object.hasOwn(s.paid,'bonus'+start)?'Alındı':'50 altın ve 1 elmas al'}</button></div>})}</div></div></div>}
export function Career({ui}:{ui:UI}){const c=chapter(ui.s);return <div className="stack"><Hero ui={ui}/><div className="panel stack"><h2><Map/>Bölüm rotası</h2><p>Her 10 kariyer dersi yeni bir bölge açar. Mesleki alıştırmalara ilk günden erişebilirsin.</p><div className="route">{chapters.map((name,i)=><button key={name} disabled={i>c} className={'routeItem '+(i===c?'active':'')} onClick={()=>i===c?ui.start():ui.start(categories[chapterCats[i]])}><span>{i<c?<Check/>:i>c?<LockKeyhole size={19}/>:<Play size={18} fill="currentColor"/>}</span><div><small>BÖLÜM {i+1} · {categories[chapterCats[i]]}</small><h3>{name}</h3></div><small>{Math.min(10,Math.max(0,ui.s.lessons-i*10))}/10</small></button>)}</div><button className="ghost" onClick={()=>ui.go('academy')}><ShieldCheck/>Mesleki İngilizce</button></div></div>}
