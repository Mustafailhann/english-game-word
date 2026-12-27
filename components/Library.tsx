import {useMemo,useState} from 'react'
import {Copy,Download,Plus,Search,Sparkles,Star,Upload,Trash2,Pencil,Bookmark,Flag} from 'lucide-react'
import type {UI} from '@/lib/ui'
import {clean,dateLabel,skills,status,scheduler} from '@/lib/engine'
import {categories,expansionIds, type Word} from '@/data/words'
import {download,exportWords,parseWords,uniqueWords} from '@/lib/storage'
import {GEMINI_YOUTUBE_PROMPT,parseSmartImport} from '@/lib/smart-import'
import {Examples} from './Learn'
import {Modal,Speak,Toggle} from './Atoms'

function SmartImportModal({ui,close}:{ui:UI,close:()=>void}){
  const [text,setText]=useState('')
  const [cat,setCat]=useState('YouTube')
  const [tag,setTag]=useState('YouTube')
  const parsed=useMemo(()=>parseSmartImport(text,{category:cat,tag}),[text,cat,tag])
  const fresh=useMemo(()=>uniqueWords(parsed,ui.words),[parsed,ui.words])
  const duplicates=parsed.length-fresh.length

  async function copyPrompt(){
    try{
      await navigator.clipboard.writeText(GEMINI_YOUTUBE_PROMPT)
      ui.toast('Gemini komutu kopyalandı! YouTube videosuyla birlikte Gemini’ye yapıştır.')
    }catch{
      ui.toast('Panoya kopyalanamadı; metni aşağıdan seçip kopyalayabilirsin.')
    }
  }

  function commit(startNow:boolean){
    if(!fresh.length){ui.toast('Eklenecek yeni kelime bulunamadı.');return}
    ui.update(t=>{
      t.words=[...fresh,...t.words]
      for(const w of fresh){if(!t.hard.includes(w.id))t.hard.push(w.id)}
    })
    ui.toast(`${fresh.length} kelime eklendi${duplicates?`, ${duplicates} tekrar atlandı`:''}.`)
    close()
    if(startNow)ui.start('Kişisel')
  }

  return (
    <Modal title="AI / YouTube’dan Kelime İçe Aktar" close={close}>
      <p>YouTube videosu izlerken Gemini’den çıkardığın kelimeleri (JSON, Markdown tablo, madde listesi veya CSV) buraya yapıştır. Sistem otomatik ayrıştırır.</p>
      <div className="example stack">
        <div className="between wrap">
          <strong>1. Adım · Hazır Gemini komutu</strong>
          <button type="button" className="ghost" onClick={copyPrompt}><Copy size={15}/>Komutu Kopyala</button>
        </div>
        <small>Bu komutu izlediğin YouTube videosunun linkiyle birlikte Gemini’ye yapıştırıp çıktıyı aşağıya al.</small>
      </div>
      <div className="fields">
        <label>Kategori
          <input list="import-cats" value={cat} onChange={e=>setCat(e.target.value)} maxLength={60}/>
          <datalist id="import-cats">
            <option value="YouTube"/>
            {categories.map(c=><option key={c} value={c}/>)}
          </datalist>
        </label>
        <label>Liste / Video etiketi
          <input placeholder="Ör. YouTube · Cloud Audit" value={tag} onChange={e=>setTag(e.target.value)} maxLength={80}/>
        </label>
      </div>
      <label>2. Adım · Gemini çıktısını buraya yapıştır
        <textarea
          rows={7}
          placeholder={'Örnekler:\n- mitigate: azaltmak | We must mitigate the risk. | Riski azaltmalıyız.\nveya Gemini JSON / Markdown tablo çıktısı'}
          value={text}
          onChange={e=>setText(e.target.value)}
        />
      </label>
      {text.trim().length>0&&(
        <div className="stack">
          <small>
            {parsed.length===0
              ?'Henüz kelime algılanamadı. "İngilizce: Türkçe" satırları, tablo veya JSON yapıştır.'
              :`${parsed.length} kelime algılandı · ${fresh.length} yeni eklenecek${duplicates?` (${duplicates} zaten mevcut)`:''}`}
          </small>
          {fresh.slice(0,5).map(w=>(
            <div key={w.id} className="between">
              <b>{w.en}</b>
              <small>{w.tr}</small>
            </div>
          ))}
          {fresh.length>5&&<small>+{fresh.length-5} kelime daha…</small>}
        </div>
      )}
      <div className="row wrap">
        <button type="button" className="primary" disabled={!fresh.length} onClick={()=>commit(true)}>
          <Sparkles size={16}/>Ekle ve Hemen Çalış ({fresh.length})
        </button>
        <button type="button" className="ghost" disabled={!fresh.length} onClick={()=>commit(false)}>
          Sadece Kütüphaneye Ekle
        </button>
      </div>
    </Modal>
  )
}
function Editor({ui,w,close}:{ui:UI,w?:Word,close:()=>void}){
return <Modal title={w?'Kelimeyi Düzenle':'Kelime Ekle'} close={close}><form className="stack" onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget),get=(key:string)=>String(data.get(key)||'').trim()
if(!get('en')||!get('tr')||ui.words.some(a=>clean(a.en)===clean(get('en'))&&a.id!==w?.id)){ui.toast('Kelime aynı veya boş.');return}
const item:Word={...w,id:w?.id??'user-'+crypto.randomUUID(),en:get('en'),tr:get('tr'),cat:get('cat')||'Kişisel',level:w?.level??'Özel',ex:get('ex'),translation:get('translation'),verified:false,source:'Kişisel',tags:get('tags').split(',').map(x=>x.trim()).filter(Boolean)}
ui.update(t=>{t.words=[item,...t.words.filter(x=>x.id!==item.id)]});close();ui.toast('Kelime kaydedildi.')}}>
{([['en','İngilizce'],['tr','Türkçe'],['cat','Kategori'],['ex','Örnek cümle'],['translation','Türkçe çeviri'],['tags','Listeler ve etiketler (virgülle ayır)']] as const).map(([k,label])=><label key={k}>{label}<input required={k==='en'||k==='tr'} name={k} maxLength={k==='ex'||k==='translation'?1200:300} defaultValue={k==='tags'?w?.tags?.join(', '):w?.[k]}/></label>)}<button className="primary">Kaydet</button></form></Modal>}
export function Details({ui,w,close}:{ui:UI,w:Word,close:()=>void}){
const {s,update}=ui,r=s.cards[w.id],[edit,setEdit]=useState(false),[remove,confirm]=useState(false)
if(edit)return <Editor ui={ui} w={w} close={close}/>
if(remove)return <Modal title="Kütüphaneden silinsin mi?" close={close}><p>“{w.en}” çalışma listesinden kaldırılacak. Geçmiş istatistiklerin korunacak.</p><button className="ghost danger" onClick={()=>{update(t=>{t.words=t.words.filter(x=>x.id!==w.id);t.hidden.push(w.id);if(t.lesson?.queue.some(q=>q.id===w.id))t.lesson=null});close()}}>Sil</button></Modal>
return <Modal title={w.en} close={close}><div className="row"><h3>{w.tr}</h3><Speak ui={ui} value={w.en}/><span className="tag">{w.cat}</span></div>
<Examples w={w} ui={ui}/>{w.senses?.map(x=><p key={x.category}>{x.category} · {x.tr}</p>)}
{r&&<div className="stack"><b>{status(r)} · {r.correct} doğru · {r.wrong} yanlış</b><small>Sonraki tekrar {dateLabel(r.card.due)} · Tahmini hatırlama {scheduler.get_retrievability(r.card,new Date())}</small><div className="fields">{skills.map((x,i)=><small key={x}>{x} · {r.skills[i].join('/')}</small>)}</div></div>}
<div className="row wrap">{([['favorite','Favori',Star],['hard','Zor',Flag],['known','Biliyorum',Bookmark]] as const).map(([k,label,I])=><Toggle key={k} active={s[k].includes(w.id)} onClick={()=>update(t=>{t[k]=t[k].includes(w.id)?t[k].filter(x=>x!==w.id):[...t[k],w.id]})}><I size={16}/>{label}</Toggle>)}</div>
<small>{w.source} · {w.verified?'Doğrulandı':'Editör doğrulaması bekliyor'}</small><div className="row wrap"><button className="primary" onClick={()=>ui.start('Kişisel',w)}>Çalış</button><button className="ghost" onClick={()=>setEdit(true)}><Pencil size={16}/>Düzenle</button><button className="icon danger" aria-label="Sil" onClick={()=>confirm(true)}><Trash2 size={18}/></button></div></Modal>}
export function Library({ui}:{ui:UI}){
const {s,words,inspect}=ui,[q,search]=useState(''),[filter,category]=useState(''),[type,change]=useState(''),[add,show]=useState(false),[smartImport,showSmartImport]=useState(false),[limit,more]=useState(40),[tag,list]=useState(''),[collection,setCollection]=useState('')
const cats=Array.from(new Set(words.map(w=>w.cat))),tags=Array.from(new Set(words.flatMap(w=>w.tags??[])))
const visible=words.filter(w=>(!collection||(w.source!=='Kişisel'&&expansionIds.has(w.id)===(collection==='expanded')))&&(!q||w.en.toLowerCase().includes(q.toLowerCase())||w.tr.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')))&&(!filter||w.cat===filter||w.categories?.includes(filter))&&(!tag||w.tags?.includes(tag))&&(!type||(type==='personal'?w.source==='Kişisel':type==='studied'?s.cards[w.id]:s[type as 'favorite'|'known'|'hard'].includes(w.id))))
return <div className="stack"><div className="row wrap"><button className="primary" onClick={()=>show(true)}><Plus size={18}/>Kelime Ekle</button><button className="ghost" onClick={()=>showSmartImport(true)}><Sparkles size={17}/>AI / YouTube’dan İçe Aktar</button><label className="file ghost"><Upload size={17}/>CSV / JSON Yükle<input type="file" accept=".csv,.json" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(f)try{const arr=parseWords(await f.text(),f.name.toLowerCase().endsWith('.json')),fresh=uniqueWords(arr,words);ui.update(t=>{t.words=[...fresh,...t.words]});ui.toast(fresh.length+' eklendi, '+(arr.length-fresh.length)+' tekrar atlandı.')}catch{ui.toast('Dosya okunamadı. en ve tr sütunlarını kontrol et.')}}}/></label><button className="ghost" onClick={()=>download('kelimeler.csv',exportWords(visible))}><Download size={16}/>CSV</button><button className="ghost" onClick={()=>download('kelimeler.json',JSON.stringify(visible))}><Download size={16}/>JSON</button></div>
<div className="panel stack"><div className="filters"><label className="search"><Search size={17}/><input type="search" placeholder="Kelime ara" value={q} onChange={e=>search(e.target.value)}/></label><select aria-label="Kategori" onChange={e=>category(e.target.value)}><option value="">Tüm kategoriler</option>{cats.map(c=><option key={c}>{c}</option>)}</select><select aria-label="Kelime paketi" value={collection} onChange={e=>{setCollection(e.target.value);more(40)}}><option value="">Tüm paketler</option><option value="starter">Başlangıç paketi</option><option value="expanded">Yeni içerik</option></select><select aria-label="Durum" onChange={e=>change(e.target.value)}><option value="">Tüm kelimeler</option><option value="favorite">Favoriler</option><option value="hard">Zor</option><option value="known">Bilinen</option><option value="personal">Kişisel</option><option value="studied">Çalışılan</option></select>{tags.length>0&&<select aria-label="Liste" onChange={e=>list(e.target.value)}><option value="">Tüm listeler</option>{tags.map(t=><option key={t}>{t}</option>)}</select>}</div><small>{visible.length} kelime · Toplu aktarım için en, tr, cat, ex, translation, tags sütunlarını kullan.</small>
{visible.length===0&&<p>Bu filtrelerle eşleşen kelime yok.</p>}
<div>{visible.slice(0,limit).map(w=><button className="listRow" key={w.id} onClick={()=>inspect(w)}><b>{w.en}{s.favorite.includes(w.id)&&' ★'}</b><span>{w.tr}</span><small>{w.cat}</small></button>)}</div>{visible.length>limit&&<button className="ghost" onClick={()=>more(limit+40)}>Daha Fazla Göster</button>}</div>
{add&&<Editor ui={ui} close={()=>show(false)}/>}{smartImport&&<SmartImportModal ui={ui} close={()=>showSmartImport(false)}/>}</div>}
