// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const load = async () => {
  vi.resetModules()
  const store = await import('../../../../composition/shop')
  const NotebookGrid = (await import('./NotebookGrid.vue')).default
  const grid = (yearMonth = '2026-03') => {
    const wrapper = mount(NotebookGrid, { props: { yearMonth } })
    const input = (id: string) => wrapper.get<HTMLInputElement>(`input#${id}`)
    const type = async (id: string, text: string) => {
      const field = input(id)
      await field.trigger('focus')
      field.element.value = text
      await field.trigger('input')
      await field.trigger('blur')
      await flushPromises()
    }
    return { wrapper, input, type }
  }
  return { store, grid }
}

const rows = () => ctx.store.entries.value.map(({ date, method, amount }) => ({ date, method, amount }))

let ctx: Awaited<ReturnType<typeof load>>

beforeEach(async () => {
  localStorage.clear()
  ctx = await load()
})
afterEach(() => vi.useRealTimers())

describe('AC-K rows', () => {
  it('has one row per day of a past month', () => {
    const { wrapper } = ctx.grid()
    for (const id of ['nb-cash-0', 'nb-transfer-0', 'nb-cash-30', 'nb-transfer-30']) {
      expect(wrapper.find(`input#${id}`).exists()).toBe(true)
    }
    expect(wrapper.find('input#nb-cash-31').exists()).toBe(false)
  })
  it('stops at today in the current month', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 2, 10, 12))
    ctx = await load()
    const { wrapper } = ctx.grid()
    expect(wrapper.find('input#nb-cash-9').exists()).toBe(true)
    expect(wrapper.find('input#nb-cash-10').exists()).toBe(false)
  })
})

describe('AC-K typing', () => {
  it('saves a number in thousands on blur, without an ok toast', async () => {
    const g = ctx.grid()
    await g.type('nb-cash-0', '1250')
    expect(rows()).toEqual([{ date: '2026-03-01', method: 'cash', amount: 1_250_000 }])
    expect(ctx.store.toast.value?.kind).not.toBe('ok')
  })
  it('saves a sum as one entry', async () => {
    const g = ctx.grid()
    await g.type('nb-cash-1', '500+300+1200')
    expect(rows()).toEqual([{ date: '2026-03-02', method: 'cash', amount: 2_000_000 }])
  })
  it('saves a transfer', async () => {
    const g = ctx.grid()
    await g.type('nb-transfer-0', '200')
    expect(rows()).toEqual([{ date: '2026-03-01', method: 'transfer', amount: 200_000 }])
  })
  it('saves the last day of the month', async () => {
    const g = ctx.grid()
    await g.type('nb-cash-30', '1')
    expect(rows()).toEqual([{ date: '2026-03-31', method: 'cash', amount: 1000 }])
  })
  it('marks invalid text and adds nothing', async () => {
    const g = ctx.grid()
    await g.type('nb-cash-0', 'abc')
    expect(rows()).toEqual([])
    expect(g.input('nb-cash-0').attributes('aria-invalid')).toBe('true')
  })
  it('removes only that cell when it is cleared', async () => {
    const g = ctx.grid()
    await g.type('nb-cash-0', '500')
    await g.type('nb-transfer-0', '200')
    await g.type('nb-cash-0', '')
    expect(rows()).toEqual([{ date: '2026-03-01', method: 'transfer', amount: 200_000 }])
  })
  it('replaces the number typed before', async () => {
    const g = ctx.grid()
    await g.type('nb-cash-0', '500')
    await g.type('nb-cash-0', '700')
    expect(rows()).toEqual([{ date: '2026-03-01', method: 'cash', amount: 700_000 }])
  })
  it('takes whole dong after "Gõ đủ số đồng"', async () => {
    const g = ctx.grid()
    const button = g.wrapper.findAll('button').find((b) => b.text().includes('Gõ đủ số đồng'))
    expect(button).toBeDefined()
    await button?.trigger('click')
    await flushPromises()
    await g.type('nb-cash-0', '1250000')
    expect(rows()).toEqual([{ date: '2026-03-01', method: 'cash', amount: 1_250_000 }])
  })
})

describe('AC-K notebook total', () => {
  it('saves the total in dong', async () => {
    const g = ctx.grid()
    await g.type('nb-total', '5000')
    expect(ctx.store.settings.notebookTotals['2026-03']).toBe(5_000_000)
    expect(ctx.store.toast.value?.kind).not.toBe('ok')
  })
  it('says it matches when the days add up to the total', async () => {
    const g = ctx.grid()
    await g.type('nb-total', '5000')
    await g.type('nb-cash-0', '3000')
    await g.type('nb-transfer-1', '2000')
    expect(g.wrapper.text()).toContain('Khớp với sổ tay')
    expect(g.wrapper.text()).not.toContain('Lệch')
  })
  it.each([
    ['less', '4430,5'],
    ['more', '5569,5'],
  ])('shows the difference when the days add up to %s', async (_name, typed) => {
    const g = ctx.grid()
    await g.type('nb-total', '5000')
    await g.type('nb-cash-0', typed)
    expect(g.wrapper.text()).toContain('Lệch')
    expect(g.wrapper.text()).toContain('569.500')
    expect(g.wrapper.text()).not.toContain('Khớp với sổ tay')
  })
})
