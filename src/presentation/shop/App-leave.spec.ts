// @vitest-environment happy-dom
// Changing an entry on Today and then pressing something else there: a notice that leads to another screen, or another
// entry. The way to another day is not there meanwhile. Leaving by the tabs and by signing in is in App-edit.spec.ts.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import type { ViewName } from '../../composition/shop'
import type { SyncStatus } from '../../composition/sync'
import { displayDate, type Entry } from '../../domain/revenue'
import { ENTRY_FORM, ENTRY_LIST, UNFINISHED } from './shared/entry.texts'
import { PARTS } from './shared/openPart'
import { NOTICES, TODAY } from './today/today.texts'

enableAutoUnmount(afterEach)

const fake = vi.hoisted(() => ({ sync: null as unknown }))
vi.mock('../../composition/sync', () => ({
  get sync() {
    return fake.sync
  },
  AuthError: class extends Error {},
}))

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
const DEVICE = ['userAgent', 'standalone', 'maxTouchPoints'] as const

const entry = (id: string, date: string, amount: number): Entry => ({ id, date, amount, method: 'cash', note: '' })
const MARCH = { today: '2026-03-10', yesterday: '2026-03-09' }
const JANUARY = { today: '2027-01-10', yesterday: '2027-01-09' }
const ASKED = UNFINISHED.edit(100_000, 250_000)
const EARLIER = 'Câu đã hiện từ trước.'

interface Setup {
  days?: typeof MARCH
  status?: SyncStatus
  phone?: string
  iphone?: boolean
}

/** What the page was scrolled to, and whether it was unfolded by then. */
let scrolled: { id: string; folded: boolean }[]

/** The app with one entry of 100.000 on each of the two days; Month and the year were left somewhere else. */
const load = async ({ days = MARCH, status = 'none', phone = '', iphone = false }: Setup = {}, more: Entry[] = []) => {
  vi.setSystemTime(new Date(`${days.today}T12:00:00`))
  if (iphone) {
    for (const [name, value] of Object.entries({ userAgent: IPHONE, standalone: false, maxTouchPoints: 5 })) {
      Object.defineProperty(navigator, name, { configurable: true, value })
    }
  }
  vi.resetModules()
  const account = ref(status === 'none' ? null : { id: 'u1', phone })
  fake.sync = { account, status: ref(status), pendingCount: ref(0) }
  const store = await import('../../composition/shop')
  const book = [entry('a', days.today, 100_000), entry('b', days.yesterday, 100_000), ...more]
  store.commitEntries(book, 'ok')
  store.viewMonth.value = '2025-11'
  store.viewYear.value = 2024
  store.monthMode.value = 'notebook'
  store.notify('ok', EARLIER)
  const wrapper = mount((await import('./App.vue')).default, { attachTo: document.body })
  await flushPromises()
  const press = async (name: string, within = 'main', nth = 0) => {
    const button = wrapper.findAll(`${within} button`).filter((b) => b.text() === name)[nth]
    if (!button) throw new Error(`No button "${name}" in ${within}`)
    await button.trigger('click')
    await flushPromises()
  }
  const amount = () => wrapper.get<HTMLInputElement>('input#today-amount')
  const question = () =>
    wrapper
      .findAll<HTMLDialogElement>('dialog')
      .find((d) => d.element.open)
      ?.text() ?? null
  /** Starts changing the entry of the day on screen. */
  const edit = async (typed?: string) => {
    await press(ENTRY_LIST.edit)
    if (typed !== undefined) await amount().setValue(typed)
    scrolled = []
  }
  /** Everything a way out of the form could have touched. */
  const place = () => ({
    view: store.view.value,
    day: store.todayDraft.day,
    month: store.viewMonth.value,
    year: store.viewYear.value,
    mode: store.monthMode.value,
    message: store.toast.value?.text,
    pressed: wrapper.findAll('#today-form [aria-pressed="true"]').map((b) => b.text()),
    entries: [...store.entries.value],
  })
  return { store, wrapper, book, press, amount, question, edit, place }
}
type App = Awaited<ReturnType<typeof load>>

/** The change is still being typed, and saving it still changes that very entry. */
const expectStillEditing = async ({ store, press, amount, book }: App, id: string) => {
  expect(amount().element.value).toBe('250.000')
  await press(ENTRY_FORM.saveChange)
  expect(store.entries.value).toHaveLength(book.length)
  expect(store.entries.value).toEqual(
    expect.arrayContaining(book.map((e) => (e.id === id ? { ...e, amount: 250_000 } : e))),
  )
}

beforeEach(() => {
  localStorage.clear()
  scrolled = []
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.stubGlobal('matchMedia', (media: string) => ({ matches: false, media }))
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element) {
    scrolled.push({ id: this.id, folded: this instanceof HTMLDetailsElement && !this.open })
  })
})
afterEach(() => {
  for (const name of DEVICE) Reflect.deleteProperty(navigator, name)
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

/** Every notice that leads to another screen, with what makes it show; `part` is where on that screen it leads. */
const NOTICE_WAYS: [name: string, setup: Setup, button: string, to: ViewName, part: string | null][] = [
  ['"Xem cách báo"', { days: JANUARY }, NOTICES.taxOpen, 'tax', null],
  ['"Mở phần sao lưu" of the reminder', {}, NOTICES.backupOpen, 'settings', PARTS.backup],
  [
    '"Mở phần sao lưu" once signed out of an account without a number',
    { status: 'signed-out' },
    NOTICES.backupOpen,
    'settings',
    PARTS.backup,
  ],
  ['"Xem cách thêm"', { iphone: true }, NOTICES.installHow, 'settings', PARTS.installGuide],
]

describe.each(NOTICE_WAYS)('leaving Today by %s', (_name, setup, button, to, part) => {
  const expectThere = ({ store }: App) => {
    expect(store.view.value).toBe(to)
    expect(scrolled).toEqual(part === null ? [] : [{ id: part, folded: false }])
    // The report that is due is the one of the year just ended.
    if (to === 'tax') expect(store.viewYear.value).toBe(2026)
  }

  it('asks first when the amount of an entry was changed', async () => {
    const app = await load(setup)
    await app.edit('250000')
    const before = app.place()
    await app.press(button)
    expect(app.question()).toContain(ASKED.title)
    expect(app.question()).toContain(ASKED.text)
    expect(app.place()).toEqual(before)
  })
  it('changes nothing when the person stays', async () => {
    const app = await load(setup)
    await app.edit('250000')
    const before = app.place()
    await app.press(button)
    await app.press(ASKED.no ?? '', 'dialog')
    expect(app.question()).toBeNull()
    expect(app.place()).toEqual(before)
    expect(scrolled).toEqual([])
    await expectStillEditing(app, 'a')
  })
  it('goes to what it promised when the person drops the change', async () => {
    const app = await load(setup)
    await app.edit('250000')
    await app.press(button)
    await app.press(ASKED.yes, 'dialog')
    expect(app.question()).toBeNull()
    expectThere(app)
    expect(app.store.entries.value).toEqual(app.book)
  })
  it('asks nothing when the amount was not changed', async () => {
    const app = await load(setup)
    await app.edit()
    await app.press(button)
    expect(app.question()).toBeNull()
    expectThere(app)
  })
  it('asks nothing about a new entry, which is still there afterwards', async () => {
    const app = await load(setup)
    await app.amount().setValue('250000')
    await app.press(button)
    expect(app.question()).toBeNull()
    expectThere(app)
    app.store.view.value = 'today'
    await flushPromises()
    expect(app.amount().element.value).toBe('250.000')
    expect(app.store.entries.value).toEqual(app.book)
  })
})

/** From the day a new entry is being typed for to another one. */
const DAY_WAYS = [
  ['today', 'yesterday', TODAY.yesterday],
  ['yesterday', 'today', TODAY.today],
  ['today', 'other', TODAY.otherDay],
  ['yesterday', 'other', TODAY.otherDay],
] as const

describe.each(DAY_WAYS)('from a new entry for %s to the day: %s', (from, to, button) => {
  /** On the day to start from, with nothing typed yet. */
  const open = async () => {
    const app = await load()
    if (from === 'yesterday') await app.press(TODAY.yesterday)
    return app
  }
  const expectThere = ({ store, wrapper, place }: App) => {
    if (to === 'other') {
      expect(place()).toMatchObject({ view: 'month', month: '2026-03', mode: 'calendar', message: TODAY.pickDay })
      expect(scrolled).toEqual([{ id: PARTS.calendar, folded: false }])
      expect(wrapper.find('.calendar').exists()).toBe(true)
      return
    }
    expect(store.view.value).toBe('today')
    expect(store.todayDraft.day).toBe(to)
    expect(wrapper.get('#today-form').text()).toContain(TODAY.writingFor(MARCH[to]))
  }

  it('asks nothing, and the amount is kept', async () => {
    const app = await open()
    await app.amount().setValue('250000')
    await app.press(button)
    expect(app.question()).toBeNull()
    expectThere(app)
    app.store.view.value = 'today'
    await flushPromises()
    expect(app.amount().element.value).toBe('250.000')
    expect(app.store.entries.value).toEqual(app.book)
  })
})

describe.each([
  ['today', TODAY.today, 'a'],
  ['yesterday', TODAY.yesterday, 'b'],
] as const)('while an entry of %s is being changed', (day, button, id) => {
  const DAYS = [TODAY.yesterday, TODAY.today, TODAY.otherDay]
  const daysOffered = ({ wrapper }: App) =>
    wrapper
      .findAll('#today-form button')
      .map((b) => b.text())
      .filter((name) => DAYS.includes(name))
  const open = async (typed?: string) => {
    const app = await load()
    await app.press(button)
    expect(daysOffered(app)).toEqual(DAYS)
    await app.edit(typed)
    return app
  }
  /** The days are offered again, and the one the entry is on is still the chosen one. */
  const expectDaysBack = (app: App) => {
    expect(daysOffered(app)).toEqual(DAYS)
    expect(app.store.todayDraft.day).toBe(day)
    expect(app.place().pressed).toContain(button)
  }

  it.each([undefined, '250000'])('offers no other day, whether the amount was changed or not: %s', async (typed) => {
    const app = await open(typed)
    expect(daysOffered(app)).toEqual([])
    expect(app.wrapper.get('#today-form').text()).toContain(TODAY.writingFor(MARCH[day]))
  })
  it('offers them again after "Thôi", and the book keeps the old amount', async () => {
    const app = await open('250000')
    await app.press(ENTRY_FORM.cancelChange)
    expectDaysBack(app)
    expect(app.amount().element.value).toBe('')
    expect(app.store.entries.value).toEqual(app.book)
  })
  it('offers them again once the change is saved, which was to that very entry', async () => {
    const app = await open('250000')
    await expectStillEditing(app, id)
    expectDaysBack(app)
  })
})

describe('a new entry moved to yesterday', () => {
  it('is written for yesterday', async () => {
    const { store, press, amount, book } = await load()
    await amount().setValue('250000')
    await press(TODAY.yesterday)
    await press(ENTRY_FORM.write)
    const added = store.entries.value.filter((e) => !book.some((old) => old.id === e.id))
    expect(added).toMatchObject([{ date: MARCH.yesterday, amount: 250_000 }])
    expect(store.toast.value?.text).toContain(displayDate(MARCH.yesterday))
  })
})

// How it is now, not something that was decided: written down so that a change to it is noticed.
describe('pressing "Sửa" at another entry', () => {
  it('currently moves the form to that entry without asking, and drops the amount typed for the first', async () => {
    const { store, press, amount, question, edit, book } = await load({}, [entry('c', MARCH.today, 700_000)])
    const shown = (await import('../../domain/revenue')).entriesOn(store.entries.value, MARCH.today)
    const [first, second] = shown
    if (!first || !second) throw new Error('Today needs two entries')
    await edit('250000')
    await press(ENTRY_LIST.edit, 'main', 1)
    expect(question()).toBeNull()
    expect(amount().element.value).toBe(second.amount.toLocaleString('vi-VN'))
    await amount().setValue('900000')
    await press(ENTRY_FORM.saveChange)
    const byId = (id: string) => store.entries.value.find((e) => e.id === id)
    expect(byId(second.id)).toEqual({ ...second, amount: 900_000 })
    expect(byId(first.id)).toEqual(first)
    expect(store.entries.value).toHaveLength(book.length)
  })
})
