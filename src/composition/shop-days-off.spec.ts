// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const load = async () => {
  vi.resetModules()
  return await import('./shop')
}

let store: Awaited<ReturnType<typeof load>>

beforeEach(async () => {
  localStorage.clear()
  store = await load()
})

describe('AC-L markDayOff', () => {
  it('updates and saves the settings', async () => {
    expect(store.markDayOff('2026-03-02', true)).toBe(true)
    expect(store.settings.daysOff).toEqual(['2026-03-02'])
    expect((await load()).settings.daysOff).toEqual(['2026-03-02'])
  })
  it('does not duplicate, and removes', () => {
    store.markDayOff('2026-03-02', true)
    expect(store.markDayOff('2026-03-02', true)).toBe(true)
    expect(store.settings.daysOff).toEqual(['2026-03-02'])
    expect(store.markDayOff('2026-03-02', false)).toBe(true)
    expect(store.markDayOff('2026-03-02', false)).toBe(true)
    expect(store.settings.daysOff).toEqual([])
  })
})

describe('AC-L backup and restore', () => {
  const backup = (extra: object) => JSON.stringify({ entries: [], ...extra })

  it('puts daysOff and notebookTotals in the backup', () => {
    store.markDayOff('2026-03-02', true)
    store.updateSettings({ notebookTotals: { '2026-03': 5_000_000 } })
    const data = JSON.parse(store.backupJson())
    expect(data.daysOff).toEqual(['2026-03-02'])
    expect(data.notebookTotals).toEqual({ '2026-03': 5_000_000 })
  })
  it('adds the days off of the file to those of the device', async () => {
    store.markDayOff('2026-03-02', true)
    store.markDayOff('2026-03-05', true)
    store.restoreBackup(backup({ daysOff: ['2026-03-05', '2026-03-01'] }))
    const expected = ['2026-03-01', '2026-03-02', '2026-03-05']
    expect([...store.settings.daysOff].sort()).toEqual(expected)
    expect([...(await load()).settings.daysOff].sort()).toEqual(expected)
  })
  it('only fills the months the device has no total for', () => {
    store.updateSettings({ notebookTotals: { '2026-01': 1000 } })
    store.restoreBackup(backup({ notebookTotals: { '2026-01': 9999, '2026-02': 2000 } }))
    expect(store.settings.notebookTotals).toEqual({ '2026-01': 1000, '2026-02': 2000 })
  })
  it.each([
    ['a bare list', '[]'],
    ['{ entries }', '{"entries":[]}'],
  ])('keeps days off and totals when reading an old file: %s', (_name, json) => {
    store.markDayOff('2026-03-02', true)
    store.updateSettings({ notebookTotals: { '2026-03': 1000 } })
    expect(store.restoreBackup(json)).toBe(0)
    expect(store.settings.daysOff).toEqual(['2026-03-02'])
    expect(store.settings.notebookTotals).toEqual({ '2026-03': 1000 })
  })
  it('round-trips into a clean store', async () => {
    store.markDayOff('2026-03-02', true)
    store.updateSettings({ notebookTotals: { '2026-03': 1000 } })
    const json = store.backupJson()
    localStorage.clear()
    const clean = await load()
    clean.restoreBackup(json)
    expect(clean.settings.daysOff).toEqual(['2026-03-02'])
    expect(clean.settings.notebookTotals).toEqual({ '2026-03': 1000 })
  })
})

describe('AC-L EntryForm', () => {
  const submit = async (amount: string) => {
    const EntryForm = (await import('../presentation/shop/shared/EntryForm.vue')).default
    const wrapper = mount(EntryForm, { props: { date: '2026-03-05', idPrefix: 't' } })
    await wrapper.get('input#t-amount').setValue(amount)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
  }

  it('clears the day-off mark of the day it records', async () => {
    store.markDayOff('2026-03-05', true)
    store.markDayOff('2026-03-06', true)
    await submit('250000')
    expect(store.entries.value).toHaveLength(1)
    expect(store.settings.daysOff).toEqual(['2026-03-06'])
  })
  it('keeps the mark when nothing is recorded', async () => {
    store.markDayOff('2026-03-05', true)
    await submit('')
    expect(store.settings.daysOff).toEqual(['2026-03-05'])
  })
})
