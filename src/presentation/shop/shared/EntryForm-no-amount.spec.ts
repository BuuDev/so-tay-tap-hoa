// @vitest-environment happy-dom
// Pressing the button of the form without an amount: what is missing is said at the box itself.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../../../domain/revenue'
import { AMOUNT, ENTRY_FORM, ENTRY_LIST } from './entry.texts'

enableAutoUnmount(afterEach)

vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const entry = (id: string, amount: number): Entry => ({ id, date: '2026-03-10', amount, method: 'cash', note: '' })
const BOOK = [entry('a', 111_000), entry('b', 222_000)]

const SCREENS = {
  today: { load: async () => (await import('../today/TodayView.vue')).default, box: 'today-amount', open: null },
  'a day of the month': {
    load: async () => (await import('../month/MonthView.vue')).default,
    box: 'day-amount',
    open: '10',
  },
}

const load = async (name: keyof typeof SCREENS) => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  store.commitEntries(BOOK, 'ok')
  store.dismissToast()
  const screen = SCREENS[name]
  const wrapper = mount(await screen.load(), { attachTo: document.body })
  await flushPromises()
  if (screen.open) {
    await wrapper
      .findAll('#calendar-part button')
      .find((b) => b.text().startsWith(screen.open))
      ?.trigger('click')
    await flushPromises()
  }
  const box = () => wrapper.get<HTMLInputElement>(`input#${screen.box}`)
  const form = () => wrapper.findAll('form').find((f) => f.find(`#${screen.box}`).exists())
  const press = async (button: string, nth = 0) => {
    const found = wrapper.findAll('button').filter((b) => b.text() === button)[nth]
    if (!found) throw new Error(`No button "${button}"`)
    await found.trigger('click')
    await flushPromises()
  }
  const submit = async () => {
    await form()?.trigger('submit')
    await flushPromises()
  }
  const type = async (text: string) => {
    await box().setValue(text)
    await flushPromises()
  }
  /** What the box itself says is wrong with it, as it is read out. */
  const said = () =>
    (box().attributes('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent?.trim())
      .filter((text) => text === ENTRY_FORM.noAmount)
  const expectTold = () => {
    expect(said()).toEqual([ENTRY_FORM.noAmount])
    expect(box().attributes('aria-invalid')).toBe('true')
    expect(document.activeElement).toBe(box().element)
    expect(store.toast.value).toBeNull()
    expect(store.entries.value).toEqual(BOOK)
  }
  const expectNothingWrong = () => {
    expect(wrapper.text()).not.toContain(ENTRY_FORM.noAmount)
    expect(box().attributes('aria-invalid')).not.toBe('true')
  }
  return { store, wrapper, box, press, submit, type, expectTold, expectNothingWrong }
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe.each(Object.keys(SCREENS) as (keyof typeof SCREENS)[])('no amount yet, on %s', (name) => {
  it('is not mentioned before the button is pressed', async () => {
    ;(await load(name)).expectNothingWrong()
  })
  it('is told under the box of a new entry, and the cursor goes there', async () => {
    const { submit, expectTold } = await load(name)
    await submit()
    expectTold()
  })
  it('is told under the box when the amount of an old entry was cleared', async () => {
    const { press, type, submit, expectTold } = await load(name)
    await press(ENTRY_LIST.edit)
    await type('')
    await submit()
    expectTold()
  })
  it('is no longer told once a figure is typed, and the entry can be written', async () => {
    const { store, submit, type, expectNothingWrong } = await load(name)
    await submit()
    await type('5')
    expectNothingWrong()
    await type('50000')
    await submit()
    expectNothingWrong()
    expect(store.entries.value.map((e) => e.amount).sort()).toEqual([111_000, 222_000, 50_000].sort())
  })
  it('is no longer told once a button has put an amount in', async () => {
    const { submit, press, expectNothingWrong } = await load(name)
    await submit()
    await press(AMOUNT.quick[0]?.label ?? '')
    expectNothingWrong()
  })
  it('is no longer told when an entry is then changed', async () => {
    const { submit, press, box, expectNothingWrong } = await load(name)
    await submit()
    await press(ENTRY_LIST.edit)
    expect(box().element.value).not.toBe('')
    expectNothingWrong()
  })
  it('is no longer told when going from one entry being changed to another', async () => {
    const { submit, press, type, box, expectTold, expectNothingWrong } = await load(name)
    await press(ENTRY_LIST.edit, 0)
    await type('')
    await submit()
    expectTold()
    await press(ENTRY_LIST.edit, 1)
    expect(box().element.value).not.toBe('')
    expectNothingWrong()
  })
})
