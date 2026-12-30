import type {State,Update} from './engine'
import type {Word} from '../data/words'
import type {CloudSync} from './use-cloud-sync'
export const titles={home:'Ana Sayfa',map:'Kariyer Haritası',quests:'Günlük Görevler',learn:'Kelime Öğren',review:'Akıllı Tekrar',library:'Kütüphane',games:'Mini Oyunlar',cases:'Denetim Senaryoları',stats:'İstatistikler',awards:'Başarımlar',profile:'Profil ve Ayarlar',placement:'Seviye Belirleme',practice:'Dil Atölyesi',ai:'AI Koç',academy:'Mesleki İngilizce',exam:'Sınav Merkezi',shop:'Karakter ve Mağaza'}
export type Page=keyof typeof titles
export type UI={s:State,update:Update,words:Word[],go:(p:Page)=>void,start:(origin?:string,w?:Word)=>void,toast:(msg:string)=>void,inspect:(w:Word)=>void,speak:(text:string,rate?:number)=>void,cloud?:CloudSync}
