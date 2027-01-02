// @vitest-environment happy-dom
// "Sửa" brings the form into view, and only once the form holds the entry to change.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../../../domain/revenue'
import { DAY } from '../month/month.texts'
import { TODAY } from '../today/today.texts'

enableAutoUnmount(afterEach)

vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const entry = (id: string, amount: number): Entry => ({ id, date: '2026-03-10', amount, method: 'cash', note: '' })

/** What was scrolled to, how, and what its form showed at that very moment. */
let scrolled: { id: string; behavior?: string; title: string; amount?: string }[]
let reduced: boolean

const SCREENS = {
  today: {
    load: async () => (await import('../today/TodayView.vue')).default,
    form: 'today-form',
    title: TODAY.edit,
    open: null,
  },
  'a day of the month': {
    load: async () => (await import('../month/MonthView.vue')).default,
    form: 'day-form',
    title: DAY.edit,
    open: '10',
  },
}

const load = async (name: keyof typeof SCREENS) => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  store.commitEntries([entry('a', 111_000), entry('b', 222_000)], 'ok')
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
  scrolled = []
  const edit = async (amount: string) => {
    const row = wrapper.findAll('li').find((li) => li.text().includes(amount) && li.text().includes('Sửa'))
    const button = row?.findAll('button').find((b) => b.text() === 'Sửa')
    if (!button) throw new Error(`No "Sửa" for ${amount}`)
    await button.trigger('click')
    await flushPromises()
  }
  return { screen, edit }
}

beforeEach(() => {
  localStorage.clear()
  reduced = false
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) => ({ matches: reduced && query.includes('prefers-reduced-motion') }) as MediaQueryList,
  )
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element, how) {
    scrolled.push({
      id: this.id,
      behavior: typeof how === 'object' ? how.behavior : undefined,
      title: this.querySelector('.title')?.textContent?.trim() ?? '',
      amount: this.querySelector<HTMLInputElement>('input[id$="-amount"]')?.value,
    })
  })
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe.each(Object.keys(SCREENS) as (keyof typeof SCREENS)[])('"Sửa" on %s', (name) => {
  it('goes to the form once it shows the entry', async () => {
    const { screen, edit } = await load(name)
    await edit('111.000')
    expect(scrolled).toEqual([{ id: screen.form, behavior: 'smooth', title: screen.title, amount: '111.000' }])
  })
  it('goes there again for another entry while one is being changed', async () => {
    const { screen, edit } = await load(name)
    await edit('111.000')
    await edit('222.000')
    expect(scrolled).toHaveLength(2)
    expect(scrolled[1]).toMatchObject({ id: screen.form, title: screen.title, amount: '222.000' })
  })
  it('goes there at once for whoever asked for less motion', async () => {
    reduced = true
    const { edit } = await load(name)
    await edit('111.000')
    expect(scrolled.map((s) => s.behavior)).toEqual(['auto'])
  })
  it('goes there at once when the form is more than a screen away', async () => {
    const { screen, edit } = await load(name)
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return new DOMRect(0, this.id === screen.form ? -window.innerHeight - 1 : 0, 300, 200)
    })
    await edit('111.000')
    expect(scrolled.map((s) => s.behavior)).toEqual(['auto'])
  })
})
