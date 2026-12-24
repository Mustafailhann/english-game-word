import {useState} from 'react'
import {Cable,Cloud,Computer,Router,Server,ShieldAlert,Undo2} from 'lucide-react'
import {shuffle} from '@/lib/engine'
import type {Word} from '@/data/words'
export const puzzles:Record<number,Record<string,string[]>>={
11:{
'DNS':['People can reach the service by IP, but the name does not resolve. Which service needs a check?','DNS','VPN','DHCP','Ethernet'],
'router':['Two separate networks need a device to forward packets between them. Choose it.','router','cable','access point','adapter'],
'DHCP':['New laptops need to receive their IP settings automatically. Choose the service.','DHCP','DNS','TCP','NAT'],
'switch':['Connect eight wired desktops on the same local network. Choose the central device.','switch','modem','VPN','protocol'],
'VPN':['Staff need an encrypted private connection to the office from home. What should IT provide?','VPN','LAN','DNS','UDP'],
'firewall':['Policy requires filtering traffic between two network zones. Select the control.','firewall','cable','modem','gateway'],
'cable':['The wired connection is down. The connector is broken. What should the technician replace?','cable','DNS','protocol','IP address'],
'access point':['The new room has wired service. Add a device that provides Wi-Fi coverage.','access point','fiber optic link','server','subnet']},
12:{
'segregation of duties':['File 11 • The same clerk enters and approves a payment. Which control is missing?','segregation of duties','backup','inventory','business continuity'],
'approval':['File 12 • A change went live. The manager never signed the form. What is missing?','approval','an asset','a backup','an outage'],
'inventory':['File 13 • Four laptops are in the office but missing from the official equipment list. Which record is incomplete?','inventory','audit committee','root cause','training'],
'evidence':['File 14 • The owner says the check ran but cannot show any supporting records. What should the auditor request?','evidence','a new risk','a different vendor','an annual budget'],
'access review':['File 15 • Transferred users keep old roles. Managers never check the list. What control should be added?','access review','disk cleanup','software release','storage upgrade'],
'recovery':['File 16 • Backups exist. Nobody has ever tried restoring one. What should be tested?','recovery','payroll','authentication','invoice processing']},
13:{
'phishing':['A message asks staff to send their passwords. Choose a safe response.','Report suspected phishing through the approved channel.','Reply with your password.','Forward it to the whole office.','Ignore all future alerts.'],
'notify':['A device containing work files is missing. What is the first reporting step?','Notify the security team promptly.','Wait for the next audit.','Post details on social media.','Close the case immediately.'],
'log':['The incident team needs a timeline. Which action preserves evidence?','Keep the original log and record the time.','Delete the event history.','Change the timestamps.','Keep only the last line.'],
'sender':['A supplier email asks for a sudden account change. What is a safe next step?','Verify the sender using a trusted contact method.','Pay immediately.','Reply with customer data.','Skip the approval process.'],
'attachment':['An unexpected file arrives from an unknown address. What should you do?','Leave the attachment closed and report it.','Open it to check the file.','Share it with customers.','Upload it to a public site.'],
'incident response':['A monitoring alert is confirmed. Which guidance should staff follow?','Follow the incident response procedure.','Invent new rules during the event.','Suppress the alert without a note.','Send all records to personal email.']}}
type Props={id:number,w:Word,score:number,submit:(w:Word,ok:boolean,ms:number,expected:string)=>void}
export function Special({id,w,score,submit}:Props){
const [time]=useState(Date.now),data=puzzles[id]?.[w.en]
const [opts]=useState(()=>data?shuffle(data.slice(1)):[])
if(id===14)return <Puzzle key={w.id} w={w} submit={submit} time={time}/>
return <div className="panel stack">{id===11?<div className="network">{[Computer,Cable,Router,Server,Cloud].map((Icon,i)=><span key={i} className={i<score?'mint':''}><Icon/></span>)}</div>:<h3><ShieldAlert className="mint"/>{id===12?'Denetim dosyası':'Olay bildirimi'}</h3>}<h2>{data[0]}</h2><div className="options">{opts.map(x=><button key={x} onClick={()=>submit(w,x===data[1],Date.now()-time,data[1]+' · '+w.tr)}>{x}</button>)}</div></div>}
function Puzzle({w,submit,time}:Pick<Props,'w'|'submit'>&{time:number}){
const [grid]=useState(()=>{
const line=Array.from({length:64},()=>String.fromCharCode(65+Math.floor(Math.random()*26)))
const step=shuffle([1,8,9])[0],room=9-w.en.length
const x=Math.floor(Math.random()*(step===8?8:room)),y=Math.floor(Math.random()*(step===1?8:room))
Array.from(w.en.toUpperCase()).forEach((v,i)=>line[y*8+x+step*i]=v);return line})
const [path,select]=useState<number[]>([])
const output=path.map(i=>grid[i]).join('')
function pick(i:number){
if(path.includes(i)||path.length>=w.en.length)return
const last=path.at(-1)
if(last!==undefined&&(![1,8,9].includes(i-last)||i%8<last%8||path.length>1&&i-last!==path[1]-path[0]))return
select([...path,i])}
return <div className="panel stack center"><h2>{w.tr}</h2><p>İngilizcesini sağa, aşağı veya sağ alta doğru bul. Harflere sırayla dokun.</p><div className="wordGrid">{grid.map((v,i)=><button key={i} className={path.includes(i)?'chosen':''} onClick={()=>pick(i)}>{v}</button>)}</div>
<div className="row"><b>{output.padEnd(w.en.length,'_')}</b><button className="icon" aria-label="Geri al" onClick={()=>select(path.slice(0,-1))}><Undo2/></button></div><div className="row"><button className="ghost" onClick={()=>submit(w,false,Date.now()-time,w.en)}>Göster</button><button className="primary" disabled={path.length!==w.en.length} onClick={()=>submit(w,output===w.en.toUpperCase(),Date.now()-time,w.en)}>Kontrol Et</button></div></div>}
