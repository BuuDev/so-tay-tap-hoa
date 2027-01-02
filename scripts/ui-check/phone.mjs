// One phone with the app on it, not signed in, holding the made-up book.
import { NOW, storedBook } from './book.mjs'

const SETTLE_MS = 100

export async function openPhone(browser, url, { phone, scale, unit = 1000, empty = false, safeArea, outside }) {
  const context = await browser.newContext({
    viewport: { width: phone.width, height: phone.height },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    serviceWorkers: 'block',
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
  })
  context.setDefaultTimeout(10_000)
  await context.route(
    (address) => address.origin !== new URL(url).origin,
    (route) => {
      outside.add(new URL(route.request().url()).origin)
      return route.abort()
    },
  )
  if (safeArea) await pretendSafeArea(context, safeArea)
  await context.addInitScript((stored) => {
    for (const [key, value] of Object.entries(stored)) localStorage.setItem(key, value)
  }, storedBook({ scale, unit, empty }))
  return context
}

export async function openApp(page, url) {
  await page.clock.setFixedTime(new Date(NOW))
  await page.goto(url)
  await page.locator('#today-amount').waitFor()
  await page.evaluate(() => document.fonts.ready)
}

/** A browser on a computer has no notch: the styles are served with its size written in. */
async function pretendSafeArea(context, { top, bottom }) {
  await context.route(/\.css$/, async (route) => {
    const response = await route.fetch()
    const body = (await response.text())
      .replaceAll('env(safe-area-inset-top)', `${top}px`)
      .replaceAll('env(safe-area-inset-bottom)', `${bottom}px`)
    return route.fulfill({ response, body })
  })
}

/** Waits until nothing moves: a screen that is still coming in measures wrong. */
export async function settle(page) {
  await page.waitForTimeout(SETTLE_MS)
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map((animation) => animation.finished)))
  let before = NaN
  for (let now = await scrollOf(page); now !== before; now = await scrollOf(page)) {
    before = now
    await page.waitForTimeout(SETTLE_MS)
  }
}
const scrollOf = (page) => page.evaluate(() => window.scrollY)
