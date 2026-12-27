import { expect, test } from '@playwright/test'
import { initial } from '../lib/engine'

test('AI Koç page is accessible in navigation and supports Chat, Extract, and i+1 Story tabs', async ({ page }) => {
  const profile = initial()
  profile.setup = true
  await page.addInitScript(state => {
    if (sessionStorage.getItem('ai-studio-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('ai-studio-loaded', 'true')
  }, JSON.parse(JSON.stringify(profile)))

  await page.goto('/')
  await page.locator('aside').getByRole('button', { name: 'AI Koç' }).click()
  await expect(page.getByRole('heading', { name: 'AI Koç' })).toBeVisible()

  // 1. Live Chat tab (works cleanly via /api/ai fallback without key)
  await page.getByLabel('İngilizce mesajın').fill('I watched a great sci-fi show last night.')
  await page.getByRole('button', { name: 'Gönder' }).click()
  await expect(page.getByText('Daha doğal söyleniş:')).toBeVisible()

  // 2. Story tab generates an i+1 story + questions
  await page.getByRole('button', { name: /Kişisel i\+1 Hikâye Üret/ }).click()
  await page.getByRole('button', { name: 'Metin Üret' }).click()
  await expect(page.getByText('Anlama sorusu 1 / 3')).toBeVisible()

  // 3. Extract tab renders cleanly
  await page.getByRole('button', { name: /Altyazı \/ Metinden Kelime Çıkar/ }).click()
  await expect(page.getByRole('button', { name: 'Gemini ile Kelimeleri Çıkar' })).toBeVisible()
})

test('floating bottom-right AI Koç mini-hero widget opens, chats, and jumps to full screen', async ({ page }) => {
  const profile = initial()
  profile.setup = true
  await page.addInitScript(state => {
    if (sessionStorage.getItem('ai-fab-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('ai-fab-loaded', 'true')
  }, JSON.parse(JSON.stringify(profile)))

  await page.goto('/')
  const fab = page.getByRole('button', { name: 'AI Koç sohbetini aç' })
  await expect(fab).toBeVisible()
  await fab.click()

  const dialog = page.getByRole('dialog', { name: 'AI Koç Hızlı Sohbet' })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Dizi sohbeti' }).click()
  await expect(dialog.getByText('Daha doğal:')).toBeVisible()

  await dialog.getByRole('button', { name: 'Tam ekran AI Stüdyo' }).click()
  await expect(page.getByRole('heading', { name: 'AI Koç' })).toBeVisible()
})
