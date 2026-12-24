// Web Speech first, then local, indexed MP3 clips for devices with no English voice.
type Pack={bytes:ArrayBuffer,index:Record<string,[number,number]>,offset:number}
const packs=new Map<string,Promise<Pack>>()
let player:HTMLAudioElement|undefined,src='',sequence=0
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
