import { test, expect } from '@playwright/test'
import { academies } from '../data/academy'
import { examQuestions } from '../data/exams'
import { initial } from '../lib/engine'

test('akademi konusu tamamlanır ve ilerleme yenilemeden sonra görünür', async ({ page }) => {
  const lesson = academies[0].lessons[0]
  await page.goto('/#academy')
  await page.getByRole('button', { name: lesson.title }).click()
  await page.getByRole('button', { name: 'IP address', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Kapat' }).click()
  await page.locator('.options').getByRole('button', { name: lesson.answer, exact: true }).click()
  await page.getByRole('button', { name: 'Devam Et' }).click()
  await page.reload()
  await expect(page.getByText('1/3 konu tamamlandı')).toBeVisible()
})

test('uzman sorusu, beş seçenek ve hata defteri döngüsü', async ({ page }) => {
  const question = examQuestions.find(q => q.id === 'duplicate')!
  await page.goto('/#exam')
  await page.getByLabel('Kategori', { exact: true }).selectOption('SQL')
  await page.getByLabel('Zorluk').selectOption('Uzman')
  await page.getByRole('button', { name: 'Öğrenme', exact: true }).click()
  await expect(page.locator('.options button')).toHaveCount(5)
  await page.getByRole('button', { name: question.choices[1], exact: true }).click()
  await expect(page.getByText(question.explanation)).toBeVisible()
  await page.getByRole('button', { name: 'Devam Et' }).click()
  await page.getByRole('button', { name: 'Sınav Merkezine Dön' }).click()
  await page.getByRole('button', { name: 'Hata Defterim · 1' }).click()
  await page.getByRole('button', { name: question.choices[0], exact: true }).click()
  await page.getByRole('button', { name: 'Devam Et' }).click()
  await page.getByRole('button', { name: 'Sınav Merkezine Dön' }).click()
  await expect(page.getByRole('button', { name: 'Hata Defterim · 0' })).toBeDisabled()
})

test('mülakat taslağı ve öz değerlendirme kalıcıdır', async ({ page }) => {
  await page.goto('/#exam')
  await page.getByRole('button', { name: 'Mülakata Başla' }).click()
  await page.getByLabel('İngilizce yanıtın').fill('I recently graduated with a degree in computer engineering.')
  await page.getByLabel('Geçmişimi kısa ve net anlattım.').check()
  await page.getByRole('button', { name: 'Örnek Yanıtı Göster' }).click()
  await expect(page.getByText(/In my final project/)).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Mülakata Başla' }).click()
  await expect(page.getByLabel('İngilizce yanıtın')).toHaveValue('I recently graduated with a degree in computer engineering.')
  await expect(page.getByLabel('Geçmişimi kısa ve net anlattım.')).toBeChecked()
})

test('bölüm sınavı ödülü yalnızca bir kez alınır', async ({ page }) => {
  const data = initial()
  data.lessons = 10
  await page.addInitScript(profile => {
    if (sessionStorage.getItem('chapter-profile')) return
    localStorage.setItem('auditquest:pending-v1', JSON.stringify({ id: 'local', data: profile, revision: 1 }))
    sessionStorage.setItem('chapter-profile', 'yes')
  }, data)
  await page.goto('/#exam')
  const topics = ['İngilizce kelime', 'İş İngilizcesi', 'Teknik İngilizce']
  const count = examQuestions.filter(question => topics.includes(question.category)).length
  for (const label of ['250 XP İçin Başla', 'Tekrar Çöz']) {
    await page.getByRole('button', { name: label, exact: true }).click()
    for (let i = 0; i < count; i++) {
      const prompt = await page.locator('h2[lang=en]').innerText()
      const question = examQuestions.find(question => question.prompt === prompt)!
      await page.getByRole('button', { name: question.choices[0], exact: true }).click()
    }
    await expect(page.getByText('Bölüm sınavını geçtin.')).toBeVisible()
    await expect(page.locator('.level')).toContainText('250 / 500 XP')
    await page.getByRole('button', { name: 'Sınav Merkezine Dön' }).click()
  }
})
