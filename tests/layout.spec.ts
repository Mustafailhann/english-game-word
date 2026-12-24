import {test,expect} from '@playwright/test'
test('altı ekran boyutu',async({page})=>{
const errors:string[]=[]
page.on('pageerror',e=>errors.push(e.message))
await page.goto('/')
await expect(page.getByText('Foundation City')).toBeVisible()
for(const [width,height] of [[1366,768],[375,812],[390,844],[430,932],[768,1024],[1920,1080]]){
await page.setViewportSize({width,height})
await page.evaluate(()=>document.fonts.ready)
await page.waitForTimeout(500)
if(width<=1050)await expect(page.locator('.mobileNav')).toBeVisible()
else await expect(page.locator('aside')).toBeVisible()
await page.screenshot({path:'test-results/ekran-'+width+'.png',fullPage:true})
expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
}
expect(errors).toEqual([])
})

test('akademi ve sınav mobil ve masaüstünde taşmıyor', async ({ page }) => {
  for (const [width, height] of [[375,812],[1366,768]]) {
    await page.setViewportSize({ width, height })
    await page.goto('/#academy')
    await expect(page.getByRole('heading', { name: 'Ağ Akademisi' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await page.screenshot({path:'test-results/akademi-'+width+'.png',fullPage:true})
    await page.goto('/#exam')
    await expect(page.getByRole('heading', { name: 'BT müfettiş yardımcılığı pratiği' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await page.screenshot({path:'test-results/sinav-'+width+'.png',fullPage:true})
  }
})
