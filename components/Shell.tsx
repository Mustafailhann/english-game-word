import {useState,type ReactNode} from 'react'
import {Home,Map,Target,Layers,RotateCcw,LibraryBig,Gamepad2,FolderSearch,BarChart3,Trophy,Settings,Flame,Bell,Menu,X,Coins,Cloud,CloudOff,Volume2,VolumeX,ChevronDown,GraduationCap,Headphones,ClipboardList,UserRound,ShoppingBag,PanelLeftClose,Sparkles} from 'lucide-react'
import {level,rank,streaks,quests,due} from '@/lib/engine'
import {titles,type Page,type UI} from '@/lib/ui'
import {Art,Bar,Modal} from './Atoms'
import {AiFab} from './AiFab'
import {EquippedPin} from './Collection'
const nav=[
[['home',Home],['map',Map],['quests',Target]],
[['learn',Layers],['review',RotateCcw],['library',LibraryBig],['games',Gamepad2],['practice',Headphones],['ai',Sparkles]],
[['cases',FolderSearch],['academy',GraduationCap],['exam',ClipboardList]],
[['stats',BarChart3],['awards',Trophy],['shop',ShoppingBag]]
] as const
const mobile=[['home',Home,'Ana Sayfa'],['map',Map,'Harita'],['games',Gamepad2,'Oyna'],['review',RotateCcw,'Tekrar'],['profile',UserRound,'Profil']] as const
export function Shell({ui,page,children}:{ui:UI,page:Page,children:ReactNode}){
const {s,go,update}=ui,[drawer,setDrawer]=useState(false),[compact,setCompact]=useState(false),[bell,setBell]=useState(false)
const pending=ui.words.filter(w=>!s.known.includes(w.id)&&s.cards[w.id]&&due(s.cards[w.id])).length,remaining=quests(s).filter(q=>!s.paid[q.key]).length,streak=streaks(s).current
const link=(p:Page)=>{setDrawer(false);setBell(false);go(p)}
return <div className={'shell '+(drawer?'opened ':'')+(compact?'compact ':'')+(s.prefs.dark?'':'light')}>
{drawer&&<button className="shade" aria-label="Menüyü kapat" onClick={()=>setDrawer(false)}/>}
<aside><div className="brand"><button onClick={()=>link('home')}><span className="shield"/><span>Audit<b>Quest</b></span></button><button className="onlyMobile icon" onClick={()=>setDrawer(false)} aria-label="Kapat"><X/></button><button className="collapse icon" onClick={()=>setCompact(!compact)} aria-label="Menü genişliği"><PanelLeftClose size={17}/></button></div>
<nav>{nav.map((group,i)=><div key={i} className="navGroup">{i>0&&<p>{['','ÖĞRENME','KARİYER','GELİŞİM'][i]}</p>}{group.map(([p,I])=><button key={p} title={titles[p]} className={page===p?'active':''} onClick={()=>link(p)}><I size={20}/><span>{p==='cases'?'BT Denetimi':p==='shop'?'Mağaza':titles[p]}</span>{p==='quests'&&remaining>0&&<small>{remaining}</small>}{p==='review'&&pending>0&&<small>{pending}</small>}</button>)}</div>)}</nav>
<button className="settings" onClick={()=>link('profile')} title="Profil ve Ayarlar"><Settings size={20}/><span>Profil ve Ayarlar</span></button></aside>
<main><header><div className="headerIn"><button className="icon onlyMobile" aria-label="Menüyü aç" onClick={()=>setDrawer(true)}><Menu/></button>
<button className="player" onClick={()=>go('profile')}><span className={'avatar '+s.equipped}><Art n={6} size={49}/><b>{level(s)}</b><EquippedPin state={s}/></span><div><strong>{s.prefs.name}<ChevronDown size={14}/></strong><small>{rank(s)}</small></div></button>
<button className="level" onClick={()=>go('stats')}><div className="between"><strong>Seviye {level(s)}</strong><small>{s.xp%500} / 500 XP</small></div><Bar value={s.xp%500} max={500}/></button>
<div className="wallet"><button title="Günlük seri" onClick={()=>go('stats')}><Flame fill="#ff8735" stroke="#ffaf53"/>{streak}<span> gün</span></button><button title="Altın" onClick={()=>go('shop')}><Coins fill="#dfa211" stroke="#ffda66"/>{s.coins}</button><button title="Elmas" onClick={()=>go('shop')}><Art n={7} size={29}/>{s.gems}</button></div>
<div className="tools">{ui.cloud?.configured&&<button className="icon sound" onClick={()=>link('profile')} title={ui.cloud.session&&ui.cloud.status.kind==='synced'?'Bulut eşitleme aktif':'Bulut eşitleme ayarları'} aria-label="Bulut eşitleme">{ui.cloud.session&&ui.cloud.status.kind==='synced'?<Cloud className="mint"/>:<CloudOff/>}</button>}<button className="icon sound" onClick={()=>update(t=>{t.prefs.sound=!t.prefs.sound})} aria-label="Otomatik kelime seslendirmesi" aria-pressed={s.prefs.sound}>{s.prefs.sound?<Volume2/>:<VolumeX/>}</button><button className="icon bell" aria-label="Bildirimler" onClick={()=>setBell(true)}><Bell/>{s.prefs.remind&&!!(remaining||pending)&&<i/>}</button></div></div></header>
<div className="content" key={page}>{page!=='home'&&<div className="pageHeading"><h1>{titles[page]}</h1></div>}{children}</div></main>
<div className="mobileNav">{mobile.map(([p,I,label])=><button key={p} className={page===p?'current':''} onClick={()=>link(p)}><I size={22}/>{label}</button>)}</div>
<AiFab ui={ui} page={page}/>
{bell&&<Modal title="Bildirimler" close={()=>setBell(false)}>{s.prefs.remind?<><button className="ghost" onClick={()=>link('quests')}>{remaining?remaining+' günlük görev seni bekliyor.':'Bugünkü görevlerini tamamladın.'}</button><button className="ghost" onClick={()=>link('review')}>{pending?pending+' kelimenin tekrar zamanı geldi.':'Bekleyen tekrarın yok.'}</button></>:<p>Uygulama içi bildirimler kapalı.</p>}<button className="textLink" onClick={()=>link('profile')}>Bildirim tercihleri</button></Modal>}</div>}
