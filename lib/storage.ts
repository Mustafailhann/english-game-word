import {z} from 'zod'
import Papa from 'papaparse'
import {type State,clean,vocabulary} from './engine'
import type {Word} from '../data/words'
import { localProgress, openProgressDB } from './local-progress'

export const profileDB = openProgressDB()
const progress = localProgress(profileDB, () => {
  try { return typeof window === 'undefined' ? null : window.localStorage }
  catch { return null }
}, globalThis.crypto.randomUUID(), restore)

export const { read, readCommitted, save, flushed, recoveryCopies } = progress
const text=z.string().trim().min(1).max(300),id=text.regex(/^(word-|user-)[^/]+$/),nat=z.number().int().nonnegative().finite()
const word=z.object({id,en:text,tr:text,cat:text,ex:z.string(),translation:z.string(),source:text,verified:z.boolean(),level:text,tags:z.array(text).optional(),collocations:z.array(text).optional(),hint:z.string().optional(),technical:z.string().optional(),technicalTr:z.string().optional(),categories:z.array(text).optional(),senses:z.array(z.object({tr:text,category:text})).optional()}).passthrough()
const dictionary=<T extends z.ZodTypeAny>(v:T)=>z.record(z.string().refine(k=>!['__proto__','prototype','constructor'].includes(k)),v)
const time=z.coerce.date()
const card=z.object({card:z.object({due:time,last_review:time.optional(),reps:nat,lapses:nat,difficulty:z.number(),stability:z.number().nonnegative(),scheduled_days:nat,elapsed_days:nat,learning_steps:nat,state:nat.max(3)}),first:nat,correct:nat,wrong:nat,ms:nat,hints:nat,skills:z.array(z.tuple([nat,nat])).length(6),lastBad:z.boolean()})
const state=z.object({version:z.literal(1),created:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),setup:z.boolean(),prefs:z.object({name:text,level:text,minutes:nat.min(1).max(240),target:nat.min(1).max(100),accent:z.enum(['en-US','en-GB']),career:text,interests:z.array(text),purpose:text,remind:z.boolean(),sound:z.boolean(),dark:z.boolean(),speed:z.number().min(.5).max(1.25)}),days:z.record(z.string().regex(/^\d{4}-\d{2}-\d{2}$/),z.object({words:nat,review:nat,games:nat,cases:nat,listens:nat,correct:nat,attempts:nat,ms:nat,seconds:nat,xp:nat,technical:nat,missed:z.array(id).optional(),recovered:z.array(id).optional(),strandSec:z.object({girdi:nat.optional(),cikti:nat.optional(),dil:nat.optional(),akicilik:nat.optional()}).optional()})),cards:z.record(id,card),xp:nat,coins:nat,gems:nat,paid:dictionary(nat),words:z.array(word),hidden:z.array(id),favorite:z.array(id),hard:z.array(id),known:z.array(id),cases:dictionary(nat),lesson:z.object({feedback:z.object({ok:z.boolean(),expected:text,detail:text}).optional(),queue:z.array(z.object({id,mode:nat.max(4)})),index:nat,correct:nat,origin:text,initial:nat}).nullable(),lessons:nat,bests:dictionary(nat),notes:dictionary(z.string()),placement:dictionary(nat),inventory:z.array(text),equipped:z.string(),equippedPin:text.optional(),caseDraft:z.object({id:nat.max(14),index:nat.max(3),score:nat.max(3)}).optional(),examErrors:z.array(text).optional()})
export function restore(raw:string):State{const s=state.parse(JSON.parse(raw)) as State;const words=vocabulary(s);if(s.xp!==Object.values(s.paid).reduce((sum,v)=>sum+v,0)||new Set(words.map(w=>w.id)).size!==words.length||s.lesson&&(s.lesson.index>s.lesson.queue.length||s.lesson.queue.some(q=>!words.some(w=>w.id===q.id))))throw Error('Geçersiz ders');return s}
export function download(filename:string,raw:string){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:filename.endsWith('csv')?'text/csv;charset=utf-8':'application/json'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
export const exportWords=(arr:Word[])=>'\ufeff'+Papa.unparse(arr.map(({en,tr,cat,ex,translation,tags})=>({en,tr,cat,ex,translation,tags:tags?.join(';')??''})),{escapeFormulae:true})
export function parseWords(raw:string,json=false){
const rows=json?JSON.parse(raw):Papa.parse(raw.trim(),{header:true,skipEmptyLines:'greedy'}).data
if(!Array.isArray(rows)||!rows.length||rows.length>10000)throw Error('Listeyi kontrol et.')
return rows.map(v=>{if(!v||typeof v!=='object')throw Error('Satır okunamadı.');return word.parse({id:'user-'+crypto.randomUUID(),en:v.en,tr:v.tr,cat:v.cat||'Kişisel',level:'Özel',ex:v.ex||'',translation:v.translation||'',source:'Kişisel',verified:false,tags:Array.isArray(v.tags)?v.tags:String(v.tags||'').split(';').map(t=>t.trim()).filter(Boolean)}) as Word})}
export function uniqueWords(arr:Word[],all:Word[]){const used=new Set(all.map(w=>clean(w.en)));return arr.filter(w=>{if(used.has(clean(w.en)))return false;used.add(clean(w.en));return true})}
