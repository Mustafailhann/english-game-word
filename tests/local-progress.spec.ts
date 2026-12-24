import { expect, test, type Page } from '@playwright/test'

async function saveName(page: Page, name: string) {
  await page.getByLabel('Adın', { exact: true }).fill(name)
  await page.getByRole('button', { name: 'Tercihleri Kaydet' }).click()
}

test('two tabs preserve the first committed profile and offer the conflicting copy', async ({ page, context }) => {
  const second = await context.newPage()
  await page.goto('/#profile')
  await second.goto('/#profile')
  await expect(page.getByLabel('Adın', { exact: true })).toBeVisible()
  await expect(second.getByLabel('Adın', { exact: true })).toBeVisible()
  await saveName(page, 'Deniz')
  await expect.poll(() => page.evaluate(() => new Promise<string>(resolve => {
    const request = indexedDB.open('AuditQuest')
    request.onsuccess = () => {
      const database = request.result
      const row = database.transaction('profiles').objectStore('profiles').get('local')
      row.onsuccess = () => { resolve(row.result?.data.prefs.name); database.close() }
      row.onerror = () => { resolve(''); database.close() }
    }
  }))).toBe('Deniz')

  await saveName(second, 'Mert')
  await expect(second.getByText(/Başka bir sekme daha yeni/)).toBeVisible()
  await saveName(second, 'Ece')
  await second.reload()
  await expect(second.getByLabel('Adın', { exact: true })).toHaveValue('Deniz')
  await expect(second.getByRole('button', { name: /Ece.*Kopyayı İndir/ })).toBeVisible()
})
