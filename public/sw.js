const CACHE='auditquest-shell-v7'
const SHELL=['/','/city.webp','/items.webp','/shield.svg','/icon-192.png','/icon-512.png','/manifest.webmanifest']
const AUDIO_PACKS=['/en-us.bin','/en-gb.bin']
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('auditquest-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()))
self.addEventListener('message',event=>{if(!Array.isArray(event.data?.assets))return;event.waitUntil((async()=>{const c=await caches.open(CACHE);await Promise.all(event.data.assets.filter(url=>url.startsWith(location.origin+'/_next/static/')).map(async url=>{if(!await c.match(url))await c.add(url)}))})())})
self.addEventListener('fetch',event=>{
const req=event.request,url=new URL(req.url)
if(req.method!=='GET'||url.origin!==location.origin)return
if(req.mode==='navigate'){event.respondWith((async()=>{const c=await caches.open(CACHE);try{const res=await fetch(req);if(res.ok)await c.put('/',res.clone());return res}catch{return await c.match('/')||Response.error()}})());return}
if(!url.pathname.startsWith('/_next/static/')&&!SHELL.includes(url.pathname)&&!AUDIO_PACKS.includes(url.pathname))return
event.respondWith((async()=>{const c=await caches.open(CACHE);const hit=await c.match(req);if(hit)return hit;const response=await fetch(req);if(response.ok)await c.put(req,response.clone());return response})())
})
