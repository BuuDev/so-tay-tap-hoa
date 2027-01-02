// pnpm run ui:check [--shots <folder>]
// Opens the built app on phones of several sizes and measures it. Ends with code 1 when a rule is broken.
import { mkdir } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { webkit } from 'playwright'
import { EXCEPTIONS } from './exceptions.mjs'
import { measureButton, measureScreen } from './measure.mjs'
import { openApp, openPhone, settle } from './phone.mjs'
import { MAIN_BUTTONS, PHONES, SCALES, SCREENS, SMALLEST } from './screens.mjs'
import { startSite } from './site.mjs'

const MIN_TAP = 44
const AT_ONCE = 6
const RULES = {
  a: 'trang cuộn ngang được, hoặc có thứ thò ra ngoài màn',
  b: 'số bị cắt',
  c: `nút hoặc ô nhỏ hơn ${MIN_TAP}px`,
  d: 'nút chính không thấy trọn lúc mới mở màn',
  '!': 'không mở được màn, hoặc trang báo lỗi',
}

const { values: options } = parseArgs({
  args: process.argv.slice(2).filter((word) => word !== '--'),
  options: { shots: { type: 'string' } },
})
const shots = options.shots && resolve(options.shots)

const sizeOf = ({ width, height }) => `${width}×${height}`
const isAccepted = ({ rule, text, classes = [] }) =>
  EXCEPTIONS.some((one) => one.rule === rule && one.text === text && classes.includes(one.inClass))

function createJobs() {
  const screens = [...PHONES, SMALLEST].flatMap((phone) =>
    Object.keys(SCALES).flatMap((scale) => SCREENS.map((screen) => ({ phone, scale, screen }))),
  )
  const { phone, scale, safeArea, cases } = MAIN_BUTTONS
  return [...screens, ...cases.map((screen) => ({ phone, scale, safeArea, screen, mainButton: screen.name }))]
}

async function measure(page, { phone, mainButton }) {
  if (mainButton) {
    const problem = await page.evaluate(measureButton, mainButton)
    return problem ? [{ rule: 'd', what: `"${mainButton}": ${problem}` }] : []
  }
  const found = await page.evaluate(measureScreen, { width: phone.width, minTap: MIN_TAP })
  return phone.sidewaysOnly ? found.filter(({ rule }) => rule === 'a') : found
}

async function run(job, browser, url, outside) {
  const { phone, scale, safeArea, screen } = job
  const failures = []
  const broken = (error) => failures.push({ rule: '!', what: String(error.message).split('\n')[0] })
  const { unit, empty } = screen
  const context = await openPhone(browser, url, { phone, scale, safeArea, unit, empty, outside })
  try {
    const page = await context.newPage()
    page.on('pageerror', broken)
    await openApp(page, url)
    await settle(page)
    await screen.open(page)
    await settle(page)
    if (shots) await page.screenshot({ path: join(shots, `${screen.id}-${phone.width}-${scale}.png`) })
    failures.push(...(await measure(page, job)))
  } catch (error) {
    broken(error)
  } finally {
    await context.close()
  }
  return {
    job,
    failures: failures.filter((one) => !isAccepted(one)),
    accepted: failures.filter((one) => isAccepted(one)).length,
  }
}

async function runAll(browser, url, outside) {
  const waiting = createJobs()
  const results = []
  const worker = async () => {
    for (let job = waiting.shift(); job; job = waiting.shift()) results.push(await run(job, browser, url, outside))
  }
  await Promise.all(Array.from({ length: AT_ONCE }, worker))
  return results
}

function printTable(results) {
  const table = {}
  for (const { name } of SCREENS) {
    const ofScreen = results.filter(({ job }) => !job.mainButton && job.screen.name === name)
    table[name] = Object.fromEntries(
      [SMALLEST, ...PHONES].map((phone) => {
        const count = ofScreen
          .filter(({ job }) => job.phone === phone)
          .reduce((sum, { failures }) => sum + failures.length, 0)
        return [sizeOf(phone), count === 0 ? 'đạt' : `${count} lỗi`]
      }),
    )
  }
  console.table(table)
  const { phone, scale, safeArea } = MAIN_BUTTONS
  console.log(`Nút chính ở ${sizeOf(phone)}, cỡ ${SCALES[scale]}, vùng an toàn ${safeArea.top}/${safeArea.bottom}:`)
  for (const { job, failures } of results.filter(({ job }) => job.mainButton)) {
    console.log(`  ${failures.length === 0 ? 'đạt' : 'LỖI'}  ${job.mainButton} (${job.screen.note})`)
  }
}

/** The same thing on several phones is one line, with the phones after it. */
function printFailures(results) {
  const places = new Map()
  for (const { job, failures } of results) {
    for (const { rule, what } of failures) {
      const line = `(${rule}) ${job.screen.name}: ${what}`
      places.set(line, [...(places.get(line) ?? []), `${job.phone.width} ${SCALES[job.scale]}`])
    }
  }
  for (const [rule, meaning] of Object.entries(RULES)) {
    const lines = [...places].filter(([line]) => line.startsWith(`(${rule})`)).sort()
    if (lines.length === 0) continue
    console.log(`\n(${rule}) ${meaning}`)
    for (const [line, where] of lines) console.log(`  ${line.slice(4)}  [${[...new Set(where)].sort().join(', ')}]`)
  }
}

async function launch() {
  try {
    return await webkit.launch()
  } catch (error) {
    console.error(error.message)
    console.error('\nChưa có WebKit? Cài một lần bằng: pnpm exec playwright install webkit')
    process.exit(2)
  }
}

const started = Date.now()
const browser = await launch()
const site = await startSite()
const outside = new Set()
if (shots) await mkdir(shots, { recursive: true })
const results = await runAll(browser, site.url, outside)
await browser.close()
await site.stop()

printTable(results)
printFailures(results)
const failed = results.reduce((sum, { failures }) => sum + failures.length, 0)
const accepted = results.reduce((sum, one) => sum + one.accepted, 0)
console.log(`\n${results.length} lượt mở màn, ${failed} lỗi, ${accepted} chỗ thuộc ngoại lệ đã biết.`)
if (outside.size > 0) console.log(`Đã chặn lời gọi ra ngoài: ${[...outside].join(', ')}`)
if (shots) console.log(`Ảnh: ${shots}`)
console.log(`Hết ${Math.round((Date.now() - started) / 1000)} giây.`)
process.exitCode = failed > 0 ? 1 : 0
