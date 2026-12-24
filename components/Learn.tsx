import {useState,useEffect} from 'react'
import {Check,CircleX,Lightbulb,RotateCcw} from 'lucide-react'
import type {UI} from '@/lib/ui'
import {answer,advance,choices,clean,contextExample,dateLabel,due,status,studyPool,skills,weakWords} from '@/lib/engine'
import {maskTerm} from '@/lib/term'
import type {Word} from '@/data/words'
import {Art,Bar,Result,Speak} from './Atoms'
export function Examples({w,ui}:{w:Word,ui:UI}){return <>{w.ex&&<div className="example"><div>{w.ex} <Speak ui={ui} value={w.ex}/></div><p>{w.translation}</p></div>}{w.technical&&<div className="example"><small>Mesleki kullanım</small><div>{w.technical}</div><p>{w.technicalTr}</p></div>}{w.collocations&&<p>{w.collocations.join(' · ')}</p>}</>}
export function Learn({ui}:{ui:UI}){
const {s,words,go,update}=ui,l=s.lesson
if(!l)return <div className="panel focus stack center"><Art n={0} size={90}/><h2>Bugünün dersi</h2><p>Yeni kelimeleri keşfet, örnekleri dinle ve birkaç soru sonra hafızanı sına.</p><button className="primary" onClick={()=>ui.start()}>Derse Başla</button><button className="ghost" onClick={()=>ui.start('Bağlam')}>Bağlamda Çalış</button><button className="ghost" onClick={()=>go('library')}>Kütüphaneden Seç</button></div>
if(l.feedback)return <div className="focus panel"><Feedback {...l.feedback} next={()=>update(t=>{if(t.lesson)delete t.lesson.feedback})}/></div>
const q=l.queue[l.index],w=q&&words.find(x=>x.id===q.id)
if(!w)return <Result correct={l.correct} total={l.queue.filter(q=>!s.known.includes(q.id)).length}><strong className="mint">+{s.xp-l.initial} XP</strong><p>{l.correct?'Şimdi bu kelimelerle bir oyun oynayabilirsin.':'Bu turu tamamladın. Hazır olduğunda tekrar deneyebilirsin.'}</p><button className="primary" onClick={()=>{update(t=>{t.lesson=null});go('games')}}>Mini Oyun Oyna</button><button className="ghost" onClick={()=>{update(t=>{t.lesson=null});go('home')}}>Ana Sayfa</button></Result>
return <div className="focus stack"><div className="between"><strong>{l.origin} · {l.index+1} / {l.queue.length}</strong><button className="textLink" onClick={()=>go('home')}>Kaydet ve çık</button></div><Bar value={l.index} max={l.queue.length}/><Card key={l.index+w.id+l.origin} w={w} ui={ui} mode={q.mode}/></div>}
function Card({w,ui,mode}:{w:Word,ui:UI,mode:number}){
const {s,update}=ui
const ctx=mode===4?contextExample(w):null
const [intro,show]=useState(!s.cards[w.id]&&mode===0),[hint,setHint]=useState(false),[easy,rate]=useState(false),[value,set]=useState(''),[started,reset]=useState(Date.now),[options]=useState(()=>choices(w,ui.words,mode===1||mode===4))
const expected=mode===0?w.tr:w.en
const submit=(v:string)=>{if(!v.trim())return;const ok=clean(v)===clean(expected);set(v);update(t=>{if(!t.lesson||t.lesson.feedback)return;const g=answer(t,w,mode,ok,hint,Date.now()-started,Date.now(),easy);advance(t,ok);t.lesson.feedback={ok,expected,detail:(ctx?ctx.text+' — ':w.en+' · '+w.tr+' — ')+['','Tekrar','Zor','İyi','Kolay'][g]+' · Sonraki tekrar '+dateLabel(t.cards[w.id].card.due)}})}
const [speak]=useState(()=>ui.speak)
useEffect(()=>{if(intro&&s.prefs.sound){const timer=setTimeout(()=>speak(w.en),180);return()=>clearTimeout(timer)}},[intro,s.prefs.sound,speak,w.en])
if(intro)return <div className="panel stack lesson"><div className="between"><span className="tag">{w.cat}</span><small>{w.level} · Yeni kelime</small></div><div className="center stack"><div className="row"><h2>{w.en}</h2><Speak ui={ui} value={w.en}/></div><p className="meaning">{w.tr}</p></div><Examples w={w} ui={ui}/><p className="row"><Lightbulb size={19}/>{w.hint||'Gözlerini kapatıp bu kelimeyi örnekteki sahneyle birlikte hayal et.'}</p><button className="primary" onClick={()=>{show(false);reset(Date.now())}}>Soruyu Göster</button><button className="textLink" onClick={()=>update(t=>advance(t,false,true))}>Biliyorum, geç</button></div>
return <div className="panel stack lesson"><div className="between"><span className="tag">{ctx?'Bağlam':skills[mode]}</span><small>{w.cat}</small></div><h3>{ctx?'Cümledeki boşluğa uygun terimi seç':mode===0?'Türkçe karşılığını seç':mode===1?'İngilizce karşılığını seç':'İngilizcesini yaz'}</h3>{ctx?<div className="example"><p>{maskTerm(ctx.text,w.en)}</p><small>{ctx.tr}</small></div>:<div className="center row"><h2>{mode===0?w.en:w.tr}</h2>{mode===0&&<Speak ui={ui} value={w.en}/>}</div>}
{s.cards[w.id]&&!hint&&<label className="row"><input type="checkbox" checked={easy} onChange={e=>rate(e.target.checked)}/>Kolay hatırlıyorum · 5 saniyeden kısa, doğru yanıt</label>}
{mode===3?<form className="stack" onSubmit={e=>{e.preventDefault();submit(value)}}><input placeholder="Cevabın" autoComplete="off" autoCapitalize="off" value={value} onChange={e=>set(e.target.value)}/><button className="primary">Kontrol Et</button></form>:<div className="options">{options.map((opt,i)=><button key={opt} onClick={()=>submit(opt)}><span>{i+1}</span>{opt}</button>)}</div>}
{hint?<p>İlk harf: {expected[0]} · {expected.length} karakter</p>:<button className="textLink" onClick={()=>setHint(true)}><Lightbulb size={17}/>İpucu</button>}</div>}
export function Feedback({ok,expected,detail,next}:{ok:boolean,expected:string,detail?:string,next:()=>void}){return <div className={'feedback stack '+(ok?'correct':'wrong')}><h3>{ok?<Check/>:<CircleX/>}{ok?'Doğru!':'Doğru cevap'} {expected}</h3>{detail&&<p>{detail}</p>}<button autoFocus className="primary" onClick={next}>Devam Et</button></div>}
export function Review({ui}:{ui:UI}){const pool=studyPool(ui.s,ui.words).filter(w=>ui.s.cards[w.id]),pending=pool.filter(w=>due(ui.s.cards[w.id])),weak=weakWords(ui.s,ui.words).length
return <div className="panel focus stack"><h2><RotateCcw className="mint"/>{pending.length} kelimenin tekrar zamanı geldi</h2><p>FSRS, yanıtlarına göre tekrar aralığını belirler. Yanlış cevap “Tekrar”, ipucu veya 15 saniyeyi aşan doğru cevap “Zor”, diğer doğru cevaplar “İyi” olarak işlenir. “Kolay” için kutuyu işaretleyip ipucusuz 5 saniyeden kısa sürede doğru yanıtla.</p>
<button className="primary" onClick={()=>ui.start(pool.length?'Tekrar':'Ders')}>{pending.length?'Tekrara Başla':pool.length?'Erken Pratik Yap':'İlk Derse Başla'}</button>
{weak>0&&<button className="ghost" onClick={()=>ui.start('Zayıf')}>Zayıf Kelimeleri Çalış ({weak})</button>}
<button className="ghost" onClick={()=>ui.start('Bağlam')}>Bağlamda Çalış</button>
{pool.map(w=>{const r=ui.s.cards[w.id];return <button key={w.id} className="listRow" onClick={()=>ui.inspect(w)}><b>{w.en}</b><small>{status(r)}</small><small>{dateLabel(r.card.due)}</small></button>})}</div>}
