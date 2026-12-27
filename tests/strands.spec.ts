import { expect, test } from '@playwright/test'
import { seed } from '../data/words'
import { answer, initial } from '../lib/engine'

test('Four Strands compass and Krashen i+1 reading comprehension work in UI', async ({ page }) => {
  const now = Date.parse('2026-12-27T12:00:00Z')
  const profile = initial()
  profile.setup = true
  for (let i = 0; i < 4; i++) answer(profile, seed[i], 0, true, false, 2000, now - 60_000)

  await page.clock.setFixedTime(new Date(now))
  await page.addInitScript(state => {
    if (sessionStorage.getItem('strands-profile-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('strands-profile-loaded', 'true')
  }, JSON.parse(JSON.stringify(profile)))

  // Stats shows Nation Four Strands compass
  await page.goto('/#stats')
  const panel = page.getByRole('region', { name: '4×%25 Öğrenme Dengesi' })
  await expect(panel).toBeVisible()
  await expect(panel).toContainText('Anlam Odaklı Girdi')
  await expect(panel).toContainText('Akıcılık Geliştirme')
  await expect(panel.getByRole('button', { name: /Eksik Kolu Güçlendir/ })).toBeVisible()

  // Practice -> Reading shows Krashen i+1 analysis and allows queueing unknown terms
  await page.goto('/#practice')
  await page.getByRole('button', { name: 'Okuma', exact: true }).click()
  const analysis = page.getByRole('region', { name: 'Anlaşılırlık analizi' })
  await expect(analysis).toBeVisible()
  await expect(analysis).toContainText('anlaşılırlık')
  const addBtn = analysis.getByRole('button', { name: /Yeni terimleri çalışma listeme ekle/ })
  await expect(addBtn).toBeVisible()
  await addBtn.click()
  await expect(page.getByText(/öncelikli çalışma listene eklendi/)).toBeVisible()
})
