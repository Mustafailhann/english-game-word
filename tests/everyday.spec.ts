import { expect, test } from '@playwright/test'
import { connectedSpeech, everydayPhrases } from '../data/everyday'
import { initial } from '../lib/engine'

test('Dizi & YouTube Kulağı trains connected speech, everyday phrases, and adds phrases to FSRS deck', async ({ page }) => {
  const profile = initial()
  profile.setup = true
  await page.addInitScript(state => {
    if (sessionStorage.getItem('everyday-profile-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('everyday-profile-loaded', 'true')
  }, JSON.parse(JSON.stringify(profile)))

  await page.goto('/#practice')
  await page.getByRole('button', { name: 'Dizi & YouTube', exact: true }).click()

  // 1. Connected speech reduction
  const firstCs = connectedSpeech[0]
  await expect(page.getByText('0 / 16 kalıp tamamlandı')).toBeVisible()
  await page.locator('.options button').filter({ hasText: firstCs.written }).click()
  await expect(page.locator('.feedback.correct')).toBeVisible()
  await expect(page.getByText('1 / 16 kalıp tamamlandı')).toBeVisible()

  // 2. Everyday TV/YouTube phrase + add to FSRS deck
  await page.getByRole('button', { name: /Dizi & YouTube Deyimleri/ }).click()
  const firstPhrase = everydayPhrases[0]
  await expect(page.getByText('0 / 24 ifade tamamlandı')).toBeVisible()
  await page.locator('.options button').filter({ hasText: firstPhrase.phrase }).click()
  await expect(page.locator('.feedback.correct')).toBeVisible()
  await page.getByRole('button', { name: 'FSRS Desteme Ekle' }).click()
  await expect(page.getByText(/FSRS destene eklendi/)).toBeVisible()
})
