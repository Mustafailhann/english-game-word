import {existsSync} from 'node:fs'
import {defineConfig} from '@playwright/test'
// Use CHROMIUM_PATH, then the system Chromium, then Playwright's own browser (CI).
const executablePath=process.env.CHROMIUM_PATH||(existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
export default defineConfig({testDir:'tests',testMatch:'**/*.spec.ts',timeout:60000,workers:1,use:{baseURL:process.env.BASE_URL??'http://127.0.0.1:3000',launchOptions:{executablePath},viewport:{width:1366,height:768},trace:'retain-on-failure'}})
