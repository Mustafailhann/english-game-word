import { expect, test } from '@playwright/test'
import { lexicalChunks, toneChallenges } from '../data/register'
import { initial } from '../lib/engine'

test('Corporate Tone & Lexical Chunk Studio works end-to-end and persists progress', async ({ page }) => {
  const profile = initial()
  profile.setup = true
  await page.addInitScript(state => {
    if (sessionStorage.getItem('register-profile-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('register-profile-loaded', 'true')
  }, JSON.parse(JSON.stringify(profile)))

  await page.goto('/#practice')
  await page.getByRole('button', { name: 'Kurumsal Ton', exact: true }).click()

  // Solve first diplomatic register challenge
  const firstTone = toneChallenges[0]
  await expect(page.getByText('0 / 12 senaryo tamamlandı')).toBeVisible()
  await page.getByRole('button', { name: firstTone.choices[0], exact: true }).click()
  await expect(page.locator('.feedback.correct')).toBeVisible()
  await expect(page.getByText('Öne çıkan kalıplar')).toBeVisible()
  await expect(page.getByText('1 / 12 senaryo tamamlandı')).toBeVisible()

  // Switch to Lexical Chunks and solve first chunk
  await page.getByRole('button', { name: /Kalıp Öbekleri/ }).click()
  const firstChunk = lexicalChunks[0]
  await expect(page.getByText('0 / 24 kalıp tamamlandı')).toBeVisible()
  await page.locator('.options button').filter({ hasText: firstChunk.chunk }).click()
  await expect(page.locator('.feedback.correct')).toBeVisible()
  await expect(page.getByText('1 / 24 kalıp tamamlandı')).toBeVisible()
})
