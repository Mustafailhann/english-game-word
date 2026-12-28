import { expect, test } from '@playwright/test'
import { initial } from '../lib/engine'

test('Daily Plan card, Audio-First listening lesson, and AI correction-to-FSRS card work end-to-end', async ({ page }) => {
  const profile = initial()
  profile.setup = true
  await page.addInitScript(state => {
    if (sessionStorage.getItem('daily-audio-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('daily-audio-loaded', 'true')
  }, JSON.parse(JSON.stringify(profile)))

  // 1. Dashboard shows Today's Smart Plan
  await page.goto('/')
  const planCard = page.getByRole('region', { name: /Bugünün .* Dakikalık Akıllı Planı/ })
  await expect(planCard).toBeVisible()
  await expect(planCard).toContainText('0 / 4 adım')

  // 2. Launch Audio-First listening lesson straight from Daily Plan
  await planCard.getByRole('button', { name: /Kulak öncelikli dinleme dersi/ }).click()
  await expect(page.getByText(/^Dinleme · 1 \//)).toBeVisible()
  await expect(page.getByText('Önce dinle, yazıyı görmeden Türkçe karşılığını seç')).toBeVisible()
  await page.locator('.options button').first().click()
  await expect(page.locator('.feedback')).toBeVisible()

  // 3. Save an AI phrasing correction directly as a personal FSRS flashcard from floating AI Koç
  await page.getByRole('button', { name: 'AI Koç sohbetini aç' }).click()
  const dialog = page.getByRole('dialog', { name: 'AI Koç Hızlı Sohbet' })
  await dialog.getByRole('button', { name: 'Dizi sohbeti' }).click()
  await expect(dialog.getByRole('button', { name: 'FSRS Kartı Yap' })).toBeVisible()
  await dialog.getByRole('button', { name: 'FSRS Kartı Yap' }).click()
  await expect(page.getByText('Düzeltme FSRS kartına kaydedildi!')).toBeVisible()
})
