// @vitest-environment happy-dom
// Leaving Today while an entry is being changed: a new amount that is not saved yet is not dropped without asking.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import type { ViewName } from '../../composition/shop'
import type { SyncStatus } from '../../composition/sync'
import type { Entry } from '../../domain/revenue'
import { SCREENS } from './app.texts'
import { ENTRY_FORM, ENTRY_LIST, UNFINISHED } from './shared/entry.texts'
import { SIGN_IN_AGAIN } from './shared/signedOut.texts'
import { NOTICES } from './today/today.texts'

enableAutoUnmount(afterEach)

const fake = vi.hoisted(() => ({ sync: null as unknown }))
vi.mock('../../composition/sync', () => ({
  get sync() {
    return fake.sync
  },
  AuthError: class extends Error {},
}))

const OLD: Entry = { id: 'a', date: '2026-03-10', amount: 100_000, method: 'cash', note: '' }
const ASKED = UNFINISHED.edit(100_000, 250_000)

const load = async (status: SyncStatus) => {
  vi.resetModules()
  const account = ref(status === 'none' ? null : { id: 'u1', phone: '0912345678' })
  fake.sync = { account, status: ref(status), pendingCount: ref(0) }
  const store = await import('../../composition/shop')
  store.commitEntries([OLD], 'ok')
  store.dismissToast()
  const wrapper = mount((await import('./App.vue')).default, { attachTo: document.body })
  await flushPromises()
  const press = async (name: string, within = 'main') => {
    const button = wrapper.findAll(`${within} button`).find((b) => b.text() === name)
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
  return { store, wrapper, press, amount, question }
}

/** Every way out of Today this is about: the account it is offered with, the button, where it is, where it leads. */
const WAYS: [name: string, status: SyncStatus, button: string, within: string, to: ViewName][] = [
  ['"Đăng nhập lại"', 'signed-out', SIGN_IN_AGAIN, 'main', 'signin'],
  ['"Đăng nhập" next to a backup', 'none', NOTICES.signIn, 'main', 'signin'],
  ['the tab of Month', 'none', SCREENS.month.label, 'nav', 'month'],
  ['the tab of Year', 'none', SCREENS.year.label, 'nav', 'year'],
  ['the tab of tax', 'none', SCREENS.tax.label, 'nav', 'tax'],
  ['the tab of Settings', 'none', SCREENS.settings.label, 'nav', 'settings'],
]

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 2, 10, 12))
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe.each(WAYS)('leaving Today by %s', (_name, status, button, within, to) => {
  const edit = async (typed?: string) => {
    const app = await load(status)
    await app.press(ENTRY_LIST.edit)
    if (typed !== undefined) await app.amount().setValue(typed)
    return { ...app, leave: () => app.press(button, within) }
  }

  it('asks first when the amount of an entry was changed', async () => {
    const { store, question, leave } = await edit('250000')
    await leave()
    expect(question()).toContain(ASKED.title)
    expect(question()).toContain(ASKED.text)
    expect(store.view.value).toBe('today')
  })
  it('keeps the change when the person stays', async () => {
    const { store, press, amount, question, leave } = await edit('250000')
    await leave()
    await press(ASKED.no ?? '', 'dialog')
    expect(question()).toBeNull()
    expect(store.view.value).toBe('today')
    expect(amount().element.value).toBe('250.000')
    // Still a change to that entry, not a new one.
    await press(ENTRY_FORM.saveChange)
    expect(store.entries.value).toEqual([{ ...OLD, amount: 250_000 }])
  })
  it('goes there when the person drops the change, and the book keeps the old amount', async () => {
    const { store, press, question, leave } = await edit('250000')
    await leave()
    await press(ASKED.yes, 'dialog')
    expect(question()).toBeNull()
    expect(store.view.value).toBe(to)
    expect(store.entries.value).toEqual([OLD])
  })
  it.each([
    ['nothing was changed', undefined],
    ['the old amount was typed again', '100000'],
  ])('asks nothing when %s', async (_case, typed) => {
    const { store, question, leave } = await edit(typed)
    await leave()
    expect(question()).toBeNull()
    expect(store.view.value).toBe(to)
  })
  it('asks nothing about a new entry, which is still there afterwards', async () => {
    const { store, press, amount, question } = await load(status)
    await amount().setValue('250000')
    await press(button, within)
    expect(question()).toBeNull()
    expect(store.view.value).toBe(to)
    store.view.value = 'today'
    await flushPromises()
    expect(amount().element.value).toBe('250.000')
    expect(store.entries.value).toEqual([OLD])
  })
})

describe('a change that is over', () => {
  it.each([
    ['saved', ENTRY_FORM.saveChange],
    ['given up', ENTRY_FORM.cancelChange],
  ])('is not asked about any more: %s', async (_name, button) => {
    const { store, press, amount, question } = await load('none')
    await press(ENTRY_LIST.edit)
    await amount().setValue('250000')
    await press(button)
    await press(SCREENS.month.label, 'nav')
    expect(question()).toBeNull()
    expect(store.view.value).toBe('month')
  })
  it('is not asked about a second time once dropped', async () => {
    const { store, press, amount, question } = await load('none')
    await press(ENTRY_LIST.edit)
    await amount().setValue('250000')
    await press(SCREENS.month.label, 'nav')
    await press(ASKED.yes, 'dialog')
    await press(SCREENS.year.label, 'nav')
    expect(question()).toBeNull()
    expect(store.view.value).toBe('year')
  })
})
