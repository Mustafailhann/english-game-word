import type {Metadata,Viewport} from 'next'
import {Analytics} from '@vercel/analytics/next'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/manrope/index.css'
import './globals.css'
export const metadata:Metadata={title:'AuditQuest • İngilizce maceran',description:'Kelimeler, mini oyunlar ve BT denetimi görevleriyle İngilizce öğren.',manifest:'/manifest.webmanifest',icons:{icon:'/shield.svg',apple:'/icon-192.png'},appleWebApp:{capable:true,title:'AuditQuest',statusBarStyle:'black-translucent'}}
export const viewport:Viewport={themeColor:'#0b101c',width:'device-width',initialScale:1}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="tr"><body>{children}<Analytics/></body></html>}
