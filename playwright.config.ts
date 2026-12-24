import {defineConfig} from '@playwright/test'
export default defineConfig({testDir:'tests',testMatch:'**/*.spec.ts',timeout:60000,workers:1,use:{baseURL:process.env.BASE_URL??'http://127.0.0.1:3000',launchOptions:{executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium'},viewport:{width:1366,height:768},trace:'retain-on-failure'}})
