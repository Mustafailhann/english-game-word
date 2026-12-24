import { expect, test } from '@playwright/test'
import { seed } from '../data/words'
import { answer, initial } from '../lib/engine'

test('statistics show weak spots and start a remedial lesson', async ({ page }) => {
  const now = Date.parse('2026-12-24T12:00:00Z')
  const profile = initial()
  profile.setup = true
  const weak = seed.filter(w => w.cat === 'Network').slice(0, 8)
  for (const w of weak) answer(profile, w, 0, false, false, 900, now - 60_000)
  await page.clock.setFixedTime(new Date(now))
  await page.addInitScript(state => {
    if (sessionStorage.getItem('insights-profile-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('insights-profile-loaded', 'true')
  }, JSON.parse(JSON.stringify(profile)))

  await page.goto('/#stats')
  const panel = page.getByRole('region', { name: 'Zayıf noktalar ve öneriler' })
  await expect(panel).toBeVisible()
  await expect(panel.getByText('Network alanında doğruluk %0')).toBeVisible()
  await expect(panel.getByRole('button', { name: new RegExp(weak[0].en) })).toBeVisible()

  await panel.getByRole('button', { name: /Zayıf kelimeleri güçlendir/ }).click()
  await expect(page.getByText(/^Zayıf · 1 \//)).toBeVisible()
  const term = await page.locator('.lesson h2').innerText()
  expect(weak.some(w => w.en === term || w.tr === term)).toBe(true)
})
