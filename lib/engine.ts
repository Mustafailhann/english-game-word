import {createEmptyCard,fsrs,Rating,type Card} from 'ts-fsrs'
import {categories,expansionIds,seed,type Word} from '../data/words'
import {findTerm} from './term'
export const skills=['Tanıma','Hatırlama','Dinleme','Yazma','Cümle kurma','Telaffuz']
export const ranks=['IT Intern','Junior IT Specialist','Network Technician','Network Specialist','Security Analyst','Cyber Security Specialist','Junior IT Auditor','IT Auditor','Senior IT Auditor','Audit Manager','Chief Information Security Auditor']
export const chapters=['Foundation City','Business District','Technology Campus','Network Operations Center','Cyber Defense Center','Banking Technology Center','IT Audit Academy','Governance & Compliance','Professional IT Auditor']
export const chapterCats=[0,1,2,3,4,6,5,5,1]
export const scheduler=fsrs({enable_fuzz:true})
export const day=(at=Date.now())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(at)
export const offset=(d:string,n:number)=>day(Date.parse(d)+n*86400000)
export const dateLabel=(date:number|Date)=>new Date(date).toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Istanbul'})
export const count=(xs:number[])=>xs.reduce((a,b)=>a+b,0)
export const ratio=(v:number,t:number)=>t?Math.round(100*v/t):0
export const shuffle=<T,>(items:T[])=>{const arr=items.slice();for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
export const clean=(s:string)=>s.trim().toLowerCase().normalize('NFC').replace(/[.!?,]+$/,'').replace(/\s+/g,' ')
export const defaults={name:'Mustafa',level:'A1–A2',minutes:30,target:10,accent:'en-US',career:'IT Audit',purpose:'Mesleki gelişim',interests:['Network','Siber Güvenlik'],remind:true,sound:true,dark:true,speed:1}
export type Preferences=typeof defaults
export type RecordCard={card:Card,first:number,correct:number,wrong:number,ms:number,hints:number,skills:number[][],lastBad:boolean}
export type StrandKey = 'girdi' | 'cikti' | 'dil' | 'akicilik'
type ReviewDay = { missed?: string[]; recovered?: string[]; strandSec?: Partial<Record<StrandKey, number>> }
export type AnswerOptions = { fromGame?: boolean; chanceGame?: boolean; isIntroCheck?: boolean }
export const blankDay=(): ReviewDay & Record<'words'|'review'|'games'|'cases'|'listens'|'correct'|'attempts'|'ms'|'seconds'|'xp'|'technical',number> => ({words:0,review:0,games:0,cases:0,listens:0,correct:0,attempts:0,ms:0,seconds:0,xp:0,technical:0})
type Lesson={feedback?:{ok:boolean,expected:string,detail:string},queue:{id:string,mode:number}[],index:number,correct:number,origin:string,initial:number}
export type State={version:1,created?:string,setup:boolean,prefs:Preferences,cards:Record<string,RecordCard>,days:Record<string,ReturnType<typeof blankDay>>,xp:number,coins:number,gems:number,paid:Record<string,number>,words:Word[],hidden:string[],favorite:string[],hard:string[],known:string[],cases:Record<string,number>,lesson:Lesson|null,lessons:number,bests:Record<string,number>,notes:Record<string,string>,placement:Record<string,number>,inventory:string[],equipped:string,equippedPin?:string,caseDraft?:{id:number,index:number,score:number},examErrors?:string[]}
export function initial():State{return {version:1,created:day(),setup:false,prefs:{...defaults},days:{},xp:0,coins:0,gems:0,paid:{},cards:{},words:[],hidden:[],favorite:[],hard:[],known:[],cases:{},lesson:null,lessons:0,bests:{},notes:{},placement:{},inventory:[],equipped:''}}
export type Update=(recipe:(s:State)=>void)=>void
export function vocabulary(s: State) {
  if (!s.words.length && !s.hidden.length) return seed
  const excluded = new Set([...s.hidden, ...s.words.map(word => word.id)])
  const personalTerms = new Set(s.words.map(word => clean(word.en)))
  // A new built-in entry may match a personal card created before this release.
  // Keep existing references valid, including a lesson that is still in progress.
  const referenced = new Set([
    ...Object.keys(s.cards), ...s.favorite, ...s.hard, ...s.known,
    ...(s.lesson?.queue.map(entry => entry.id) ?? []),
  ])
  return [...s.words, ...seed.filter(word => !excluded.has(word.id) && (
    !expansionIds.has(word.id) || !personalTerms.has(clean(word.en)) || referenced.has(word.id)
  ))]
}
export const level=(s:State)=>Math.min(60,1+Math.floor(s.xp/500))
export const rank=(s:State)=>ranks[Math.min(10,Math.floor((level(s)-1)/5))]
export const chapter=(s:State)=>Math.min(8,Math.floor(s.lessons/10))
export const today=(s:State,d=day())=>s.days[d]??blankDay()
function stats(s:State,d=day()){return s.days[d]??=blankDay()}
export function track(s:State,seconds:number,strand?:StrandKey){
  const a=stats(s)
  a.seconds+=seconds
  if(strand){
    a.strandSec??={}
    a.strandSec[strand]=(a.strandSec[strand]??0)+seconds
  }
}
export function grant(s:State,key:string,xp:number,coins=0,gems=0,d=day()){
if(Object.hasOwn(s.paid,key))return false
s.paid[key]=xp;s.xp+=xp;s.coins+=coins;s.gems+=gems;stats(s,d).xp+=xp;return true}
export function streaks(s:State,d=day()){
const dates=Object.keys(s.days).filter(k=>s.days[k].attempts||s.days[k].xp||s.days[k].games||s.days[k].cases).sort()
let best=0,run=0,prev=''
for(const k of dates){run=prev&&offset(prev,1)===k?run+1:1;best=Math.max(best,run);prev=k}
return {best,current:prev===d||prev===offset(d,-1)?run:0}}
export const due=(r:RecordCard,at=Date.now())=>new Date(r.card.due).getTime()<=at
export function status(r?:RecordCard){if(!r)return 'Yeni';if(r.lastBad||r.wrong>r.correct)return 'Pratik gerekli';if(r.card.stability>=21&&[0,1,3].every(i=>r.skills[i][0]>=2&&r.skills[i][0]/r.skills[i][1]>=.8))return 'Öğrenildi';return r.card.state===2?'Tekrarda':'Öğreniliyor'}
export function grade(ok:boolean,hint:boolean,ms:number,easy=false){return !ok?Rating.Again:hint||ms>15000?Rating.Hard:easy&&ms<5000?Rating.Easy:Rating.Good}
export function answer(s:State,w:Word,skill:number,ok:boolean,hint:boolean,ms:number,at=Date.now(),easy=false,options?:AnswerOptions){
const d=day(at),a=stats(s,d),prev=s.cards[w.id],fresh=!prev,scheduled=prev&&due(prev,at)
const r:RecordCard=prev??{card:createEmptyCard(new Date(at)),first:at,correct:0,wrong:0,ms:0,hints:0,skills:skills.map(()=>[0,0]),lastBad:false}
let value=grade(ok,hint,ms,easy)
// Immediate intro check reads from working memory: cap at Hard so delayed retrieval earns Good.
if(ok&&options?.isIntroCheck&&value>Rating.Hard)value=Rating.Hard
// Receptive recognition alone cannot push an unproduced card indefinitely; require productive recall.
if(ok&&skill===0&&prev&&prev.card.stability>=7&&(prev.skills[3][0]+prev.skills[4][0])<2&&value>Rating.Hard)value=Rating.Hard
// Chance/matching mini-games and early game cramming should not inflate FSRS stability on correct answers,
// while lapses (!ok) are always fed into FSRS so forgetting is properly scheduled.
const skipFsrsAdvance=Boolean(ok&&prev&&options?.fromGame&&(options.chanceGame||!scheduled))
if(!skipFsrsAdvance)r.card=scheduler.next(r.card,new Date(at),value).card
r.skills[skill][1]++;r.skills[skill][0]+=Number(ok);r.ms+=ms;r.hints+=Number(hint);r.correct+=Number(ok);r.wrong+=Number(!ok);r.lastBad=!ok
s.cards[w.id]=r;a.attempts++;a.correct+=Number(ok);a.ms+=ms
if(!ok){
  const missed=a.missed??=[]
  if(!missed.includes(w.id))missed.push(w.id)
}else if(today(s,offset(d,-1)).missed?.includes(w.id)){
  const recovered=a.recovered??=[]
  if(!recovered.includes(w.id))recovered.push(w.id)
}
if(fresh){a.words++;if(categories.slice(2).includes(w.cat))a.technical++;grant(s,'new:'+w.id,5,1,0,d)}
if(scheduled&&!skipFsrsAdvance)a.review++
if(ok){if(skill===2)a.listens++
grant(s,[d,w.id,skill].join(':'),skill===2?20:scheduled||skill===3&&!hint?15:10,2,0,d)}
return value}
export function studyPool(s:State,words:Word[],at=Date.now()){
const priority=(w:Word)=>{const r=s.cards[w.id]
if(r)return (due(r,at)?10000:0)+(s.hard.includes(w.id)||r.lastBad?1000:0)+Math.min(90,r.wrong*3)+30-r.skills.filter(x=>x[0]>0).length
return s.hard.includes(w.id)?900:0}
return words.filter(w=>!s.known.includes(w.id)).sort((a,b)=>priority(b)-priority(a))}
/**
 * How urgently a studied card needs remedial practice, from 0 (fine) to about 1.1.
 * Combines the error rate, the FSRS recall probability, the last answer and the "hard" flag.
 */
export function weakness(s: State, w: Word, at = Date.now()) {
  const r = s.cards[w.id]
  if (!r || s.known.includes(w.id)) return 0
  const accuracy = (r.correct + 1) / (r.correct + r.wrong + 2)
  const recall = scheduler.get_retrievability(r.card, new Date(at), false)
  if (!r.wrong && !r.lastBad && recall >= 0.8) return 0
  return (1 - accuracy) * 0.5 + (1 - recall) * 0.3 + (r.lastBad ? 0.2 : 0) + (s.hard.includes(w.id) ? 0.1 : 0)
}
/** Studied words that need remedial practice, weakest first. */
export function weakWords(s: State, words: Word[], at = Date.now()) {
  return words
    .map(w => ({ w, score: weakness(s, w, at) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(x => x.w)
}
/** Pick the richest example sentence containing the exact term for contextual fill-in-the-blank practice. */
export function contextExample(w: Word): { text: string; tr: string } | null {
  if (w.technical && findTerm(w.technical, w.en) >= 0) return { text: w.technical, tr: w.technicalTr || w.translation }
  if (w.ex && findTerm(w.ex, w.en) >= 0) return { text: w.ex, tr: w.translation }
  return null
}
export function newLesson(s:State,words:Word[],origin='Ders',one?:Word){
const pool=studyPool(s,words),cat=categories[chapterCats[chapter(s)]]
const missed=new Set(today(s,offset(day(),-1)).missed??[])
const recovered=new Set(today(s).recovered??[])
const reviewPool=pool.filter(w=>s.cards[w.id]).sort((a,b)=>
  Number(missed.has(b.id)&&!recovered.has(b.id))-Number(missed.has(a.id)&&!recovered.has(a.id))
)
const fresh=pool.filter(w=>!s.cards[w.id])
const domains=[...new Set([s.prefs.career,...s.prefs.interests])]
const preferred=domains[s.lessons%domains.length]
const relevant=fresh.filter(w=>domains.includes(w.cat)).sort((a,b)=>Number(b.cat===preferred)-Number(a.cat===preferred))
const core=fresh.filter(w=>w.cat===cat)
const priority=pool.filter(w=>s.cards[w.id]&&(due(s.cards[w.id])||s.cards[w.id].lastBad||s.hard.includes(w.id)))
const size=Math.min(s.prefs.minutes<=10?3:5,s.prefs.target)
const pickDistinct=(items:Word[])=>{
const seen=new Set<string>()
return items.filter(w=>{if(!w.ex)return true;if(seen.has(w.ex))return false;seen.add(w.ex);return true})
}
const daily=pickDistinct(core)
const focus=fresh.filter(w=>s.words.includes(w)||s.hard.includes(w.id))
const newBatch=[...new Set([...focus.slice(0,1),...daily.slice(0,2),...relevant.slice(0,1),...daily.slice(2,5),...fresh])]
const contextPool=pickDistinct(pool.filter(w=>contextExample(w)!==null)).sort((a,b)=>Number(Boolean(b.technical))-Number(Boolean(a.technical)))
const personalPool=pool.filter(w=>w.source==='Kişisel')
const audioPool=pickDistinct(pool)
const picks=one?[one]:origin==='Tekrar'?reviewPool.slice(0,5):origin==='Zayıf'?weakWords(s,pool).slice(0,size):origin==='Bağlam'?contextPool.slice(0,size):origin==='Dinleme'?audioPool.slice(0,size):origin==='Kişisel'?personalPool.slice(0,size):origin==='Yeni'?newBatch.slice(0,size):origin!=='Ders'?[...new Set([...priority,...fresh,...pool])].filter(w=>w.cat===origin).slice(0,size):[...new Set([...priority.slice(0,Math.max(1,size-2)),...newBatch,...pool])].slice(0,size)
if(!picks.length)return false
const queue=picks.map(w=>{
if(origin==='Bağlam')return {id:w.id,mode:4}
if(origin==='Dinleme')return {id:w.id,mode:2}
const card=s.cards[w.id]
if(!card||!card.skills[0][0])return {id:w.id,mode:0}
const modes=contextExample(w)?[0,1,3,4]:[0,1,3]
const weak=modes.map(mode=>{const [right,total]=card.skills[mode];return {mode,score:(right+0.5)/(total+1)}}).sort((a,b)=>a.score-b.score)
return {id:w.id,mode:weak[0].mode}
})
if(!one&&origin!=='Bağlam'&&origin!=='Dinleme'&&picks.length>1)queue.push(...picks.map((w,i)=>({id:w.id,mode:queue[i].mode===3?1:queue[i].mode===1?3:1})))
s.lesson={queue,index:0,correct:0,origin,initial:s.xp};return true}
export function advance(s:State,ok:boolean,skip=false){
const l=s.lesson;if(!l)return
const q=l.queue[l.index]
if(skip){if(!s.known.includes(q.id))s.known.push(q.id);l.queue=l.queue.filter((x,i)=>i<=l.index||x.id!==q.id)}
if(ok)l.correct++
if(!ok&&!skip&&l.queue.length-l.index>=1&&l.queue.filter(x=>x.id===q.id).length<3&&!l.queue.slice(l.index+1).some(x=>x.id===q.id))l.queue.push({...q})
l.index++
if(l.index===l.queue.length&&l.correct>0&&['Ders','Yeni'].includes(l.origin)&&s.lessons<90){s.lessons++;if(s.lessons%10===0)grant(s,'chapter:'+s.lessons,100,50,1)}}
export function choices(word: Word, words: Word[], reverse = false, n = 4) {
  const field = reverse ? 'en' : 'tr'
  const correct = word[field]
  const wordKey = clean(word.en)
  const meaningKey = clean(word.tr)
  const candidates = shuffle(words)
  const options = [correct]
  const chosen = new Set([clean(correct)])
  // Prefer the topic's own terms. Fall back to the rest only if there are too few.
  for (const sameCategory of [true, false]) {
    for (const other of candidates) {
      if (options.length >= n) return shuffle(options)
      if ((other.cat === word.cat) !== sameCategory || other.id === word.id) continue
      const option = other[field]
      const key = clean(option)
      if (chosen.has(key) || clean(other.en) === wordKey || clean(other.tr) === meaningKey) continue
      options.push(option)
      chosen.add(key)
    }
  }
  return shuffle(options)
}
export function quests(s:State,d=day()){
  const a=today(s,d)
  const y=today(s,offset(d,-1))
  const target=Math.min(s.prefs.target,s.prefs.minutes<=10?5:s.prefs.minutes<=20?8:s.prefs.target)
  const missed=(y.missed??[]).filter(id=>!s.known.includes(id)&&!s.hidden.includes(id))
  const count=Math.min(missed.length,5)
  const reviews=y.attempts>0&&y.correct/y.attempts<.75
  const second = count
    ? {title:'Dünkü '+count+' hatalı kelimeyi düzelt',value:a.recovered?.filter(id=>missed.includes(id)).length??0,max:count,icon:4,to:'Tekrar'}
    : reviews
      ? {title:'5 doğru cevap ver',value:a.correct,max:5,icon:4,to:'Tekrar'}
      : {title:'1 mini oyun oyna',value:a.games,max:1,icon:2,to:'games'}
  const third = y.cases > 0 && y.listens === 0
    ? {title:'1 dinleme alıştırmasını tamamla',value:a.listens,max:1,icon:1,to:'practice'}
    : {title:'1 denetim senaryosu tamamla',value:a.cases,max:1,icon:5,to:'cases'}
  const list=[
    {title:target+' yeni kelime öğren',value:a.words,max:target,icon:0,to:'Yeni'},
    second,
    third,
  ]
  return list.map(q=>({...q,key:d+':quest:'+q.to,done:q.value>=q.max}))
}
export function claim(s:State,key:string,d=day()){
const all=quests(s,d);if(all.some(q=>q.key===key&&q.done))grant(s,key,100,10,0,d)
if(key===d+':chest'&&all.every(q=>q.done))grant(s,key,0,50,2,d)}
export function finishGame(s:State,id:string,score:number){stats(s).games++;s.bests[id]=Math.max(score,s.bests[id]||0)}
export function finishCase(s:State,id:number,score:number){s.cases[id]=Math.max(score,s.cases[id]||0);stats(s).cases++;grant(s,'case:'+id,100,15,1);delete s.caseDraft}
