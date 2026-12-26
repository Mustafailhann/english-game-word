import { expect, test } from '@playwright/test'
import { blankDay, initial, offset } from '../lib/engine'

test('streak banner, readiness score, weekly report, and reminder card render properly', async ({ page }) => {
  const now = Date.parse('2026-12-26T12:00:00Z')
  const profile = initial()
  profile.setup = true
  profile.days[offset('2026-12-26', -2)] = { ...blankDay(), xp: 90, words: 4, attempts: 5, correct: 4, seconds: 300 }
  profile.days[offset('2026-12-26', -1)] = { ...blankDay(), xp: 120, words: 6, attempts: 8, correct: 7, seconds: 420 }
  profile.cases = { 0: 4, 1: 3 }

  await page.clock.setFixedTime(new Date(now))
  await page.addInitScript(state => {
    if (sessionStorage.getItem('motivation-profile-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('motivation-profile-loaded', 'true')
  }, JSON.parse(JSON.stringify(profile)))

  // Dashboard shows streak-at-risk banner
  await page.goto('/')
  const banner = page.getByRole('region', { name: 'Seri koruması' })
  await expect(banner).toBeVisible()
  await expect(banner).toContainText('2 gün')

  // Stats shows readiness and weekly report
  await page.goto('/#stats')
  const readinessPanel = page.getByRole('region', { name: 'Mülakat ve Denetim Hazırlığı' })
  await expect(readinessPanel).toBeVisible()
  await expect(readinessPanel).toContainText('2 / 15')

  const weeklyPanel = page.getByRole('region', { name: 'Haftalık Özet' })
  await expect(weeklyPanel).toBeVisible()
  await expect(weeklyPanel).toContainText('2 / 7')
  await expect(weeklyPanel).toContainText('210')

  // Profile shows reminder notifications card
  await page.goto('/#profile')
  await expect(page.getByRole('region', { name: 'Seri ve Hatırlatma Bildirimleri' })).toBeVisible()
})
