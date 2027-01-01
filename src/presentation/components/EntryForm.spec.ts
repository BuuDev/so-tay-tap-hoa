// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Entry } from '../../domain/revenue'

const existing: Entry = { id: 'x1', date: '2026-03-05', amount: 250_000, method: 'cash', note: '' }

const load = async () => {
  localStorage.clear()
  vi.resetModules()
  const store = await import('../../composition/store')
  const EntryForm = (await import('./EntryForm.vue')).default
  const form = (editing?: Entry) => {
    const wrapper = mount(EntryForm, { props: { date: '2026-03-05', idPrefix: 't', editing } })
    const amount = () => wrapper.get<HTMLInputElement>('input#t-amount')
    const button = (name: string) => {
      const found = wrapper
        .findAll('button')
        .find((b) => [b.text(), b.attributes('aria-label') ?? '', b.attributes('title') ?? ''].some((s) => s.includes(name)))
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
    await f.wrapper.get('input#t-note').setValue('bán sỉ')
    await f.submit()
    expect(ctx.store.entries.value[0]?.note).toBe('bán sỉ')
  })
  it.each(['', '0', 'abc'])('refuses the amount %j', async (text) => {
    const f = ctx.form()
    await f.type(text)
    await f.submit()
    expect(ctx.store.entries.value).toEqual([])
    expect(f.wrapper.emitted('saved')).toBeUndefined()
    expect(ctx.store.toast.value?.kind).toBe('error')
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
  it('keeps only the digits of mixed text', async () => {
    const f = ctx.form()
    await f.type('1.250.000 đ')
    await f.submit()
    expect(ctx.store.entries.value.map((e) => e.amount)).toEqual([1_250_000])
  })
  it('adds three zeros with the button', async () => {
    const f = ctx.form()
    await f.type('250')
    await f.button('3 số 0').trigger('click')
    await flushPromises()
    expect(f.amount().element.value).toBe('250.000')
    await f.submit()
    expect(ctx.store.entries.value.map((e) => e.amount)).toEqual([250_000])
  })
})
