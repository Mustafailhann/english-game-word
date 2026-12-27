import { expect, test } from '@playwright/test'
import { initial } from '../lib/engine'

test('branching audit simulator plays to a 3-axis scorecard and AI coach evaluates drafts cleanly', async ({ page }) => {
  const profile = initial()
  profile.setup = true
  await page.addInitScript(state => {
    if (sessionStorage.getItem('sim-coach-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('sim-coach-loaded', 'true')
  }, JSON.parse(JSON.stringify(profile)))

  // 1. Branching Audit Simulator (Faz 4)
  await page.goto('/#cases')
  await page.getByRole('button', { name: 'Dallanan Toplantı Simülasyonu (4)' }).click()
  await page.getByRole('button', { name: /Eski Yönetici Hesabına İtiraz/ }).click()

  // Pick the optimal diplomatic/evidence choice in all 3 turns
  await page.locator('.options button').first().click()
  await expect(page.getByText(/Koç notu:/)).toBeVisible()
  await page.locator('.options button').first().click()
  await page.locator('.options button').first().click()

  const scorecard = page.getByRole('region', { name: 'Simülasyon karnesi' })
  await expect(scorecard).toBeVisible()
  await expect(scorecard).toContainText('Genel · %100')

  // 2. AI Coach in Interview (Faz 5 — works cleanly offline/without key via local rubric)
  await page.goto('/#exam')
  await page.getByRole('button', { name: 'Mülakata Başla' }).click()
  await page.getByLabel('İngilizce yanıtın').fill('During our review, we noted an active account. Could you please share dated evidence and the access log?')
  await page.getByRole('button', { name: 'AI Koç ile Değerlendir' }).click()

  const coachCard = page.getByRole('region', { name: 'AI Koç geri bildirimi' })
  await expect(coachCard).toBeVisible()
  await expect(coachCard).toContainText('Kıdemli Denetçi Önerisi')
  await expect(coachCard).toContainText('Takip sorusu')

  // 3. AI Coach optional key settings in Profile
  await page.goto('/#profile')
  await expect(page.getByRole('region', { name: 'AI Koç (Groq / Gemini)' })).toBeVisible()
})
