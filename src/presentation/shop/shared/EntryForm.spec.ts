// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { reactive } from 'vue'
import type { EntryDraft } from '../../../composition/shop'
import type { Entry } from '../../../domain/revenue'
import { ENTRY_FORM } from './entry.texts'

const existing: Entry = { id: 'x1', date: '2026-03-05', amount: 250_000, method: 'cash', note: '' }

const load = async () => {
  localStorage.clear()
  vi.resetModules()
  const store = await import('../../../composition/shop')
  const EntryForm = (await import('./EntryForm.vue')).default
  const form = (editing?: Entry, draft?: EntryDraft) => {
    const wrapper = mount(EntryForm, { props: { date: '2026-03-05', idPrefix: 't', editing, draft } })
    const amount = () => wrapper.get<HTMLInputElement>('input#t-amount')
    const button = (name: string) => {
      const found = wrapper
        .findAll('button')
        .find((b) =>
          [b.text(), b.attributes('aria-label') ?? '', b.attributes('title') ?? ''].some((s) => s.includes(name)),
        )
      if (!found) throw new Error(`No button "${name}"`)
      return found
    }
    const type = async (text: string) => {
      await amount().setValue(text)
      await flushPromises()
    }
    const submit = async () => {
      await wrapper.get('form').trigger('submit')
      await flushPromises()
    }
    return { wrapper, amount, button, type, submit }
  }
  return { store, form }
}

let ctx: Awaited<ReturnType<typeof load>>

beforeEach(async () => {
  ctx = await load()
})
afterEach(() => vi.restoreAllMocks())

describe('AC-G EntryForm', () => {
  it('adds one cash entry on the given date and emits saved', async () => {
    const f = ctx.form()
    await f.type('250000')
    await f.submit()
    expect(ctx.store.entries.value).toHaveLength(1)
    expect(ctx.store.entries.value[0]).toMatchObject({ date: '2026-03-05', amount: 250_000, method: 'cash' })
    expect(f.wrapper.emitted('saved')).toHaveLength(1)
  })
  it('saves the smallest amount, 1', async () => {
    const f = ctx.form()
    await f.type('1')
    await f.submit()
    expect(ctx.store.entries.value.map((e) => e.amount)).toEqual([1])
  })
  it('marks the chosen method and saves a transfer', async () => {
    const f = ctx.form()
    expect(f.button('Tiền mặt').attributes('aria-pressed')).toBe('true')
    await f.button('Chuyển khoản').trigger('click')
    expect(f.button('Chuyển khoản').attributes('aria-pressed')).toBe('true')
    expect(f.button('Tiền mặt').attributes('aria-pressed')).toBe('false')
    await f.type('250000')
    await f.submit()
    expect(ctx.store.entries.value.map((e) => e.method)).toEqual(['transfer'])
  })
  it('saves the note', async () => {
    const f = ctx.form()
    await f.type('250000')
    await f.wrapper.get('textarea#t-note').setValue('bán sỉ')
    await f.submit()
    expect(ctx.store.entries.value[0]?.note).toBe('bán sỉ')
  })
  it('saves a note pasted in two lines as one line', async () => {
    const f = ctx.form()
    await f.type('250000')
    await f.wrapper.get('textarea#t-note').setValue('bán sỉ\ncô Tư')
    await f.submit()
    expect(ctx.store.entries.value[0]?.note).toBe('bán sỉ cô Tư')
  })
  it('has "Thôi" before "Lưu thay đổi" while an entry is edited, and only "Ghi vào sổ" for a new one', () => {
    const ends = (editing?: Entry) =>
      ctx
        .form(editing)
        .wrapper.findAll('.base-actions button')
        .map((b) => b.text())
    expect(ends(existing)).toEqual(['Thôi', 'Lưu thay đổi'])
    expect(ends()).toEqual(['Ghi vào sổ'])
  })
  it.each(['', '0', 'abc'])('refuses the amount %j, and says so at the box', async (text) => {
    const f = ctx.form()
    await f.type(text)
    await f.submit()
    expect(ctx.store.entries.value).toEqual([])
    expect(f.wrapper.emitted('saved')).toBeUndefined()
    expect(f.amount().attributes('aria-invalid')).toBe('true')
    expect(f.wrapper.text()).toContain(ENTRY_FORM.noAmount)
    expect(ctx.store.toast.value).toBeNull()
  })
  it('edits the given entry without adding one', async () => {
    ctx.store.commitEntries([existing], 'ok')
    const f = ctx.form(existing)
    await flushPromises()
    expect(f.amount().element.value).toBe('250.000')
    await f.type('300000')
    await f.submit()
    expect(ctx.store.entries.value).toHaveLength(1)
    expect(ctx.store.entries.value[0]).toMatchObject({ id: 'x1', amount: 300_000 })
  })
  it('says an entry was written when it is new', async () => {
    const f = ctx.form()
    await f.type('250000')
    await f.submit()
    expect(ctx.store.toast.value).toMatchObject({ kind: 'ok', text: 'Đã ghi 250.000 đ cho ngày 05/03/2026.' })
  })
  it('says a change was saved when an old entry is edited', async () => {
    ctx.store.commitEntries([existing], 'ok')
    const f = ctx.form(existing)
    await f.type('300000')
    await f.submit()
    expect(ctx.store.toast.value).toMatchObject({
      kind: 'ok',
      text: 'Đã lưu thay đổi: 300.000 đ, ngày 05/03/2026.',
    })
  })
  it('keeps only the digits of mixed text', async () => {
    const f = ctx.form()
    await f.type('1.250.000 đ')
    await f.submit()
    expect(ctx.store.entries.value.map((e) => e.amount)).toEqual([1_250_000])
  })
  it('adds three zeros with the button', async () => {
    const f = ctx.form()
    await f.type('250')
    await f.button('Thêm 000').trigger('click')
    await flushPromises()
    expect(f.amount().element.value).toBe('250.000')
    await f.submit()
    expect(ctx.store.entries.value.map((e) => e.amount)).toEqual([250_000])
  })
})

describe('R8 EntryForm with a draft', () => {
  const draftOf = (over: Partial<EntryDraft> = {}) =>
    reactive<EntryDraft>({ amount: 0, method: 'cash', note: '', ...over })
  const filled: EntryDraft = { amount: 120_000, method: 'transfer', note: 'gạo' }

  afterEach(() => vi.unstubAllGlobals())

  it('shows what the draft holds', () => {
    const f = ctx.form(undefined, draftOf(filled))
    expect(f.amount().element.value).toBe('120.000')
    expect(f.button('Chuyển khoản').attributes('aria-pressed')).toBe('true')
    expect(f.wrapper.get<HTMLTextAreaElement>('textarea#t-note').element.value).toBe('gạo')
  })
  it('writes what is typed into the draft', async () => {
    const draft = draftOf()
    const f = ctx.form(undefined, draft)
    await f.type('250000')
    await f.button('Chuyển khoản').trigger('click')
    await f.wrapper.get('textarea#t-note').setValue('bán sỉ')
    expect(draft).toEqual({ amount: 250_000, method: 'transfer', note: 'bán sỉ' })
    expect(ctx.store.entries.value).toEqual([])
  })
  it('saves the draft, then empties its amount and note', async () => {
    const draft = draftOf(filled)
    const f = ctx.form(undefined, draft)
    await f.submit()
    expect(ctx.store.entries.value).toHaveLength(1)
    expect(ctx.store.entries.value[0]).toMatchObject(filled)
    expect(draft).toMatchObject({ amount: 0, note: '' })
    expect(f.amount().element.value).toBe('')
  })
  it('keeps the draft when the amount is refused', async () => {
    const draft = draftOf({ note: 'gạo' })
    await ctx.form(undefined, draft).submit()
    expect(ctx.store.entries.value).toEqual([])
    expect(draft.note).toBe('gạo')
  })
  it('keeps the draft when the device cannot save', async () => {
    const draft = draftOf(filled)
    const f = ctx.form(undefined, draft)
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    })
    await f.submit()
    expect(f.wrapper.emitted('saved')).toBeUndefined()
    expect(draft).toEqual(filled)
  })
  it('leaves the draft alone while an entry is edited', async () => {
    ctx.store.commitEntries([existing], 'ok')
    const draft = draftOf(filled)
    const f = ctx.form(existing, draft)
    await flushPromises()
    expect(f.amount().element.value).toBe('250.000')
    await f.type('300000')
    await f.wrapper.get('textarea#t-note').setValue('sửa')
    expect(draft).toEqual(filled)
    await f.submit()
    expect(ctx.store.entries.value).toHaveLength(1)
    expect(ctx.store.entries.value[0]).toMatchObject({ id: 'x1', amount: 300_000, note: 'sửa' })
    expect(draft).toEqual(filled)
  })
  it('shows the draft again when editing stops', async () => {
    ctx.store.commitEntries([existing], 'ok')
    const f = ctx.form(existing, draftOf(filled))
    await f.wrapper.setProps({ editing: undefined })
    await flushPromises()
    expect(f.amount().element.value).toBe('120.000')
  })
})

describe('S4 the line about an amount left unsaved', () => {
  const LINE = 'Số này chưa ghi vào sổ. Bấm "Ghi vào sổ" để lưu.'
  const draftOf = (amount: number, note = '') => reactive<EntryDraft>({ amount, method: 'cash', note })

  it('shows when the draft had an amount before the form came on screen', () => {
    expect(ctx.form(undefined, draftOf(1)).wrapper.text()).toContain(LINE)
  })
  it.each([
    ['an empty draft', () => draftOf(0)],
    ['a draft with only a note', () => draftOf(0, 'gạo')],
    ['no draft', () => undefined],
  ])('does not show with %s, nor while the first amount is typed', async (_name, draft) => {
    const f = ctx.form(undefined, draft())
    expect(f.wrapper.text()).not.toContain(LINE)
    await f.type('250000')
    expect(f.wrapper.text()).not.toContain(LINE)
  })
  it('goes away when the amount is cleared, and stays away when typing starts over', async () => {
    const f = ctx.form(undefined, draftOf(120_000))
    await f.button('Xoá số').trigger('click')
    expect(f.wrapper.text()).not.toContain(LINE)
    await f.type('5000')
    expect(f.wrapper.text()).not.toContain(LINE)
  })
  it('goes away once saved', async () => {
    const f = ctx.form(undefined, draftOf(120_000))
    await f.submit()
    expect(ctx.store.entries.value).toHaveLength(1)
    expect(f.wrapper.text()).not.toContain(LINE)
  })
  it('does not show while an entry is edited', async () => {
    ctx.store.commitEntries([existing], 'ok')
    const f = ctx.form(existing, draftOf(120_000))
    await flushPromises()
    expect(f.wrapper.text()).not.toContain(LINE)
  })
  it('goes away when editing starts on a form already showing it', async () => {
    ctx.store.commitEntries([existing], 'ok')
    const f = ctx.form(undefined, draftOf(120_000))
    await f.wrapper.setProps({ editing: existing })
    expect(f.wrapper.text()).not.toContain(LINE)
  })
})
