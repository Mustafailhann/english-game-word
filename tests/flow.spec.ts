import {test,expect,type Page} from '@playwright/test'
import {seed} from '../data/words'
import {cases} from '../data/cases'
const btn=(page:Page,name:string)=>page.getByRole('button',{name,exact:true})
async function home(page:Page){await page.goto('/');await expect(page.getByText('Foundation City')).toBeVisible()}
async function start(page:Page){await home(page);await btn(page,'Derse Başla').click();await page.getByLabel('Adın',{exact:true}).fill('Deniz');await btn(page,'Kaydet ve Başla').click();await expect(btn(page,'Soruyu Göster')).toBeVisible()}
test('tercihler, ders, yenileme, oyun, görev, harita, vaka, istatistik ve yedek',async({page})=>{
const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message))
await start(page)
for(let i=0;i<10;i++){
if(i<5)await btn(page,'Soruyu Göster').click()
const word=await page.locator('.lesson h2').innerText()
const w=seed.find(w=>w.en===word||w.tr===word)!
const expected=w.en===word?w.tr:w.en
await page.locator('.options button').filter({hasText:new RegExp('^\\d'+expected+'$')}).click()
await expect(page.locator('.feedback.correct')).toBeVisible()
if(i===1){await page.reload();await expect(page.locator('.feedback.correct')).toBeVisible();await expect(page.getByText('Deniz')).toBeVisible()}
await btn(page,'Devam Et').click()
}
await expect(page.getByText('10 soruda 10 doğru')).toBeVisible()
await btn(page,'Mini Oyun Oyna').click()
await page.getByText('Kelime Eşleştir',{exact:true}).click()
const tiles=await page.locator('.pairs button.english').allTextContents()
for(const en of tiles){const w=seed.find(w=>w.en===en)!;await btn(page,w.en).click();await btn(page,w.tr).click()}
await expect(page.getByText('Tur tamamlandı!')).toBeVisible()
await btn(page,'Denetim Senaryoları').click();await page.getByText(cases[0].title).click()
for(const q of cases[0].questions){await btn(page,q[1]).click();await btn(page,'Devam Et').click()}
await expect(page.getByText(/Vaka tamamlandı · 4/)).toBeVisible();await btn(page,'Gelişimimi Gör').click()
await expect(page.getByText('Çalışılan kelime')).toBeVisible()
await page.locator('aside').getByText('Ana Sayfa').click()
await expect(page.getByText('1 / 10 ders')).toBeVisible()
await page.locator('.task').nth(1).click()
await expect(page.locator('.task').nth(1)).toContainText('Alındı')
await page.locator('.player').click()
const dl=page.waitForEvent('download');await btn(page,'JSON Yedeği Al').click();const file=await dl;const path=await file.path()
await page.getByLabel('Adın',{exact:true}).fill('Derya');await btn(page,'Tercihleri Kaydet').click()
await page.locator('input[type=file]').setInputFiles(path)
await btn(page,'Yedeği Uygula').click()
await expect(page.getByRole('dialog')).toHaveCount(0)
await expect(page.locator('.player strong')).toHaveText('Deniz')
await page.reload()
await expect(page.getByText('Deniz')).toBeVisible()
expect(errors).toEqual([])
})
test('kişisel kelime, CSV, JSON ve kalıcılık',async({page})=>{
await home(page);await page.locator('aside').getByText('Kütüphane').click()
await btn(page,'Kelime Ekle').click();await page.locator('[name=en]').fill('payroll');await page.locator('[name=tr]').fill('bordro');await btn(page,'Kaydet').click()
await expect(page.getByText('payroll',{exact:true})).toBeVisible()
for(const [name,content] of [['words.csv','en,tr\naccountant,muhasebeci'],['words.json','[{"en":"shareholder","tr":"hissedar"}]']]){
await page.locator('input[type=file]').setInputFiles({name,mimeType:'text/plain',buffer:Buffer.from(content)})
}
await expect(page.getByText(/2003 kelime/)).toBeVisible()
await page.reload();await expect(page.getByText(/2003 kelime/)).toBeVisible()
await page.getByText('payroll',{exact:true}).click();await btn(page,'Favori').click();await btn(page,'Kapat').click()
await page.getByLabel('Durum').selectOption('favorite');await expect(page.locator('.listRow')).toHaveCount(1)
})
test('mobil menü ve tüm ana sayfalarda taşma kontrolü',async({page})=>{
await page.setViewportSize({width:375,height:812});await start(page)
await page.locator('.mobileNav').getByText('Ana Sayfa').click()
await btn(page,'Menüyü aç').click();await page.locator('aside').getByText('Kütüphane').click()
for(const p of ['profile','library','games','cases','practice','exam','academy','stats','map','quests','review','learn','shop','awards','placement']){
await page.goto('/#'+p);await page.waitForTimeout(190)
expect(await page.evaluate(()=>document.documentElement.scrollWidth),p).toBeLessThanOrEqual(375)}
})
test('çevrimdışı yeniden açılış',async({page,context})=>{
test.skip(!process.env.BASE_URL,'Üretim sunucusunda çalışır')
await start(page)
await page.evaluate(async()=>{await navigator.serviceWorker.ready})
await page.waitForFunction(async()=>{const keys=await caches.keys();const c=await caches.open(keys[0]);return (await c.keys()).filter(r=>r.url.includes('/_next/static/')).length>5})
await page.waitForTimeout(800)
await context.setOffline(true)
await page.reload();await expect(btn(page,'Soruyu Göster')).toBeVisible()
await btn(page,'Soruyu Göster').click();await page.locator('.options button').first().click()
await expect(page.locator('.feedback')).toBeVisible()
await page.reload();await expect(page.locator('.feedback')).toBeVisible()
await page.locator('aside').getByText('Mini Oyunlar').click();await page.getByText('Kelime Eşleştir',{exact:true}).click()
await expect(page.locator('.pairs')).toBeVisible()
})
test('yerel ses paketleri tarayıcıda çözülüyor',async({page})=>{
await home(page)
const audio=await page.evaluate(async()=>{
const context=new AudioContext()
const data=[]
for(const name of ['en-us','en-gb']){
const raw=await (await fetch('/'+name+'.bin')).arrayBuffer(),offset=new DataView(raw).getUint32(0,true)+4
const index=JSON.parse(new TextDecoder().decode(raw.slice(4,offset)))
for(const word of ['morning','access','I need access to my account.','DNS','recovery']){
const [start,len]=index[word]
const clip=await context.decodeAudioData(raw.slice(offset+start,offset+start+len))
data.push([clip.duration,clip.getChannelData(0).some(n=>Math.abs(n)>.03)])
}
}
await context.close()
return data
})
expect(audio.every(([duration,ok])=>Number(duration)>.15&&ok)).toBeTruthy()
})
test('ileri vaka, rapor taslağı, okuma ve yazma',async({page})=>{
await page.goto('/#cases')
await page.getByText(cases[14].title,{exact:true}).click()
for(const q of cases[14].questions){await btn(page,q[1]).click();await btn(page,'Devam Et').click()}
await page.getByRole('textbox').fill('The team lead signed the form.')
await page.goto('/#practice')
await btn(page,'Okuma').click()
for(let i=0;i<6;i++){await page.locator('.options button').first().click();await btn(page,'Devam Et').click()}
await page.getByRole('textbox').fill('I drink tea.')
await btn(page,'Yazma').click()
await page.getByRole('textbox').fill('Today I learned five words.')
await page.reload()
await btn(page,'Yazma').click()
await expect(page.getByRole('textbox')).toHaveValue('Today I learned five words.')
})
