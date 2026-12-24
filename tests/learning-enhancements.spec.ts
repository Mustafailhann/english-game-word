import { expect, test } from '@playwright/test'
import { initial } from '../lib/engine'

test('contextual learning, expanded content, and pronunciation scoring work in UI', async ({ page }) => {
  const profile = initial()
  profile.setup = true
  await page.addInitScript(state => {
    if (!sessionStorage.getItem('enhancements-loaded')) {
      localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
      sessionStorage.setItem('enhancements-loaded', 'true')
    }
    class FakeSpeechRecognition {
      lang = 'en-US'
      interimResults = false
      maxAlternatives = 1
      onresult: ((e: { results: { transcript: string }[][] }) => void) | null = null
      onend: (() => void) | null = null
      start() {
        const heading = document.querySelector('.panel h2')?.textContent ?? ''
        setTimeout(() => {
          this.onresult?.({ results: [[{ transcript: heading }]] })
          this.onend?.()
        }, 20)
      }
      stop() { this.onend?.() }
    }
    ;(window as unknown as { SpeechRecognition: typeof FakeSpeechRecognition }).SpeechRecognition = FakeSpeechRecognition
  }, JSON.parse(JSON.stringify(profile)))

  // 1. Contextual learning lesson
  await page.goto('/#learn')
  await page.getByRole('button', { name: 'Bağlamda Çalış' }).click()
  await expect(page.getByText(/^Bağlam · 1 \//)).toBeVisible()
  await expect(page.locator('.example p')).toContainText('____')
  await page.locator('.options button').first().click()
  await expect(page.locator('.feedback')).toBeVisible()

  // 2. Expanded exam bank (48 questions)
  await page.goto('/#exam')
  await expect(page.getByText('48 özgün soru.')).toBeVisible()

  // 3. Expanded readings (12 passages) and pronunciation scoring
  await page.goto('/#practice')
  await page.getByRole('button', { name: 'Okuma', exact: true }).click()
  await expect(page.locator('select option')).toHaveCount(12)

  await page.getByRole('button', { name: 'Konuşma', exact: true }).click()
  await page.getByRole('button', { name: 'Telaffuzu Ölç' }).click()
  await expect(page.getByText('Eşleşme · %100 (Başarılı)')).toBeVisible()
})
