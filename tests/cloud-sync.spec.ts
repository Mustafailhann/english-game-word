import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { starter } from '../data/words'
import { answer, initial, newLesson, type State } from '../lib/engine'

test.skip(process.env.AUDITQUEST_CLOUD_TEST !== '1', 'Supabase test ayarlarıyla derlenen üretim sunucusunda çalışır.')

const url = 'http://127.0.0.1:54321'
const firstAccount = '10000000-0000-0000-0000-000000000001'
const otherAccount = '10000000-0000-0000-0000-000000000002'
type Row = { revision: number; payload: State; saved_at: string }

function mockSupabase() {
  const rows = new Map<string, Row>()
  const tokens = new Map<string, string>()
  const headers = {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info, x-supabase-api-version, prefer',
    'access-control-expose-headers': 'content-range',
  }

  async function mount(context: BrowserContext) {
    let disconnected = false
    // Route handlers replace Supabase even when Chromium networking is offline.
    // Keep that API unreachable and make the offline signal survive a reload.
    await context.addInitScript(() => {
      const native = Object.getOwnPropertyDescriptor(Navigator.prototype, 'onLine')?.get
      Object.defineProperty(navigator, 'onLine', { configurable: true, get: () =>
        sessionStorage.getItem('auditquest-e2e-offline') === 'yes' ? false : native?.call(navigator) ?? true,
      })
    })
    await context.route(url + '/**', async route => {
      if (disconnected) { await route.abort('internetdisconnected'); return }
      const req = route.request()
      const path = new URL(req.url()).pathname
      if (req.method() === 'OPTIONS') { await route.fulfill({ status: 204, headers }); return }
      const reply = (json: unknown, status = 200) => route.fulfill({ status, json, headers })
      if (path === '/auth/v1/token') {
        const { email, password } = req.postDataJSON()
        if (password !== 'test-password-123') {
          await reply({ error_code: 'invalid_credentials', msg: 'Invalid login credentials' }, 400)
          return
        }
        const id = email === 'two@example.test' ? otherAccount : firstAccount
        const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')
        const exp = Math.floor(Date.now() / 1000) + 3600
        const access = [encode({ alg: 'HS256', typ: 'JWT' }), encode({ sub: id, exp, role: 'authenticated' }), 'dGVzdA'].join('.')
        tokens.set(access, id)
        await reply({ access_token: access, refresh_token: id, token_type: 'bearer', expires_in: 3600,
          expires_at: exp, user: { id, email, aud: 'authenticated', role: 'authenticated' } })
        return
      }
      if (path === '/auth/v1/signup') {
        const { email } = req.postDataJSON()
        await reply({ id: firstAccount, email, aud: 'authenticated', role: 'authenticated' })
        return
      }
      const token = req.headers().authorization?.split(' ')[1]
      const account = token && tokens.get(token)
      if (!account) { await reply({ message: 'Unauthorized', code: '42501' }, 401); return }
      if (path === '/auth/v1/logout') { await route.fulfill({ status: 204, headers }); return }
      if (path === '/rest/v1/auditquest_progress') {
        const filter = new URL(req.url()).searchParams.get('user_id')
        await reply(filter === 'eq.' + account && rows.has(account) ? [rows.get(account)] : [])
        return
      }
      if (path === '/rest/v1/rpc/save_auditquest_progress') {
        const { p_user_id: user, p_expected_revision: rev, p_payload: payload } = req.postDataJSON()
        if (user !== account) { await reply({ code: '42501', message: 'Forbidden' }, 403); return }
        if ((rows.get(account)?.revision ?? 0) !== rev) { await reply(null); return }
        rows.set(account, { revision: rev + 1, payload, saved_at: new Date().toISOString() })
        await reply(rev + 1)
        return
      }
      await reply({ message: 'Unknown mock endpoint' }, 404)
    })
    return async (offline: boolean) => {
      disconnected = offline
      await context.setOffline(offline)
      await Promise.all(context.pages().map(page => page.evaluate(value => {
        sessionStorage.setItem('auditquest-e2e-offline', value ? 'yes' : 'no')
        dispatchEvent(new Event(value ? 'offline' : 'online'))
      }, offline)))
    }
  }
  return { mount, rows }
}

async function signIn(page: Page, email: string) {
  await page.getByLabel('E-posta', { exact: true }).fill(email)
  await page.getByLabel('Parola', { exact: true }).fill('test-password-123')
  await page.getByRole('button', { name: 'Giriş Yap', exact: true }).click()
  await expect(page.getByText(email, { exact: true })).toBeVisible()
}

async function connect(page: Page) {
  await page.getByRole('button', { name: 'Bu Cihazı Bağla', exact: true }).click()
  await page.getByRole('button', { name: 'Eşitlemeyi Aç', exact: true }).click()
  await expect(page.getByText(/Eşitleme açık/)).toBeVisible()
}

async function changeName(page: Page, name: string) {
  await page.getByLabel('Adın', { exact: true }).fill(name)
  await page.getByRole('button', { name: 'Tercihleri Kaydet', exact: true }).click()
}

test('iki cihaz çevrimdışı çalışır, çakışmayı gösterir ve seçilmeyen kopyayı indirir', async ({ browser }) => {
  const setup = mockSupabase()
  const first = await browser.newContext({ acceptDownloads: true })
  const second = await browser.newContext({ acceptDownloads: true })
  try {
    const offlineA = await setup.mount(first)
    const offlineB = await setup.mount(second)
    const a = await first.newPage()
    const b = await second.newPage()
    const existing = initial()
    existing.setup = true
    existing.prefs.name = 'Eski İlerleme'
    answer(existing, starter[0], 0, true, false, 1000)
    newLesson(existing, starter, 'Ders', starter[1])
    await a.addInitScript(data => {
      if (sessionStorage.getItem('existing-profile-loaded')) return
      localStorage.setItem('auditquest:pending-v1', JSON.stringify({ revision: 1, data }))
      sessionStorage.setItem('existing-profile-loaded', 'true')
    }, existing)
    await a.goto('/#profile')
    await signIn(a, 'one@example.test')
    expect(setup.rows.size).toBe(0)
    await connect(a)
    await expect.poll(() => setup.rows.get(firstAccount)?.payload.xp).toBe(existing.xp)
    await b.goto('/#profile')
    await signIn(b, 'one@example.test')
    await connect(b)
    await expect(b.getByLabel('Adın', { exact: true })).toHaveValue('Eski İlerleme')
    await expect(b.locator('.level')).toContainText('15 / 500 XP')
    await b.goto('/#learn')
    await expect(b.locator('.lesson h2')).toHaveText(starter[1].en)
    await b.goto('/#profile')

    for (const device of [a, b]) {
      await device.waitForFunction(async () => {
        if (!navigator.serviceWorker.controller) return false
        const cache = await caches.open('auditquest-shell-v6')
        const items = await cache.keys()
        return items.some(item => item.url.includes('/_next/static/chunks/app/page-'))
      })
    }
    await offlineA(true)
    await offlineB(true)
    await changeName(a, 'Cihaz A')
    await changeName(b, 'Cihaz B')
    await b.reload()
    await expect(b.getByLabel('Adın', { exact: true })).toHaveValue('Cihaz B')
    await expect(b.getByText(/Çevrimdışısın/)).toBeVisible()
    expect(setup.rows.get(firstAccount)?.payload.prefs.name).toBe('Eski İlerleme')

    await offlineA(false)
    await expect.poll(() => setup.rows.get(firstAccount)?.payload.prefs.name).toBe('Cihaz A')
    await offlineB(false)
    await expect(b.getByText(/Her iki cihazda değişiklik var/)).toBeVisible()
    await expect(b.getByLabel('Adın', { exact: true })).toHaveValue('Cihaz B')
    await b.getByRole('button', { name: 'Bulut Kopyasını Kullan', exact: true }).click()
    await expect(b.getByLabel('Adın', { exact: true })).toHaveValue('Cihaz A')
    const downloaded = b.waitForEvent('download')
    await b.getByRole('button', { name: /Cihaz Kopyasını İndir/ }).click()
    const exported = JSON.parse(await readFile(await (await downloaded).path(), 'utf8'))
    expect(exported.prefs.name).toBe('Cihaz B')
    expect(exported.xp).toBe(existing.xp)
    expect(exported.lesson.queue[0].id).toBe(starter[1].id)

    await b.getByRole('button', { name: 'Çıkış Yap', exact: true }).click()
    await signIn(b, 'two@example.test')
    await expect(b.getByText(/profil başka bir hesaba bağlı/)).toBeVisible()
    expect(setup.rows.get(otherAccount)).toBeUndefined()
  } finally {
    await first.close()
    await second.close()
  }
})

test('giriş hatası yerel profili etkilemez ve kayıt e-posta doğrulaması ister', async ({ page, context }) => {
  const setup = mockSupabase()
  await setup.mount(context)
  await page.goto('/#profile')
  const email = page.getByLabel('E-posta', { exact: true })
  const password = page.getByLabel('Parola', { exact: true })
  await email.fill('one@example.test')
  await password.fill('incorrect-password')
  await page.getByRole('button', { name: 'Giriş Yap', exact: true }).click()
  await expect(page.getByText(/Giriş yapılamadı/)).toBeVisible()
  await expect(page.getByLabel('Adın', { exact: true })).toHaveValue('Mustafa')
  await password.fill('test-password-123')
  await page.getByRole('button', { name: 'Hesap Oluştur', exact: true }).click()
  await expect(page.getByText(/E-postana gelen doğrulama/)).toBeVisible()
  expect(setup.rows.size).toBe(0)
})
