// @vitest-environment happy-dom
// Which step of the tax guide is unfolded, and when the next thing to do is pointed out.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

enableAutoUnmount(afterEach)
vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const [DURING, IN_JANUARY, LATE] = [new Date(2026, 5, 15, 12), new Date(2027, 0, 10, 12), new Date(2027, 1, 1, 12)]

const load = async (now: Date, { amount = 1_000, ticked = [] as string[] } = {}) => {
  vi.setSystemTime(now)
  vi.resetModules()
  const store = await import('../../../composition/shop')
  store.commitEntries([{ id: 'a', date: '2026-03-05', amount, method: 'cash', note: '' }], 'ok')
  store.updateSettings({ taxSteps: { '2026': ticked } })
  store.viewYear.value = 2026
  const wrapper = mount((await import('./TaxView.vue')).default, { attachTo: document.body })
  await flushPromises()
  const steps = () => wrapper.findAll('ol.steps details')
  /** The numbers, from 1, of the steps that are unfolded. */
  const unfolded = () => steps().flatMap((step, i) => ((step.element as HTMLDetailsElement).open ? [i + 1] : []))
  const tick = async (number: number) => {
    await steps()[number - 1]!.get('button[aria-pressed]').trigger('click')
    await flushPromises()
  }
  return { store, wrapper, steps, unfolded, tick }
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

const ids = async () => {
  const { DONE_STEP, revenueNoticeGuide } = await import('../../../domain/tax')
  const all = revenueNoticeGuide({ year: 2026, total: 1, taxCode: '', emptyMonths: [] }).map((step) => step.id)
  return { all, DONE_STEP }
}

describe('the steps of the guide', () => {
  it.each([DURING, IN_JANUARY, LATE])('open at the first one alone on %s', async (now) => {
    expect((await load(now)).unfolded()).toEqual([1])
  })
  it('open at the first one not ticked', async () => {
    const { all } = await ids()
    expect((await load(IN_JANUARY, { ticked: [all[0]!, all[2]!] })).unfolded()).toEqual([2])
  })
  it('fold the one just ticked and unfold the next', async () => {
    const { store, unfolded, tick } = await load(IN_JANUARY)
    await tick(1)
    expect(store.settings.taxSteps['2026']).toEqual([(await ids()).all[0]])
    expect(unfolded()).toEqual([2])
  })
  it('are all folded once the year is reported', async () => {
    const { all, DONE_STEP } = await ids()
    expect((await load(IN_JANUARY, { ticked: [DONE_STEP] })).unfolded()).toEqual([])
    const { unfolded, tick, steps } = await load(IN_JANUARY, { ticked: all.filter((id) => id !== DONE_STEP) })
    expect(unfolded()).toEqual([all.indexOf(DONE_STEP) + 1])
    await tick(steps().length)
    expect(unfolded()).toEqual([])
  })
  it.each([DURING, IN_JANUARY])('are all folded when the year went over the threshold, on %s', async (now) => {
    expect((await load(now, { amount: 1_000_000_001 })).unfolded()).toEqual([])
  })
})

describe('"Việc cần làm tiếp"', () => {
  const TITLE = 'Việc cần làm tiếp'

  it.each([
    ['in January', IN_JANUARY],
    ['after the deadline', LATE],
  ])('names the step to do %s', async (_name, now) => {
    const { all } = await ids()
    const { wrapper } = await load(now, { ticked: [all[0]!] })
    expect(wrapper.text()).toContain(TITLE)
    expect(wrapper.text()).toContain('Bước 2:')
  })
  it('is not there while the year is still going', async () => {
    expect((await load(DURING)).wrapper.text()).not.toContain(TITLE)
  })
  it('is not there once the year is reported or went over', async () => {
    const { DONE_STEP } = await ids()
    expect((await load(IN_JANUARY, { ticked: [DONE_STEP] })).wrapper.text()).not.toContain(TITLE)
    expect((await load(IN_JANUARY, { amount: 1_000_000_001 })).wrapper.text()).not.toContain(TITLE)
  })
})
