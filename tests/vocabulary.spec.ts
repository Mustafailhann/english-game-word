import { expect, test } from '@playwright/test'
import { starter, seed } from '../data/words'
import { answer, initial, newLesson } from '../lib/engine'

test('the built-in expansion is discoverable and the legacy lesson is preserved', async ({ page }) => {
  const old = initial()
  old.setup = true
  old.prefs.name = 'Deniz'
  old.prefs.sound = false
  old.favorite.push(starter[0].id)
  const personal = { ...starter[0], id: 'user-old-alarm', en: 'alarm', tr: 'eski kişisel zil', source: 'Kişisel' }
  old.words.push(personal)
  answer(old, personal, 0, true, false, 1000)
  newLesson(old, [personal, ...starter], 'Ders', starter[1])
  await page.addInitScript(state => {
    if (sessionStorage.getItem('legacy-profile-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('legacy-profile-loaded', 'true')
  }, old)

  await page.goto('/#learn')
  await expect(page.locator('.lesson h2')).toHaveText(starter[1].en)
  await expect(page.locator('.player strong')).toHaveText('Deniz')
  await expect(page.locator('.level')).toContainText('15 / 500 XP')

  await page.goto('/#library')
  await expect(page.getByText(/^2000 kelime/)).toBeVisible()
  const search = page.getByPlaceholder('Kelime ara')
  await search.fill('alarm')
  await expect(page.locator('.listRow')).toHaveCount(1)
  await expect(page.locator('.listRow')).toContainText(personal.tr)

  await search.fill('')
  await page.getByLabel('Kelime paketi').selectOption('expanded')
  await expect(page.getByText(/^1499 kelime/)).toBeVisible()
  await search.fill('tabletop exercise')
  await page.getByRole('button', { name: /tabletop exercise/ }).click()
  const newCard = seed.find(word => word.en === 'tabletop exercise')!
  await expect(page.getByRole('dialog').getByText(newCard.translation)).toBeVisible()
  await page.getByRole('button', { name: 'Çalış', exact: true }).click()
  await page.getByRole('button', { name: 'Yeni Çalışmaya Geç' }).click()
  await page.getByRole('button', { name: 'Soruyu Göster' }).click()
  await page.locator('.options').getByRole('button', { name: new RegExp(newCard.tr) }).click()
  await expect(page.locator('.feedback.correct')).toBeVisible()
  await page.reload()
  await expect(page.locator('.feedback.correct')).toBeVisible()
  await expect(page.locator('.level')).toContainText('30 / 500 XP')
})

test('expanded vocabulary opens offline after a production visit', async ({ page, context }) => {
  test.skip(!process.env.BASE_URL, 'Üretim sunucusunda çalışır')
  await page.goto('/#library')
  await expect(page.getByText(/^2000 kelime/)).toBeVisible()
  await page.waitForFunction(async () => {
    if (!navigator.serviceWorker.controller) return false
    const cache = await caches.open('auditquest-shell-v6')
    return (await cache.keys()).some(request => request.url.includes('/_next/static/chunks/app/page-'))
  })
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText(/^2000 kelime/)).toBeVisible()
  await page.getByLabel('Kelime paketi').selectOption('expanded')
  await expect(page.getByText(/^1500 kelime/)).toBeVisible()
  await page.getByPlaceholder('Kelime ara').fill('settlement file')
  await page.getByRole('button', { name: /settlement file/ }).click()
  await expect(page.getByRole('dialog')).toContainText('nihai aktarım dosyası')
})
