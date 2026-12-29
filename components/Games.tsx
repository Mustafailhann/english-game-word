import {findTerm,maskTerm,sentenceParts} from '@/lib/term'
import {useEffect,useState} from 'react'
import {Timer,Volume2,Undo2} from 'lucide-react'
import {answer,choices,clean,finishGame,shuffle,studyPool} from '@/lib/engine'
import type {Word} from '@/data/words'
import type {UI} from '@/lib/ui'
import {Art,Bar,Result,Toggle} from './Atoms'
import {Feedback} from './Learn'
import {Special,puzzles} from './SpecialGames'
const games=[
['Kelime Eşleştir','İngilizce ve Türkçe çiftleri bul.',4],
['Hız Turu','Süre dolmadan anlamını seç.',8],
['Harf Ustası','Karışık harfleri sırala.',0],
['Dinle ve Seç','Sesi doğru kelimeyle eşleştir.',1],
['Dinle ve Yaz','Duyduğun kelimeyi yaz.',1],
['Cümle Kur','Kelimeleri doğru sıraya diz.',0],
['Hafıza Kartları','Gizli çiftleri hatırla.',4],
['Doğru mu Yanlış mı?','Çevirinin doğruluğuna karar ver.',5],
['Boşluğu Doldur','Eksik kelimeyi yaz.',0],
['Bölüm Rakibi','Beş doğru cevapla dijital rakibi yen.',7],
['Düşen Kelimeler','Kelime yere ulaşmadan anlamını seç.',2],
['Ağ Onarımı','Doğru ağ bileşenlerini seçerek hattı onar.',4],
['Denetim Dedektifi','Kanıtlardan eksik kontrolü bul.',5],
['Olay Müdahalesi','Güvenlik bildirimine uygun adımı seç.',1],
['Kelime Bulmacası','Harf tablosunda gizlenen kelimeyi bul.',0],
] as const
type Round={id:number,deck:Word[],timed:boolean}
export function Games({ui}:{ui:UI}){
const [round,play]=useState<Round>(),[timed,setTime]=useState(false)
const pool=studyPool(ui.s,ui.words),personal=pool.filter(w=>ui.s.cards[w.id]||w.source==='Kişisel')
function start(id:number){const eligible=(w:Word)=>id===14?/^[a-z]{3,8}$/i.test(w.en):id>=11?Object.hasOwn(puzzles[id],w.en):id===5||id===8?findTerm(w.ex,w.en)>=0:id===2?w.en.length<=18:true
const picked=shuffle(personal.filter(eligible).slice(0,24))
const pickedIds=new Set(picked.map(w=>w.id))
const size=[0,6].includes(id)?5:id===1&&timed?40:id===9?10:8
const limit=id===1&&timed||id===9?size:Math.min(size,Math.max([0,6].includes(id)?4:5,picked.length))
const deck: Word[]=[]
const meanings=new Set<string>()
for(const word of [...picked,...pool]){
  if(deck.length>=limit)break
  const meaning=clean(word.tr)
  if(meanings.has(meaning)||!pickedIds.has(word.id)&&!eligible(word))continue
  meanings.add(meaning)
  deck.push(word)
}
if(deck.length<2){ui.toast('Oyun için en az iki uygun kelime gerekiyor.');return}
play({id,deck,timed})}

if(round)return <RoundView r={round} ui={ui} exit={()=>play(undefined)}/>
return <div className="stack"><div className="between wrap"><p>{personal.length?personal.length+' kişisel ve çalışılmış kelime öncelikli.':'İlk turda başlangıç kelimeleri kullanılır.'}</p><div className="row"><Toggle active={!timed} onClick={()=>setTime(false)}>Süresiz</Toggle><Toggle active={timed} onClick={()=>setTime(true)}><Timer size={16}/>60 saniye</Toggle></div></div>
<div className="cardGrid">{games.map(([label,desc,art],id)=><button key={label} className="panel stack gameCard" onClick={()=>start(id)}><Art n={art} size={74}/><h2>{label}</h2><p>{desc}</p><small>{ui.s.bests[id]!==undefined?'Rekorun · '+ui.s.bests[id]+' doğru':'Oyna'}</small></button>)}</div></div>}
function RoundView({r,ui,exit}:{r:Round,ui:UI,exit:()=>void}){
const {id,deck,timed}=r,[time,setTime]=useState(60),[index,move]=useState(0),[score,point]=useState(0),[errors,miss]=useState<Word[]>([]),[end,stop]=useState(false),[feedback,show]=useState<{ok:boolean,expected:string}|null>(null)
const match=id===0||id===6,boss=id===9
function finish(){if(end)return;stop(true);if(index>0)ui.update(t=>finishGame(t,String(id),score))}
useEffect(()=>{if(!timed||end)return;const interval=setInterval(()=>setTime(t=>Math.max(0,t-1)),1000);return()=>clearInterval(interval)},[end,timed])
useEffect(()=>{if(!end&&((time===0)||(match?score===deck.length:!feedback&&(index===deck.length||boss&&score>=5))))finish()
// The final score is read from the render that ends the round.
// eslint-disable-next-line react-hooks/exhaustive-deps
},[time,score,end,match,feedback,index,deck.length,boss])
function submit(w:Word,ok:boolean,ms:number,expected:string){
if(end||feedback)return
const chanceGame=id===0||id===6||id===7
ui.update(t=>answer(t,w,[0,0,3,2,2,4,0,0,3,1,0,1,1,0,3][id],ok,false,ms,Date.now(),false,{fromGame:true,chanceGame}))
if(ok)point(x=>x+1);else miss(xs=>[...xs,w])
move(x=>x+1);if(!match)show({ok,expected})}
if(end)return <Result correct={score} total={index}>{boss&&<h3>{score>=5?'Rakibi yendin!':'Rakip ayakta, bir tur daha dene.'}</h3>}{!!errors.length&&<><b>Pratik yapabileceğin kelimeler</b>{[...new Set(errors)].map(w=><button className="textLink" key={w.id} onClick={()=>ui.inspect(w)}>{w.en} · {w.tr}</button>)}</>}<button className="primary" onClick={exit}>Oyunlara Dön</button><button className="ghost" onClick={()=>ui.go('cases')}>Denetim Senaryoları</button></Result>
return <div className="focus stack"><div className="between"><h2>{games[id][0]}</h2><button className="textLink" onClick={exit}>Turu Bırak</button></div><div className="between"><strong>{score} doğru · {index} yanıt</strong>{timed&&<span className="timer"><Timer size={16}/>{time} sn</span>}</div>
{boss&&<div className="center stack"><Art n={7} size={80}/><strong>Kristal Muhafız · {Math.max(0,5-score)} enerji</strong></div>}<Bar value={boss?5-score:match?score:index} max={boss?5:deck.length} color={boss?'#b989ff':undefined}/>
{match?<Pairs deck={deck} hidden={id===6} submit={submit}/>:feedback?<div className="panel"><Feedback {...feedback} next={()=>show(null)}/></div>:deck[index]&&id>=11?<Special key={index} score={score} id={id} w={deck[index]} submit={submit}/>:deck[index]&&<Question key={index} id={id} w={deck[index]} ui={ui} submit={submit} timed={timed}/>}</div>}
type Submit=(w:Word,ok:boolean,ms:number,expected:string)=>void
function Pairs({deck,hidden,submit}:{deck:Word[],hidden:boolean,submit:Submit}){
const [tiles]=useState(()=>shuffle(deck.flatMap(w=>[{w,v:w.en,en:true},{w,v:w.tr,en:false}]))),[first,pick]=useState(-1),[bad,setBad]=useState(-1),[done,mark]=useState<string[]>([]),[time,start]=useState(Date.now)
function select(i:number){if(first===i||bad>=0||done.includes(tiles[i].w.id))return
if(first<0){pick(i);return}
const a=tiles[first],b=tiles[i],ok=a.w.id===b.w.id
if(!hidden&&a.en===b.en){pick(i);return}
submit(a.w,ok,Date.now()-time,a.w.tr);start(Date.now())
if(ok){mark([...done,a.w.id]);pick(-1)}else{setBad(i);setTimeout(()=>{setBad(-1);pick(-1)},950)}}
return <div className="pairs">{tiles.map(({w,v,en},i)=>{const solved=done.includes(w.id),open=first===i||bad===i||solved||!hidden;return <button className={(solved?'solved':first===i||bad===i?bad>=0?'miss':'selected':'')+(en&&open?' english':'')} disabled={solved} key={i} draggable={!hidden} onDragStart={()=>pick(i)} onDragOver={e=>e.preventDefault()} onDrop={()=>select(i)} onClick={()=>select(i)}>{open?v:'?'}</button>})}</div>}
function Question({id,w,ui,submit,timed}:{id:number,w:Word,ui:UI,submit:Submit,timed:boolean}){
const listen=id===3||id===4,build=id===2||id===5,gap=id===8,truth=id===7,reverse=id===9||id===3
const expected=id===5?w.ex:id===2||id===4||gap||reverse?w.en:w.tr
const [start]=useState(Date.now),[opts]=useState(()=>choices(w,ui.words,reverse)),[claim]=useState(()=>Math.random()>.5?w.tr:opts.find(x=>x!==w.tr)!),[parts]=useState(()=>shuffle(id===5?sentenceParts(w.ex):Array.from(w.en))),[picks,setPicks]=useState<number[]>([]),[v,write]=useState('')
const value=build?picks.map(i=>parts[i]).join(id===5?' ':''):v
function check(x:string){submit(w,truth?(x==='Doğru')===(claim===w.tr):clean(x)===clean(expected),Date.now()-start,w.en+' · '+w.tr+(id===5?' — '+w.ex:''))}
const [speak]=useState(()=>ui.speak)
useEffect(()=>{if(listen)speak(w.en)},[listen,speak,w.en])
return <div className="panel stack center gameQuestion">
{listen?<button className="primary" onClick={()=>ui.speak(w.en)}><Volume2/>Tekrar Dinle</button>:<div className={id===10?'fallBox':''}><h2 className={id===10?(timed?'fall':'float'):''} onAnimationEnd={()=>{if(timed&&id===10)check('')}}>{gap?maskTerm(w.ex,w.en):truth?w.en+' = '+claim:id===2||id===9?w.tr:id===5?w.translation:w.en}</h2></div>}
{build?<><div className="row wrap"><b>{value||'Parçaları sırayla seç'}</b><button className="icon" aria-label="Geri al" onClick={()=>setPicks(picks.slice(0,-1))}><Undo2/></button></div><div className="row wrap center">{parts.map((part,i)=><button key={i} className="ghost" disabled={picks.includes(i)} onClick={()=>setPicks([...picks,i])}>{part===' '?'␣':part}</button>)}</div><button className="primary" disabled={!picks.length} onClick={()=>check(value)}>Kontrol Et</button></>:gap||id===4?<form className="stack" onSubmit={e=>{e.preventDefault();check(value)}}><input placeholder="İngilizce yaz" value={v} onChange={e=>write(e.target.value)} autoComplete="off"/><button className="primary">Kontrol Et</button></form>:<div className="options">{(truth?['Doğru','Yanlış']:opts).map(x=><button key={x} onClick={()=>check(x)}>{x}</button>)}</div>}{listen&&<button className="textLink" onClick={()=>ui.toast('Dinlenecek kelime · '+w.en)}>Sesi duyamıyorum</button>}</div>}
