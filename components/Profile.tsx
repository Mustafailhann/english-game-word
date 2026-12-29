import {useState} from 'react'
import {Check,Download,Upload,Settings2} from 'lucide-react'
import {categories} from '@/data/words'
import {day,level,rank,type Preferences,type State} from '@/lib/engine'
import type {UI} from '@/lib/ui'
import {download,flushed,recoveryCopies,restore} from '@/lib/storage'
import {Art,Modal,Toggle} from './Atoms'
import {CloudSettings} from './CloudSettings'
import {CoachSettingsCard} from './CoachPanel'
import {VoiceSettingsCard} from './VoiceSettings'
import {NotificationCard} from './Motivation'
import type {CloudSync} from '@/lib/use-cloud-sync'
export function PreferencesForm({ui,done}:{ui:UI,done?:()=>void}){
const [p,set]=useState(ui.s.prefs)
const field=(key:keyof Preferences,label:string,options:(string|number)[])=> <label>{label}<select value={String(p[key])} onChange={e=>set({...p,[key]:typeof p[key]==='number'?Number(e.target.value):e.target.value})}>{options.map(x=><option key={x} value={x}>{x==='en-US'?'Amerikan İngilizcesi':x==='en-GB'?'Britanya İngilizcesi':x}</option>)}</select></label>
return <form className="stack" onSubmit={e=>{e.preventDefault();if(!p.name.trim())return;ui.update(t=>{t.prefs={...p,name:p.name.trim()};t.setup=true});if(done)done();else ui.toast('Tercihlerin kaydedildi.')}}>
<div className="fields"><label>Adın<input required maxLength={24} value={p.name} onChange={e=>set({...p,name:e.target.value})}/></label>{field('level','İngilizce seviyen',['A1','A1–A2','A2','B1','B2','C1'])}
{field('minutes','Günlük süre (dakika)',[5,10,15,20,30,45,60])}{field('target','Günlük yeni kelime',[3,5,10,15,20,30])}
{field('accent','Telaffuz',['en-US','en-GB'])}{field('career','Kariyer hedefin',categories.slice(1))}{field('purpose','Öğrenme amacın',['Mesleki gelişim','Mülakat','Günlük konuşma','Sınav hazırlığı'])}{field('speed','Ses hızı',[.5,.75,1,1.25])}</div>
<label>İlgi alanların</label><div className="row wrap">{categories.map(c=><Toggle key={c} active={p.interests.includes(c)} onClick={()=>set({...p,interests:p.interests.includes(c)?p.interests.filter(x=>x!==c):[...p.interests,c]})}>{c}</Toggle>)}</div>
<div className="row wrap">{([['remind','Uygulama içi bildirimler'],['sound','Otomatik kelime seslendirmesi'],['dark','Koyu tema']] as const).map(([k,label])=><label className="row" key={k}><input type="checkbox" checked={p[k]} onChange={()=>set({...p,[k]:!p[k]})}/>{label}</label>)}</div>
<button className="primary" disabled={!p.name.trim()}><Check size={18}/>{done?'Kaydet ve Başla':'Tercihleri Kaydet'}</button></form>}
export function Profile({ui,cloud}:{ui:UI,cloud:CloudSync}){
const [backup,setBackup]=useState<State|null>(null)
const [copies]=useState(recoveryCopies)
const {s,go}=ui
const save=()=>download('auditquest-'+day()+'.json',JSON.stringify(s,null,2))
return <div className="split"><section className="panel stack"><h2><Settings2/>Kişisel Tercihler</h2><PreferencesForm key={JSON.stringify(s.prefs)} ui={ui}/></section>
<div className="stack"><section className="panel stack"><div className="row"><Art n={6} size={70}/><div><h2>{s.prefs.name}</h2><p>Seviye {level(s)} · {rank(s)}</p></div></div><button className="ghost" onClick={()=>go('shop')}>Karakter ve Mağaza</button><button className="ghost" onClick={()=>go('placement')}>Seviye Belirleme Testi</button></section>
<CloudSettings cloud={cloud} profile={s}/>
<VoiceSettingsCard ui={ui}/>
<CoachSettingsCard ui={ui}/>
<NotificationCard ui={ui}/>
<section className="panel stack"><h2>Veri ve Yedekleme</h2><p>Bu tarayıcıda ilerlemenin yerel bir kopyası var. Site verilerini temizlersen kayıtların silinebilir. Düzenli yedek al.</p><button className="primary" onClick={save}><Download size={18}/>JSON Yedeği Al</button><label className="ghost file"><Upload size={18}/>Yedeği Geri Yükle<input type="file" accept=".json" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(f)try{setBackup(restore(await f.text()))}catch{ui.toast('Yedek geçersiz. Mevcut verilerin korunuyor.')}}}/></label></section>
{copies.length>0&&<section className="panel stack"><h2>Kaydedilemeyen sekme kopyaları</h2><p>Bir kayıt çakışması yaşandıysa her kopyayı yedek olarak inceleyebilirsin.</p>{copies.map((copy,i)=><button key={i} className="ghost" onClick={()=>download('auditquest-sekme-'+copy.revision+'.json',JSON.stringify(copy.data,null,2))}><Download size={18}/>{copy.data.prefs.name} · {copy.data.xp} XP · Kopyayı İndir</button>)}</section>}
<section className="panel stack"><h2>Ana ekrana ekle</h2><p>iPhone’da Safari paylaşım menüsünden “Ana Ekrana Ekle” seçeneğini kullan. Çevrimdışı çalışma için üretim sürümünü önce çevrimiçi aç.</p></section></div>
{backup&&<Modal title="Yedeği geri yükle" close={()=>setBackup(null)}><p>{backup.prefs.name} · {backup.xp} XP · {Object.keys(backup.cards).length} kelime</p><p>Mevcut kayıtlarının bir kopyası indirilecek ve yerel verilerin bu yedekle değiştirilecek.</p><button className="primary" onClick={async()=>{save();ui.update(t=>{delete t.caseDraft;delete t.examErrors;delete t.created;delete t.equippedPin;Object.assign(t,backup)});try{await flushed();setBackup(null);go('home');ui.toast('Yedek geri yüklendi.')}catch{ui.toast('Kayıt tamamlanamadı.')}}}>Yedeği Uygula</button></Modal>}</div>}
