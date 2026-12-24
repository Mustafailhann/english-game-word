import {daily} from './daily'
import {expansion} from './expansion'
import {business,tech,network,security,audit,bank} from './pro'
export const categories=['Günlük İngilizce','İş İngilizcesi','Bilgisayar Bilimleri','Network','Siber Güvenlik','IT Audit','Bankacılık']
export type Word={id:string,en:string,tr:string,ex:string,translation:string,cat:string,level:string,source:string,verified:boolean,priority?:number,ipa?:string,pos?:string,difficulty?:number,technical?:string,technicalTr?:string,synonyms?:string[],antonyms?:string[],family?:string[],collocations?:string[],hint?:string,audio?:string,visual?:string,tags?:string[],senses?:{tr:string,category:string}[],categories?:string[]}
const extras:Record<string,Partial<Word>>={
access:{technical:'The auditor reviewed user access rights.',technicalTr:'Denetçi kullanıcı erişim haklarını inceledi.',pos:'isim',collocations:['grant access','access rights','restrict access'],categories:['IT Audit','Siber Güvenlik'],hint:'Turnikede kartını okuttuğunda çıkan “Access granted” mesajını düşün.'},
open:{technical:'Open the audit file.',technicalTr:'Denetim dosyasını aç.',collocations:['open a file','open a door']},
morning:{technical:'Our audit meeting starts tomorrow morning.',technicalTr:'Denetim toplantımız yarın sabah başlıyor.',collocations:['good morning','this morning']},
read:{technical:'Please read the security policy.',technicalTr:'Lütfen güvenlik politikasını oku.'},
window:{technical:'Close the browser window.',technicalTr:'Tarayıcı penceresini kapat.',senses:[{tr:'uygulama penceresi',category:'Bilgisayar Bilimleri'}]},
room:{technical:'Only staff can enter the server room.',technicalTr:'Sunucu odasına yalnızca personel girebilir.'},
account:{senses:[{tr:'banka hesabı',category:'Bankacılık'}]},
}
export const starter:Word[]=[daily,business,tech,network,security,audit,bank].flatMap((block,i)=>block.trim().split('\n').flatMap(line=>{
const parts=line.split('|'),translation=parts.pop()!,ex=parts.pop()!
return parts.map(pair=>{const [en,tr]=pair.split('=');return {id:'word-'+en.toLowerCase().replaceAll(' ','-'),en,tr,cat:categories[i],ex,translation,level:['A1','A2','A2','B1','B1','B1','A2'][i],source:'AuditQuest • özgün içerik',verified:false,...extras[en]}})
}))

export const seed: Word[] = [...starter, ...expansion]
export const expansionIds = new Set(expansion.map(word => word.id))
