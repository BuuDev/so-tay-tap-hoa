// @vitest-environment happy-dom
// R11: copying the notebook with a finger, and leaving the app halfway through a number.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'

enableAutoUnmount(afterEach)

const load = async () => {
  localStorage.clear()
  vi.resetModules()
  const store = await import('../../../../composition/shop')
  const NotebookGrid = (await import('./NotebookGrid.vue')).default
  // Removed by a parent, as in the app: wrapper.unmount() takes the page apart first, and the box loses focus.
  const Parent = defineComponent({
    props: { show: { type: Boolean, required: true } },
    setup: (props) => () => (props.show ? h(NotebookGrid, { yearMonth: '2026-03' }) : null),
  })
  const wrapper = mount(Parent, { props: { show: true }, attachTo: document.body })
  const input = (id: string) => wrapper.get<HTMLInputElement>(`input#${id}`)
  const typing = async (id: string, text: string) => {
    const field = input(id)
    field.element.focus()
    field.element.value = text
    await field.trigger('input')
    await flushPromises()
  }
  const leave = async (id: string) => {
    input(id).element.blur()
    await flushPromises()
  }
  const addFigure = async () => {
    const buttons = wrapper.findAll('button').filter((b) => b.text().includes('Thêm số nữa'))
    expect(buttons).toHaveLength(1)
    await buttons[0]?.trigger('click')
    await flushPromises()
  }
  const rows = () => store.entries.value.map(({ date, method, amount }) => ({ date, method, amount }))
  return { store, wrapper, input, typing, leave, addFigure, rows }
}

const setVisibility = async (state: 'visible' | 'hidden') => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: state })
  Object.defineProperty(document, 'hidden', { configurable: true, value: state === 'hidden' })
  document.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
}

let g: Awaited<ReturnType<typeof load>>
beforeEach(async () => {
  g = await load()
})
afterEach(() => {
  Reflect.deleteProperty(document, 'visibilityState')
  Reflect.deleteProperty(document, 'hidden')
})

describe('R11 "Thêm số nữa"', () => {
  it.each([
    ['500', '500+'],
    ['500+300', '500+300+'],
    ['', ''],
    ['500+', '500+'],
  ])('turns %j into %j', async (before, after) => {
    await g.typing('nb-cash-0', before)
    await g.addFigure()
    expect(g.input('nb-cash-0').element.value).toBe(after)
  })
  it('lets the next number be added to the first', async () => {
    await g.typing('nb-transfer-1', '500')
    await g.addFigure()
    await g.typing('nb-transfer-1', `${g.input('nb-transfer-1').element.value}300`)
    await g.leave('nb-transfer-1')
    expect(g.rows()).toEqual([{ date: '2026-03-02', method: 'transfer', amount: 800_000 }])
  })
  it('continues a number saved earlier', async () => {
    await g.typing('nb-cash-0', '500')
    await g.leave('nb-cash-0')
    g.input('nb-cash-0').element.focus()
    await flushPromises()
    await g.addFigure()
    expect(g.input('nb-cash-0').element.value).toBe('500+')
  })
})

describe('R11 leaving halfway', () => {
  const ways: [string, () => Promise<void>][] = [
    ['the page is hidden', () => setVisibility('hidden')],
    ['the grid is removed', () => g.wrapper.setProps({ show: false })],
  ]
  it.each(ways)('saves the box being typed when %s', async (_name, go) => {
    await g.typing('nb-cash-0', '500+300')
    expect(g.rows()).toEqual([])
    await go()
    expect(g.rows()).toEqual([{ date: '2026-03-01', method: 'cash', amount: 800_000 }])
  })
  it.each(ways)('saves nothing for invalid text when %s', async (_name, go) => {
    await g.typing('nb-cash-0', 'abc')
    await go()
    expect(g.rows()).toEqual([])
  })
  it.each(ways)('removes the amount of a box that was cleared when %s', async (_name, go) => {
    await g.typing('nb-cash-0', '500')
    await g.leave('nb-cash-0')
    await g.typing('nb-cash-0', '')
    await go()
    expect(g.rows()).toEqual([])
  })
  it.each(ways)('saves the notebook total being typed when %s', async (_name, go) => {
    await g.typing('nb-total', '5000')
    await go()
    expect(g.store.settings.notebookTotals['2026-03']).toBe(5_000_000)
  })
  it('does not write the amount twice when the person comes back and leaves the box', async () => {
    await g.typing('nb-cash-0', '500')
    await setVisibility('hidden')
    await setVisibility('visible')
    await g.leave('nb-cash-0')
    expect(g.rows()).toEqual([{ date: '2026-03-01', method: 'cash', amount: 500_000 }])
  })
  it('takes what is typed after coming back', async () => {
    await g.typing('nb-cash-0', '500')
    await setVisibility('hidden')
    await setVisibility('visible')
    await g.typing('nb-cash-0', '700')
    await g.leave('nb-cash-0')
    expect(g.rows()).toEqual([{ date: '2026-03-01', method: 'cash', amount: 700_000 }])
  })
})

describe('S8 "Thêm số nữa" is out of sight for an empty box', () => {
  const visible = () =>
    g.wrapper.findAll('button').filter((b) => b.text().includes('Thêm số nữa') && b.isVisible()).length

  it('shows only while the box holds something', async () => {
    await g.typing('nb-cash-0', '')
    expect(visible()).toBe(0)
    await g.typing('nb-cash-0', '5')
    expect(visible()).toBe(1)
    await g.typing('nb-cash-0', '')
    expect(visible()).toBe(0)
  })
  it('follows the cursor from a filled box to an empty one and back', async () => {
    await g.typing('nb-cash-0', '500')
    await g.leave('nb-cash-0')
    g.input('nb-transfer-0').element.focus()
    await flushPromises()
    expect(visible()).toBe(0)
    g.input('nb-cash-0').element.focus()
    await flushPromises()
    expect(visible()).toBe(1)
  })
})

describe('S8 the sum under the box', () => {
  const line = (id: string) => (g.input(id).element.closest('[role="row"]')?.textContent ?? '').replace(/\s+/g, ' ')

  it.each([
    [1000, '500+1200', '500 + 1.200 = 1.700.000 đ'],
    [1000, '500+300+1200', '500 + 300 + 1.200 = 2.000.000 đ'],
    [1, '500000+1200000', '500.000 + 1.200.000 = 1.700.000 đ'],
    [1, '500+1200', '500 + 1.200 = 1.700 đ'],
  ] as const)('with unit %i, %s reads %s', async (typingUnit, text, sum) => {
    g.store.updateSettings({ typingUnit })
    await flushPromises()
    await g.typing('nb-cash-0', text)
    expect(line('nb-cash-0')).toContain(sum)
    expect(line('nb-cash-1')).not.toContain('=')
  })
  it('works in the other column too', async () => {
    await g.typing('nb-transfer-2', '500+1200')
    expect(line('nb-transfer-2')).toContain('500 + 1.200 = 1.700.000 đ')
  })
  it.each(['500', 'abc+1', ''])('is not there for %j', async (text) => {
    await g.typing('nb-cash-0', text)
    expect(line('nb-cash-0')).not.toContain('=')
  })
  it.each([
    ['500+', 500_000, '500'],
    ['500+300+', 800_000, '500+300'],
  ])('saves %s without its last plus', async (text, amount, box) => {
    await g.typing('nb-cash-0', text)
    await g.leave('nb-cash-0')
    expect(g.rows()).toEqual([{ date: '2026-03-01', method: 'cash', amount }])
    expect(g.input('nb-cash-0').element.value).toBe(box)
    expect(g.input('nb-cash-0').attributes('aria-invalid')).toBeUndefined()
  })
})
