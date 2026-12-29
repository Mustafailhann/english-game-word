import { expect, test } from '@playwright/test'
import { initial } from '../lib/engine'

test('Voice Studio in Profile and Practice switches neural voices and /api/tts validates input', async ({
  page,
  request,
}) => {
  const profile = initial()
  profile.setup = true
  await page.addInitScript(state => {
    if (sessionStorage.getItem('voice-profile-loaded')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data: state }))
    sessionStorage.setItem('voice-profile-loaded', 'true')
  }, JSON.parse(JSON.stringify(profile)))

  // 1. Validate /api/tts rejects empty text cleanly
  const badRes = await request.post('/api/tts', { data: { text: '   ', accent: 'en-US' } })
  expect(badRes.status()).toBe(400)

  // 2. Profile -> Seslendirme Stüdyosu allows picking Andrew (US Erkek)
  await page.goto('/#profile')
  const studio = page.getByRole('region', { name: 'Seslendirme Stüdyosu' })
  await expect(studio).toBeVisible()
  await expect(studio.getByRole('button', { name: /Örnek Cümleyle Sesi Test Et/ })).toBeVisible()

  await studio.getByLabel('Seslendirmen seçimi').selectOption('edge:en-US-AndrewMultilingualNeural')
  await expect(studio.locator('.tag')).toContainText('Andrew (US Erkek)')

  // 3. Dil Atölyesi compact voice selector reflects the same saved voice and can switch to Sonia (UK Kadın)
  await page.goto('/#practice')
  const compact = page.getByLabel('Seslendirmen')
  await expect(compact).toHaveValue('edge:en-US-AndrewMultilingualNeural')
  await compact.selectOption('edge:en-GB-SoniaNeural')
  await expect(compact).toHaveValue('edge:en-GB-SoniaNeural')

  // 4. Reload keeps voice selection persisted in localStorage
  await page.reload()
  await expect(page.getByLabel('Seslendirmen')).toHaveValue('edge:en-GB-SoniaNeural')
})
