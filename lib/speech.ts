// Web Speech first, then local, indexed MP3 clips for devices with no English voice.
type Pack={bytes:ArrayBuffer,index:Record<string,[number,number]>,offset:number}
const packs=new Map<string,Promise<Pack>>()
let player:HTMLAudioElement|undefined,src='',sequence=0,stepTimer:ReturnType<typeof setTimeout>|undefined
function pack(locale:string){
const url='/'+locale.toLowerCase()+'.bin'
if(!packs.has(url))packs.set(url,fetch(url).then(async res=>{
if(!res.ok)throw new Error('Ses paketi bulunamadı')
const bytes=await res.arrayBuffer(),n=new DataView(bytes).getUint32(0,true)
return {bytes,index:JSON.parse(new TextDecoder().decode(bytes.slice(4,4+n))),offset:n+4}
}).catch(e=>{packs.delete(url);throw e}))
return packs.get(url)!
}
export function stopVoice(){
sequence++
if(stepTimer){clearTimeout(stepTimer);stepTimer=undefined}
window.speechSynthesis?.cancel()
player?.pause()
if(src){URL.revokeObjectURL(src);src=''}
}
export function pronounce(text:string,lang:string,rate:number,notify:(s:string)=>void){
stopVoice()
const current=sequence
const local=async()=>{
if(sequence!==current)return
try{
const {index,bytes,offset}=await pack(lang)
if(sequence!==current)return
if(!Object.hasOwn(index,text))throw new Error('Bu metin ses paketinde yok')
const [start,len]=index[text]
src=URL.createObjectURL(new Blob([bytes.slice(start+offset,start+offset+len)],{type:'audio/mpeg'}))
player=new Audio(src)
player.preservesPitch=true
player.playbackRate=rate
await player.play()
}catch{if(sequence===current)notify('Ses açılamadı. Ses düğmesine dokun veya cihazındaki İngilizce sesi kontrol et.')}
}
if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){void local();return}
const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().replace('_','-')===lang.toLowerCase()&&v.localService)
if(!voice&&(!navigator.onLine||speechSynthesis.getVoices().length===0)){void local();return}
const u=new SpeechSynthesisUtterance(text)
u.lang=lang;u.rate=rate;if(voice)u.voice=voice
u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))void local()}
speechSynthesis.speak(u)
}

/**
 * Speak a sentence word-by-word (or short chunks) with explicit pauses between words
 * so adjacent English sounds never blur together when practicing listening.
 */
export function pronounceWordByWord(text:string,lang:string,notify:(s:string)=>void,onWord?:(index:number)=>void){
  stopVoice()
  const current=sequence
  const words=text.trim().split(/\s+/).filter(Boolean)
  if(!words.length)return

  const speakIndex=(i:number)=>{
    if(sequence!==current)return
    if(i>=words.length){onWord?.(-1);return}
    onWord?.(i)
    const token=words[i].replace(/^["'“”‘’(]+|["'“”‘’).,!?;:]+$/g,'')||words[i]

    const scheduleNext=()=> {
      if(sequence!==current)return
      stepTimer=setTimeout(()=>speakIndex(i+1),360)
    }

    if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
      const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().replace('_','-')===lang.toLowerCase()&&v.localService)
      if(voice||(navigator.onLine&&speechSynthesis.getVoices().length>0)){
        const u=new SpeechSynthesisUtterance(token)
        u.lang=lang;u.rate=0.88
        if(voice)u.voice=voice
        u.onend=scheduleNext
        u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))scheduleNext()}
        speechSynthesis.speak(u)
        return
      }
    }

    // Fallback to local audio pack per word if available
    void pack(lang).then(async({index,bytes,offset})=>{
      if(sequence!==current)return
      const lookup=Object.hasOwn(index,token)?token:Object.hasOwn(index,token.toLowerCase())?token.toLowerCase():''
      if(!lookup){scheduleNext();return}
      const [start,len]=index[lookup]
      if(src)URL.revokeObjectURL(src)
      src=URL.createObjectURL(new Blob([bytes.slice(start+offset,start+offset+len)],{type:'audio/mpeg'}))
      player=new Audio(src)
      player.preservesPitch=true
      player.playbackRate=0.9
      player.onended=scheduleNext
      player.onerror=scheduleNext
      await player.play()
    }).catch(()=>{
      if(sequence===current){
        onWord?.(-1)
        notify('Kelime kelime seslendirme için tarayıcında İngilizce ses desteği gerekiyor.')
      }
    })
  }

  speakIndex(0)
}
