import {test,expect} from '@playwright/test'
import {seed} from '../data/words'
import {answer, initial} from '../lib/engine'
test('15 oyun açılır, farklı mekaniklerle cevap verilir ve altı tur tamamlanır',async({page})=>{
test.setTimeout(90000)
const errors:string[]=[]
page.on('pageerror',e=>errors.push(e.message))
await page.goto('/#games')
await expect(page.locator('.gameCard')).toHaveCount(15)
for(let id=0;id<15;id++){
await page.locator('.gameCard').nth(id).click()
await expect(page.getByText('Turu Bırak')).toBeVisible()
if(id===0||id===6){await page.locator('.pairs button').first().click();await page.locator('.pairs button').nth(1).click();await page.getByText('Turu Bırak').click();continue}
const finish=[1,3,7,11,12,13].includes(id)
for(let i=0;i<10;i++){
if([2,5].includes(id)){
await page.locator('.gameQuestion .ghost').first().click()
await page.getByRole('button',{name:'Kontrol Et',exact:true}).click()
}else if([4,8].includes(id)){
await page.getByPlaceholder('İngilizce yaz').fill('example')
await page.getByRole('button',{name:'Kontrol Et',exact:true}).click()
}else if(id===14){
await expect(page.locator('.wordGrid button')).toHaveCount(64)
await page.getByText('Göster',{exact:true}).click()
}else{
const opts=page.locator('.options button')
if(id===1){const text=await page.locator('.gameQuestion h2').innerText();const tr=seed.find(w=>w.en===text)!.tr;await page.getByRole('button',{name:tr,exact:true}).click()}
else await opts.first().click()
}
await expect(page.locator('.feedback')).toBeVisible()
if(!finish){await page.getByText('Turu Bırak').click();break}
await page.getByText('Devam Et',{exact:true}).click()
await page.locator('.options, .focus.center').first().waitFor()
if(await page.getByText('Tur tamamlandı!').isVisible()){await page.getByText('Oyunlara Dön').click();break}
}
}
await expect(page.locator('.gameCard')).toHaveCount(15)
expect(errors).toEqual([])
})
test('20 soruluk seviye testi ve deneme sınavı',async({page})=>{
await page.goto('/#placement')
for(let i=0;i<20;i++)await page.locator('.options button').first().click()
await expect(page.getByText(/Yaklaşık düzeyin/)).toBeVisible()
await page.goto('/#exam')
await page.getByRole('button',{name:'Deneme',exact:true}).click()
for(let i=0;i<12;i++){await page.locator('.options button').first().click();await expect(page.locator('.feedback')).toHaveCount(0)}
await expect(page.getByText(/12 doğru ·/)).toBeVisible()
})

test('yeni kelimenin bağlamı boşluk doldurma ve cümle oyununda çalışır', async ({ page }) => {
  const card = seed.find(word => word.en === 'settlement')!
  const profile = initial()
  answer(profile, card, 0, true, false, 1000)
  await page.addInitScript(state => {
    if (sessionStorage.getItem('expanded-game-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('expanded-game-loaded', 'true')
  }, profile)

  await page.goto('/#games')
  await page.getByRole('button', { name: /Boşluğu Doldur/ }).click()
  const prompt = page.locator('.gameQuestion h2')
  await expect(prompt).toContainText('____')
  await expect(prompt).not.toContainText(/\bsettlement\b/i)
  await page.getByPlaceholder('İngilizce yaz').fill(card.en)
  await page.getByRole('button', { name: 'Kontrol Et', exact: true }).click()
  await expect(page.locator('.feedback.correct')).toBeVisible()
  await page.getByRole('button', { name: 'Turu Bırak' }).click()
  await page.getByRole('button', { name: /Cümle Kur/ }).click()
  await expect(prompt).toHaveText(card.translation)
  const parts = page.locator('.gameQuestion .wrap.center button')
  const count = await parts.count()
  expect(count).toBeGreaterThan(1)
  expect(count).toBeLessThanOrEqual(18)
})
