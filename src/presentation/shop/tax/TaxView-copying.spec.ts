// @vitest-environment happy-dom
// What has to be copied out of the tax screen, by eye or by selecting it.
import { readFileSync } from 'node:fs'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import NoteList from './NoteList.vue'
import { computerNotes, OTHER_NOTES } from './taxNotes.texts'

enableAutoUnmount(afterEach)
vi.mock('../../../composition/sync', () => ({ sync: null, AuthError: class extends Error {} }))

const TAX_CODE = '0301234567-001'

const load = async (taxCode: string) => {
  vi.resetModules()
  const store = await import('../../../composition/shop')
  store.commitEntries([{ id: 'a', date: '2026-03-05', amount: 123_456_789, method: 'cash', note: '' }], 'ok')
  store.updateSettings({ taxCode })
  store.viewYear.value = 2026
  const wrapper = mount((await import('./TaxView.vue')).default, { attachTo: document.body })
  await flushPromises()
  const values = wrapper.findAllComponents((await import('./CopyValue.vue')).default)
  /** What each place to copy from shows in a piece that does not break. */
  const whole = values.map((value) => value.findAll('.whole').map((piece) => piece.element.innerHTML))
  return { given: values.map((value) => value.props('value')), whole }
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2027, 0, 10, 12))
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('a figure to copy', () => {
  it('is in one piece each time, the tax code and the revenue among them', async () => {
    const { given, whole } = await load(TAX_CODE)
    expect(given.map((value) => value.copy)).toEqual(expect.arrayContaining([TAX_CODE, '123456789']))
    expect(whole).toEqual(given.map((value) => [value.text]))
  })
  it('is not what stands there while there is no tax code', async () => {
    const { given, whole } = await load('')
    const missing = given.findIndex((value) => value.copy === '')
    expect(missing).toBeGreaterThanOrEqual(0)
    expect(whole[missing]).toEqual([])
  })
  it('has a style that does not let it break', () => {
    const css = readFileSync('src/presentation/shop/tax/CopyValue.vue', 'utf8')
    expect(css).toMatch(/\.whole\s*\{[^}]*white-space:\s*nowrap/)
  })
})

describe('the notes', () => {
  const notes = [...computerNotes(2026), ...OTHER_NOTES]
  const items = () => mount(NoteList, { props: { notes } }).findAll('li')

  it('read exactly as written, with no unseen letter to be copied along', () => {
    const said = items().map((item) => item.element.textContent?.trim())
    expect(said).toEqual(notes.map((note) => (note.lead ? `${note.lead} ${note.text}` : note.text)))
  })
  it('let a web address go on to the next line after each dot', () => {
    expect(items()[0]?.findAll('wbr')).toHaveLength(3)
    expect(items()[0]?.text()).toContain('dichvucong.gdt.gov.vn,')
  })
})
