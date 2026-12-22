// Generates the README screenshots (docs/screenshots/<lang>/<device>-<shot>.jpg).
//
//   npm run build && npm run screenshots
//
// Serves dist/ with `vite preview` and drives Chrome (falls back to bundled Chromium) through Playwright.
// Needs network (Fandom, rss2json). The Tumblr gallery is NOT captured on purpose: it shows other people's posts
// and needs a private-ish API key. Speech recognition is faked so the mic flow can be shown headless.
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'

const PORT = 4173
const BASE = `http://localhost:${PORT}`
const OUT = 'docs/screenshots'
const CHAR = '/wiki/Peter_Parker_(Earth-616)'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// language -> devices to capture (EN full set, ES desktop + mobile keeps the repo light)
const RUNS = {
  en: ['desktop', 'tablet', 'mobile'],
  es: ['desktop', 'mobile']
}
const DEVICES = {
  desktop: { viewport: { width: 1440, height: 900 }, colorScheme: 'dark' },
  tablet: { viewport: { width: 820, height: 1180 }, hasTouch: true, colorScheme: 'light' },
  mobile: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, colorScheme: 'dark' }
}

rmSync(OUT, { recursive: true, force: true })
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' })

async function ready() {
  for (let i = 0; i < 40; i++) {
    try { if ((await fetch(BASE)).ok) return } catch {}
    await wait(250)
  }
  throw new Error('preview server did not start')
}

// fake Web Speech API: says "spiderman" shortly after start()
const fakeSpeech = () => {
  window.SpeechRecognition = class {
    start() {
      setTimeout(() => {
        this.onstart?.()
        setTimeout(() => {
          this.onresult?.({ results: [Object.assign([{ transcript: 'spiderman' }], { isFinal: true })] })
          this.onend?.()
        }, 600)
      }, 50)
    }
    stop() { this.onend?.() }
  }
}

async function capture(browser, lang, device, extra = {}) {
  const ctx = await browser.newContext({ ...DEVICES[device], ...extra })
  await ctx.addInitScript(fakeSpeech)
  await ctx.addInitScript((l) => localStorage.setItem('pepper-lang', l), lang)
  const page = await ctx.newPage()
  const dir = `${OUT}/${lang}`
  mkdirSync(dir, { recursive: true })
  const shot = (n) => page.screenshot({ path: `${dir}/${device}-${n}.jpg`, type: 'jpeg', quality: 78 })

  await page.goto(BASE)
  for (const key of [0, 1]) {
    await page.locator('.chat__chips button').nth(key).click()
    await wait(3000)
  }
  await shot('chat')

  await page.goto(BASE + '/news')
  await page.waitForSelector('.card', { timeout: 20000 })
  await page.waitForLoadState('networkidle').catch(() => {})
  await shot('home')

  // voice search (mocked): "spiderman" -> suggestions for Spider-Man
  await page.click('.mic')
  await page.waitForSelector('.suggest li', { timeout: 15000 })
  await wait(700)
  await shot('voice')

  await page.goto(BASE + CHAR)
  await page.waitForSelector('.detail', { timeout: 30000 })
  await wait(2000)
  await shot('detail')

  await page.evaluate(() => window.scrollTo(0, document.querySelector('.bubble').getBoundingClientRect().top + scrollY - 90))
  await wait(500)
  await shot('summary')

  await page.evaluate(() => document.getElementById('gallery').scrollIntoView())
  await wait(1500)
  await shot('gallery')

  await page.locator('.shot-card').nth(1).click()
  await page.waitForSelector('.lb')
  await wait(1500)
  await shot('lightbox')
  await ctx.close()
}

try {
  await ready()
  let browser
  try { browser = await chromium.launch({ channel: 'chrome' }) } catch { browser = await chromium.launch() }
  for (const [lang, devices] of Object.entries(RUNS)) for (const d of devices) await capture(browser, lang, d)

  // same detail page forced to the light theme (desktop)
  const ctx = await browser.newContext({ ...DEVICES.desktop })
  await ctx.addInitScript(() => { localStorage.setItem('pepper-theme', 'light'); localStorage.setItem('pepper-lang', 'en') })
  const page = await ctx.newPage()
  await page.goto(BASE + CHAR)
  await page.waitForSelector('.detail', { timeout: 30000 })
  await wait(2000)
  await page.screenshot({ path: `${OUT}/en/desktop-detail-light.jpg`, type: 'jpeg', quality: 78 })
  // Iron Man theme (desktop, English)
  const iron = await browser.newContext({ ...DEVICES.desktop })
  await iron.addInitScript(() => { localStorage.setItem('pepper-theme', 'ironman'); localStorage.setItem('pepper-lang', 'en') })
  const ip = await iron.newPage()
  await ip.goto(BASE + CHAR)
  await ip.waitForSelector('.detail', { timeout: 30000 })
  await wait(2000)
  await ip.screenshot({ path: `${OUT}/en/desktop-ironman.jpg`, type: 'jpeg', quality: 78 })
  await browser.close()
  console.log('screenshots saved in', OUT)
} finally {
  server.kill()
}
