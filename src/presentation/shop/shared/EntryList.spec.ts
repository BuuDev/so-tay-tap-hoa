// @vitest-environment happy-dom
// Changing or removing one entry from a list of them.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import type { Entry } from '../../../domain/revenue'

enableAutoUnmount(afterEach)

// Two entries alike in everything but their id, so the wrong one is easy to hit.
const book: Entry[] = [
  { id: 'a', date: '2026-03-05', amount: 250_000, method: 'cash', note: '' },
  { id: 'b', date: '2026-03-05', amount: 250_000, method: 'cash', note: '' },
  { id: 'c', date: '2026-03-06', amount: 1_250_000, method: 'transfer', note: 'bán sỉ' },
]

const load = async () => {
  localStorage.clear()
  vi.resetModules()
  const store = await import('../../../composition/shop')
  store.commitEntries(book, 'ok')
  store.dismissToast()
  const EntryList = (await import('./EntryList.vue')).default
  const AskDialog = (await import('./AppQuestion.vue')).default
  const Screen = defineComponent({
    setup: () => () => [h(EntryList, { items: store.entries.value }), h(AskDialog)],
  })
  const wrapper = mount(Screen, { attachTo: document.body })
  const list = wrapper.getComponent(EntryList)
  const sheet = () => wrapper.getComponent(AskDialog).get<HTMLDialogElement>('dialog')
  const pressIn = async (row: number, name: string) => {
    const button = list
      .findAll('li')
      [row]?.findAll('button')
      .find((b) => b.text() === name)
    if (!button) throw new Error(`No button "${name}" in row ${row}`)
    await button.trigger('click')
    await flushPromises()
  }
  const answer = async (name: string) => {
    await sheet()
      .findAll('button')
      .find((b) => b.text() === name)
      ?.trigger('click')
    await flushPromises()
  }
  const ids = () => store.entries.value.map((e) => e.id)
  return { store, list, sheet, pressIn, answer, ids }
}

let ctx: Awaited<ReturnType<typeof load>>
beforeEach(async () => {
  ctx = await load()
})

describe('EntryList', () => {
  it('shows each entry in full', () => {
    const row = ctx.list.findAll('li')[2]?.text()
    for (const part of ['1.250.000 đ', 'Chuyển khoản', 'bán sỉ']) expect(row).toContain(part)
  })
  it('hands over the chosen entry to edit, and changes nothing itself', async () => {
    await ctx.pressIn(1, 'Sửa')
    expect(ctx.list.emitted('edit')).toEqual([[book[1]]])
    expect(ctx.store.entries.value).toEqual(book)
  })
  it('asks before removing, naming the amount and the day', async () => {
    await ctx.pressIn(2, 'Xoá')
    expect(ctx.sheet().element.open).toBe(true)
    expect(ctx.sheet().text()).toContain('Xoá khoản này?')
    expect(ctx.sheet().text()).toContain('1.250.000 đ, ngày 06/03/2026.')
    expect(ctx.store.entries.value).toEqual(book)
  })
  it('keeps the entry after "Không"', async () => {
    await ctx.pressIn(0, 'Xoá')
    await ctx.answer('Không')
    expect(ctx.sheet().element.open).toBe(false)
    expect(ctx.store.entries.value).toEqual(book)
    expect(ctx.store.toast.value).toBeNull()
  })
  it('removes only the chosen one of two alike', async () => {
    await ctx.pressIn(1, 'Xoá')
    await ctx.answer('Xoá')
    expect(ctx.ids()).toEqual(['a', 'c'])
    expect(ctx.list.findAll('li')).toHaveLength(2)
    expect(ctx.store.toast.value).toMatchObject({ kind: 'ok', text: 'Đã xoá 250.000 đ, ngày 05/03/2026.' })
  })
  it('names the amount and the day of the entry it removed, not of another', async () => {
    await ctx.pressIn(2, 'Xoá')
    await ctx.answer('Xoá')
    expect(ctx.ids()).toEqual(['a', 'b'])
    expect(ctx.store.toast.value).toMatchObject({ kind: 'ok', text: 'Đã xoá 1.250.000 đ, ngày 06/03/2026.' })
  })
  it('can take the removal back', async () => {
    await ctx.pressIn(0, 'Xoá')
    await ctx.answer('Xoá')
    ctx.store.toast.value?.undo?.()
    expect(ctx.store.entries.value).toEqual(book)
  })
})

describe('editing from the Today screen', () => {
  it('fills the form with the chosen entry and saves over it', async () => {
    const { store } = ctx
    store.commitEntries(
      [
        { ...book[0]!, date: store.today.value },
        { ...book[1]!, date: store.today.value },
      ],
      'ok',
    )
    const wrapper = mount((await import('../today/TodayView.vue')).default, { attachTo: document.body })
    await wrapper
      .findAll('.list li')[1]
      ?.findAll('button')
      .find((b) => b.text() === 'Sửa')
      ?.trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Sửa khoản đã ghi')
    expect(wrapper.get<HTMLInputElement>('#today-amount').element.value).toBe('250.000')
    await wrapper.get('#today-amount').setValue('300000')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(store.entries.value.map((e) => [e.id, e.amount])).toEqual([
      ['a', 250_000],
      ['b', 300_000],
    ])
    expect(wrapper.text()).not.toContain('Sửa khoản đã ghi')
  })
})
