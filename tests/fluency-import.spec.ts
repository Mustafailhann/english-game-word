import { expect, test } from '@playwright/test'
import { initial } from '../lib/engine'

test('AI/YouTube smart import adds words and starts studying them immediately', async ({ page }) => {
  const profile = initial()
  profile.setup = true
  await page.addInitScript(state => {
    if (sessionStorage.getItem('import-profile-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('import-profile-loaded', 'true')
  }, JSON.parse(JSON.stringify(profile)))

  await page.goto('/#library')
  await page.getByRole('button', { name: 'AI / YouTube’dan İçe Aktar' }).click()
  const geminiOut = '```json\n[{"en":"zero trust","tr":"sıfır güven","ex":"Banks adopt zero trust.","translation":"Bankalar sıfır güven benimser."},{"en":"blast radius","tr":"etki alanı","ex":"Limit the blast radius.","translation":"Etki alanını sınırla."}]\n```'
  await page.getByLabel(/Gemini çıktısını buraya yapıştır/).fill(geminiOut)
  await expect(page.getByText('2 kelime algılandı · 2 yeni eklenecek')).toBeVisible()
  await page.getByRole('button', { name: 'Ekle ve Hemen Çalış (2)' }).click()

  await expect(page.getByText(/^Kişisel · 1 \//)).toBeVisible()
  const heading = await page.locator('.lesson h2').innerText()
  expect(['zero trust', 'blast radius']).toContain(heading)
})

test('Fluency Studio supports Shadowing and 4/3/2 speaking rounds', async ({ page }) => {
  const profile = initial()
  profile.setup = true
  await page.addInitScript(state => {
    if (sessionStorage.getItem('fluency-profile-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('fluency-profile-loaded', 'true')
  }, JSON.parse(JSON.stringify(profile)))

  await page.goto('/#practice')
  await page.getByRole('button', { name: 'Akıcılık', exact: true }).click()
  await expect(page.getByRole('button', { name: /Dinle ve Gölgele/ })).toBeVisible()
  await page.getByRole('button', { name: 'Turu Tamamla ve Sonraki Cümle' }).click()
  await expect(page.getByText(/Gölgeleme turu kaydedildi/)).toBeVisible()

  // Switch to 4/3/2 speaking
  await page.getByRole('button', { name: /4\/3\/2 Akıcılık Konuşması/ }).click()
  await expect(page.getByText('01:30')).toBeVisible()
  await page.getByRole('button', { name: 'Turu Bitir ve Hızlan' }).click()
  await expect(page.getByText('01:00')).toBeVisible()
  await page.getByRole('button', { name: 'Turu Bitir ve Hızlan' }).click()
  await expect(page.getByText('00:45')).toBeVisible()
  await page.getByRole('button', { name: 'Döngüyü Tamamla' }).click()
  await expect(page.getByText(/4\/3\/2 akıcılık döngüsü tamamlandı/)).toBeVisible()
})
