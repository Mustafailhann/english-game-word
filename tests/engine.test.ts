import 'fake-indexeddb/auto'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {seed,starter,categories} from '../data/words'
import {answer,advance,day,due,initial,level,newLesson,claim,finishCase,finishGame,quests,grade,streaks,status,studyPool,today,choices} from '../lib/engine'
import {exportWords,parseWords,read,restore,save,uniqueWords} from '../lib/storage'
const at=Date.parse('2026-12-23T20:59:59Z')
test('500 özgün kart, dağılım ve cümle kapsamı',()=>{
assert.equal(starter.length,500);assert.equal(new Set(starter.map(w=>w.id)).size,500)
assert.deepEqual(categories.map(c=>starter.filter(w=>w.cat===c).length),[200,50,50,60,60,60,20])
for(const w of seed){assert.ok(w.ex.toLowerCase().includes(w.en.toLowerCase())&&w.tr&&w.translation);assert.equal(new Set(choices(w,seed)).size,4)}})
test('İstanbul gece yarısında görevler sıfırlanır, seri korunur',()=>{const s=initial();assert.equal(day(at),'2026-12-23');assert.equal(day(at+1000),'2026-12-24')
answer(s,seed[0],0,true,false,900,at);assert.equal(today(s,day(at+1000)).words,0);answer(s,seed[1],0,true,false,900,at+1200);assert.deepEqual(streaks(s,day(at+1200)),{current:2,best:2})})
test('FSRS zamanlama, ipucu ve beceri ayrımı',()=>{const s=initial(),w=seed[0];answer(s,w,0,false,false,1000,at);const card=s.cards[w.id];assert.equal(card.card.reps,1);assert.ok(!due(card,at));assert.ok(due(card,at+60001));assert.equal(grade(true,true,1000),2);assert.equal(grade(true,false,16000),2);assert.equal(grade(true,false,1000),3);assert.equal(grade(true,false,4000,true),4);answer(s,w,0,true,false,900,at+65000);assert.equal(status(card)==='Öğrenildi',false);assert.deepEqual(card.skills[3],[0,0]);assert.equal(studyPool(s,seed,at+86400000)[0].id,w.id)})
test('XP, görev ödülü ve sandık tekil',()=>{const s=initial();for(let i=0;i<10;i++){answer(s,seed[i],0,true,false,1200);answer(s,seed[i],0,true,false,1200)}
assert.equal(s.xp,150);finishCase(s,0,3);finishCase(s,0,4);finishGame(s,'0',5);for(const q of quests(s)){claim(s,q.key);claim(s,q.key)}assert.equal(s.xp,550);assert.equal(level(s),2);claim(s,day()+':chest');claim(s,day()+':chest');assert.equal(s.gems,3)})
test('Ders, bilinen kelime ve kayıt devamı',()=>{const s=initial();newLesson(s,seed);const id=s.lesson!.queue[0].id;advance(s,false,true);assert.ok(s.known.includes(id));assert.ok(!s.lesson!.queue.slice(1).some(q=>q.id===id));while(s.lesson!.index<s.lesson!.queue.length)advance(s,true);assert.equal(s.lessons,1)})
test('CSV ve JSON toplu alım, tırnak ve tekrar',()=>{const item={...seed[0],tr:'sabah, "erken"',tags:['a','b']};const arr=parseWords(exportWords([item]));assert.equal(arr[0].tr,item.tr);assert.deepEqual(arr[0].tags,item.tags);assert.equal(parseWords(JSON.stringify([item]),true)[0].en,item.en);assert.equal(uniqueWords(arr,seed).length,0);assert.throws(()=>parseWords('abc,def\n1,2'))})
test('IndexedDB entegrasyonu, yedek dönüşü ve bozuk kayıt reddi',async()=>{const s=initial();newLesson(s,seed);answer(s,seed[0],0,true,false,800);advance(s,true);await save(s);const saved=await read();const recovered=restore(JSON.stringify(saved));assert.deepEqual(recovered,s);assert.throws(()=>restore('{"version":1}'));assert.throws(()=>restore(JSON.stringify({...s,xp:-1})));answer(recovered,seed[0],1,true,false,950);assert.equal(recovered.cards[seed[0].id].card.reps,2)})
import {cases} from '../data/cases'
test('15 vakada dört aşama, farklı seçenekler ve sözlük bağlantıları',()=>{
assert.equal(cases.length,15)
for(const c of cases){assert.equal(c.questions.length,4);for(const q of c.questions){assert.equal(q.length,6);assert.equal(new Set(q.slice(1,5)).size,4)}
for(const en of c.vocab)assert.ok(seed.some(w=>w.en===en),en)}})
test('kişisel ders farklı örneklerden oluşur, her yeni kart geri çağrılır',()=>{
const s=initial();newLesson(s,seed)
const first=s.lesson!.queue.slice(0,5).map(q=>seed.find(w=>w.id===q.id)!)
assert.equal(new Set(first.map(w=>w.ex)).size,5)
assert.ok(first.some(w=>w.cat==='IT Audit'))
for(const w of first){assert.deepEqual(s.lesson!.queue.filter(q=>q.id===w.id).map(q=>q.mode),[0,1])}
s.prefs.minutes=5;newLesson(s,seed);assert.equal(s.lesson!.queue.length,6)
})
import {readings} from '../data/readings'
test('on altı metinde 80 anlama ve 16 ana fikir sorusu',()=>{
assert.equal(readings.length,16)
for(const r of readings){
assert.equal(r.questions.length,6)
for(const q of r.questions)assert.equal(new Set(q.slice(1)).size,3)
for(const en of r.terms)assert.ok(seed.some(w=>w.en===en))
}})
import { academies } from '../data/academy'
import { examErrorsToIds, examQuestions, filterExam } from '../data/exams'

test('akademi derslerinin kelimeleri kütüphaneye bağlıdır', () => {
  const lessons = academies.flatMap(a => a.lessons)
  assert.equal(new Set(lessons.map(lesson => lesson.id)).size, 9)
  for (const lesson of lessons) {
    assert.equal(new Set([lesson.answer, ...lesson.distractors]).size, 4)
    for (const term of lesson.vocabulary) assert.ok(seed.some(word => word.en === term), term)
  }
})

test('48 sınav sorusu, dört zorluk, tekil seçenekler ve eski hata defteri', () => {
  assert.equal(examQuestions.length, 48)
  assert.equal(new Set(examQuestions.map(q => q.id)).size, 48)
  assert.equal(new Set(examQuestions.map(q => q.difficulty)).size, 4)
  assert.equal(new Set(examQuestions.map(q => q.category)).size, 13)
  for (const q of examQuestions) {
    assert.ok([4, 5].includes(q.choices.length))
    assert.equal(new Set(q.choices).size, q.choices.length)
  }
  const state = initial()
  state.examErrors = [examQuestions[0].prompt, examQuestions[0].id, 'duplicate']
  assert.deepEqual(examErrorsToIds(restore(JSON.stringify(state)).examErrors!), ['starter-1', 'duplicate'])
  assert.deepEqual(filterExam('SQL', 'Uzman').map(q => q.id), ['duplicate'])
})

test('dünkü hatalar için farklı kelimeler sayılır ve yedekte korunur', () => {
  const s = initial()
  s.prefs.minutes = 10
  answer(s, seed[1], 0, false, false, 900, at)
  answer(s, seed[2], 0, false, false, 900, at)
  const nextDay = day(at + 1200)
  assert.equal(quests(s, nextDay)[0].max, 5)
  assert.equal(quests(s, nextDay)[1].max, 2)
  answer(s, seed[1], 0, true, false, 900, at + 1200)
  answer(s, seed[1], 1, true, false, 900, at + 9000)
  assert.equal(quests(s, nextDay)[1].value, 1)
  const recovered = restore(JSON.stringify(s))
  assert.equal(quests(recovered, nextDay)[1].value, 1)
  answer(recovered, seed[2], 0, true, false, 900, at + 12000)
  assert.equal(quests(recovered, nextDay)[1].done, true)
})
