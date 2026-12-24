import { expect, test } from '@playwright/test'
import { blankDay, initial, offset } from '../lib/engine'

test('a weekly award and equipped pin persist after a reload', async ({ page }) => {
  const profile = initial()
  for (let i = 0; i < 4; i++) {
    profile.days[offset('2026-12-21', i)] = { ...blankDay(), words: 6, review: 6, cases: 1, attempts: 10 }
  }
  profile.cases = { 0: 3, 1: 3, 2: 2 }
  await page.clock.setFixedTime(new Date('2026-12-24T12:00:00Z'))
  await page.addInitScript(state => {
    if (sessionStorage.getItem('collection-profile-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('collection-profile-loaded', 'true')
  }, profile)

  await page.goto('/#quests')
  const event = page.getByRole('region', { name: 'Haftalık Etkinlik' })
  await event.getByRole('button', { name: 'Haftalık Ödülü Al' }).click()
  await expect(page.locator('.level')).toContainText('100 / 500 XP')
  await event.getByRole('button', { name: /Koleksiyona Git/ }).click()

  const badge = page.getByRole('article', { name: 'Denetim Rozeti' })
  await badge.getByRole('button', { name: 'Rozeti Al' }).click()
  await badge.getByRole('button', { name: 'Rozeti Tak' }).click()
  const icon = page.locator('.player').getByRole('img', { name: 'Denetim Rozeti' })
  await expect(icon).toBeVisible()
  await page.reload()
  await expect(icon).toBeVisible()
  await page.screenshot({ path: 'test-results/koleksiyon-1366.png', fullPage: true })
  await page.setViewportSize({ width: 375, height: 812 })
  await expect(page.getByRole('heading', { name: 'Rozet Koleksiyonu' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await page.screenshot({ path: 'test-results/koleksiyon-375.png', fullPage: true })
  await page.setViewportSize({ width: 1366, height: 768 })

  await page.goto('/#quests')
  await expect(event.getByRole('button', { name: /Ödül Alındı/ })).toBeVisible()
  await expect(event.getByRole('button', { name: 'Haftalık Ödülü Al' })).toHaveCount(0)
  await expect(page.locator('.level')).toContainText('100 / 500 XP')
})
