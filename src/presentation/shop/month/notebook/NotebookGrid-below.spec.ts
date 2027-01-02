// @vitest-environment happy-dom
// The small line under a box: there only when it says more than the box does.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { TypingUnit } from '../../../../domain/revenue'
import { TABLE } from './notebook.texts'

enableAutoUnmount(afterEach)

const load = async (typingUnit: TypingUnit) => {
  vi.resetModules()
  const store = await import('../../../../composition/shop')
  store.updateSettings({ typingUnit })
  const wrapper = mount((await import('./NotebookGrid.vue')).default, { props: { yearMonth: '2026-03' } })
  const box = wrapper.get<HTMLInputElement>('input#nb-cash-0')
  /** The box as it stands while the finger is still in it. */
  const typing = async (text: string) => {
    await box.trigger('focus')
    box.element.value = text
    await box.trigger('input')
    await flushPromises()
  }
  const type = async (text: string) => {
    await typing(text)
    await box.trigger('blur')
    await flushPromises()
  }
  const below = () => wrapper.findAll('[role="cell"] .below').map((line) => line.element.textContent)
  /** The whole line of the day. */
  const line = () =>
    wrapper
      .findAll('[role="row"]')
      .find((row) => row.find('#nb-cash-0').exists())
      ?.text()
      .replace(/\s+/g, ' ')
  const amounts = () => store.entries.value.map((entry) => entry.amount)
  return { box, typing, type, line, below, amounts }
}

/** A space the line is never broken at. */
const NBSP = '\u00a0'

beforeEach(() => localStorage.clear())

describe('the line under a box', () => {
  it('does not repeat one figure typed in full', async () => {
    const { box, type, below, amounts } = await load(1)
    await type('1250000')
    expect(amounts()).toEqual([1_250_000])
    expect(box.element.value).toBe('1.250.000')
    expect(below()).toEqual([])
  })
  it('gives in full what was typed in thousands', async () => {
    const { type, below } = await load(1000)
    await type('1250')
    expect(below()).toEqual(['1.250.000 đ'])
  })
  it.each<[TypingUnit, string]>([
    [1, '500000+300000'],
    [1000, '500+300'],
  ])('lists the figures of a box that holds several, and their sum, unit %i', async (unit, typed) => {
    const { type, below, amounts } = await load(unit)
    await type(typed)
    expect(amounts()).toEqual([800_000])
    expect(below()).toEqual([`500.000 + 300.000 =${NBSP}800.000${NBSP}đ`])
  })
  it('keeps the sum whole, whatever its size', async () => {
    const { type, below } = await load(1)
    await type('12345000+2345000')
    expect(below()).toEqual([`12.345.000 + 2.345.000 =${NBSP}14.690.000${NBSP}đ`])
  })
  it('gives the sum while typing in thousands, after the very figures being typed', async () => {
    const { typing, line, below, amounts } = await load(1000)
    await typing('500+1200')
    expect(line()).toContain('500 + 1.200 = 1.700.000 đ')
    // Said once: not under the box as well.
    expect(below()).toEqual([])
    expect(amounts()).toEqual([])
  })
  it.each<[TypingUnit, string]>([
    [1, '500000'],
    [1, '500000+'],
    [1000, '500'],
    [1000, '500+'],
  ])('gives no sum for one figure, unit %i: %s', async (unit, typed) => {
    const { typing, line } = await load(unit)
    await typing(typed)
    expect(line()).not.toContain('=')
  })
  it.each<TypingUnit>([1, 1000])('says it is not saved when it could not be read, unit %i', async (unit) => {
    const { type, below, amounts } = await load(unit)
    await type('abc')
    expect(amounts()).toEqual([])
    expect(below()).toEqual([TABLE.unreadable])
  })
  it.each<TypingUnit>([1, 1000])('is not there under empty boxes, unit %i', async (unit) => {
    expect((await load(unit)).below()).toEqual([])
  })
})
