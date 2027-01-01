// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const load = async () => {
  vi.resetModules()
  const store = await import('../../../../composition/shop')
  const NotebookGrid = (await import('./NotebookGrid.vue')).default
  const grid = () => {
    const wrapper = mount(NotebookGrid, { props: { yearMonth: '2026-03' } })
    const input = (id: string) => wrapper.get<HTMLInputElement>(`input#${id}`)
    const typing = async (id: string, text: string) => {
      const field = input(id)
      await field.trigger('focus')
      field.element.value = text
      await field.trigger('input')
      await flushPromises()
    }
    const type = async (id: string, text: string) => {
      await typing(id, text)
      await input(id).trigger('blur')
      await flushPromises()
    }
    const button = (label: string) => wrapper.get<HTMLButtonElement>(`button[aria-label="${label}"]`)
    const click = async (label: string) => {
      await button(label).trigger('click')
      await flushPromises()
    }
    const totals = () => wrapper.get('.totals').text().replace(/\s+/g, ' ').toLowerCase()
    const offTexts = () => wrapper.text().split('Nghỉ bán').length - 1
    return { wrapper, input, typing, type, button, click, totals, offTexts }
  }
  return { store, grid }
}

let ctx: Awaited<ReturnType<typeof load>>

beforeEach(async () => {
  localStorage.clear()
  ctx = await load()
})

const march = (day: number) => `2026-03-${String(day).padStart(2, '0')}`

describe('AC-L NotebookGrid: typing "n"', () => {
  it('marks the day off, adds nothing and replaces the inputs with "Nghỉ bán"', async () => {
    const g = ctx.grid()
    const before = g.offTexts()
    await g.type('nb-cash-1', 'n')
    expect(ctx.store.settings.daysOff).toEqual([march(2)])
    expect(ctx.store.entries.value).toEqual([])
    expect(g.wrapper.find('input#nb-cash-1').exists()).toBe(false)
    expect(g.wrapper.find('input#nb-transfer-1').exists()).toBe(false)
    expect(g.offTexts()).toBe(before + 1)
  })
  it('does not mark a day whose transfer cell has a number', async () => {
    const g = ctx.grid()
    await g.type('nb-transfer-1', '200')
    await g.type('nb-cash-1', 'n')
    expect(ctx.store.settings.daysOff).toEqual([])
    expect(g.input('nb-cash-1').attributes('aria-invalid')).toBe('true')
    expect(ctx.store.entries.value.map((e) => e.amount)).toEqual([200_000])
  })
})

describe('AC-L NotebookGrid: day-off button', () => {
  it('marks and unmarks a day', async () => {
    const g = ctx.grid()
    await g.click('Đánh dấu ngày 3 nghỉ bán')
    expect(ctx.store.settings.daysOff).toEqual([march(3)])
    expect(g.wrapper.find('input#nb-cash-2').exists()).toBe(false)
    await g.click('Bỏ đánh dấu ngày 3 nghỉ bán')
    expect(ctx.store.settings.daysOff).toEqual([])
    expect(g.wrapper.find('input#nb-cash-2').exists()).toBe(true)
    expect(g.wrapper.find('input#nb-transfer-2').exists()).toBe(true)
  })
  it.each(['nb-cash-2', 'nb-transfer-2'])('is disabled once %s has a number', async (id) => {
    const g = ctx.grid()
    await g.type(id, '500')
    expect(g.button('Đánh dấu ngày 3 nghỉ bán').element.disabled).toBe(true)
  })
})

describe('NotebookGrid: a day marked closed that has money', () => {
  const open = (method: 'cash' | 'transfer') => {
    ctx.store.commitEntries([{ id: 'a', date: march(2), amount: 250_000, method, note: '' }], 'ok')
    const unmarked = ctx.grid().offTexts()
    ctx.store.markDayOff(march(2), true)
    return { unmarked, g: ctx.grid() }
  }

  it.each([
    ['cash', 'nb-cash-1', 'nb-transfer-1'],
    ['transfer', 'nb-transfer-1', 'nb-cash-1'],
  ] as const)('shows its %s amount in a box and not "Nghỉ bán"', (method, filled, empty) => {
    const { g, unmarked } = open(method)
    expect(g.input(filled).element.value).toBe('250')
    expect(g.input(empty).element.value).toBe('')
    expect(g.offTexts()).toBe(unmarked)
  })
  it('takes a change and a second amount', async () => {
    const { g } = open('cash')
    await g.type('nb-cash-1', '300')
    await g.type('nb-transfer-1', '40')
    expect(ctx.store.entries.value.map((e) => [e.date, e.method, e.amount])).toEqual([
      [march(2), 'cash', 300_000],
      [march(2), 'transfer', 40_000],
    ])
  })
  it('is closed again once its money is cleared', async () => {
    const { g, unmarked } = open('cash')
    await g.type('nb-cash-1', '')
    expect(ctx.store.entries.value).toEqual([])
    expect(g.wrapper.find('input#nb-cash-1').exists()).toBe(false)
    expect(g.offTexts()).toBe(unmarked + 1)
  })
})

describe('AC-L NotebookGrid: totals bar', () => {
  it('counts written, off and missing days', async () => {
    const g = ctx.grid()
    await g.type('nb-cash-0', '500')
    await g.type('nb-transfer-1', '200')
    await g.click('Đánh dấu ngày 3 nghỉ bán')
    expect(g.totals()).toContain('ghi 2 ngày')
    expect(g.totals()).toContain('nghỉ 1 ngày')
    expect(g.totals()).toContain('còn thiếu 28 ngày')
  })
  it('drops "còn thiếu" when no day is missing', async () => {
    for (let day = 2; day <= 31; day++) ctx.store.markDayOff(march(day), true)
    const g = ctx.grid()
    await g.type('nb-cash-0', '500')
    expect(g.totals()).toContain('ghi 1 ngày')
    expect(g.totals()).toContain('nghỉ 30 ngày')
    expect(g.totals()).not.toContain('còn thiếu')
  })
})

describe('AC-M NotebookGrid: dots while typing', () => {
  it('groups the digits before blur, then saves correctly', async () => {
    const g = ctx.grid()
    await g.typing('nb-cash-0', '1660')
    expect(g.input('nb-cash-0').element.value).toBe('1.660')
    await g.input('nb-cash-0').trigger('blur')
    await flushPromises()
    expect(ctx.store.entries.value.map((e) => e.amount)).toEqual([1_660_000])
    expect(g.input('nb-cash-0').element.value).toBe('1.660')
  })
  it('groups each number of a sum', async () => {
    const g = ctx.grid()
    await g.typing('nb-cash-0', '500+1200')
    expect(g.input('nb-cash-0').element.value).toBe('500+1.200')
    await g.input('nb-cash-0').trigger('blur')
    await flushPromises()
    expect(ctx.store.entries.value.map((e) => e.amount)).toEqual([1_700_000])
  })
  it('shows the dots again when the grid is reopened', async () => {
    await ctx.grid().type('nb-cash-0', '1660')
    expect(ctx.grid().input('nb-cash-0').element.value).toBe('1.660')
  })
  it('groups the notebook total', async () => {
    const g = ctx.grid()
    await g.typing('nb-total', '5000')
    expect(g.input('nb-total').element.value).toBe('5.000')
    await g.input('nb-total').trigger('blur')
    await flushPromises()
    expect(ctx.store.settings.notebookTotals['2026-03']).toBe(5_000_000)
  })
})
