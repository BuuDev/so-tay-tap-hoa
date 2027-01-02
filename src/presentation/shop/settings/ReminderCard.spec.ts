// @vitest-environment happy-dom
// The button that sets the daily reminder leads to the calendar file of the hour chosen above it.
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { DEFAULT_REMINDER_TIME, REMINDER_TIMES, reminderFile } from '../../../domain/reminder/reminder'
import ReminderCard from './ReminderCard.vue'
import { REMINDER_TEXTS, spokenTime } from './settings.texts'

enableAutoUnmount(afterEach)

const load = () => {
  const wrapper = mount(ReminderCard, { attachTo: document.body })
  const links = () => wrapper.findAll('a').map((a) => ({ text: a.text(), href: a.attributes('href') }))
  return { wrapper, links }
}

describe('"Đặt nhắc"', () => {
  it('has no hour in its name, and is for the usual hour at first', () => {
    expect(REMINDER_TEXTS.set).toBe('Đặt nhắc')
    expect(load().links()).toEqual([{ text: 'Đặt nhắc', href: `./${reminderFile(DEFAULT_REMINDER_TIME)}` }])
  })
  it.each(REMINDER_TIMES)('is for %s once that is chosen', async (time) => {
    const { wrapper, links } = load()
    const select = wrapper.get<HTMLSelectElement>('select#reminder-time')
    const option = select.findAll('option').find((o) => o.element.textContent?.trim() === spokenTime(time))
    await select.setValue(option?.element.value)
    expect(links()).toEqual([{ text: 'Đặt nhắc', href: `./${reminderFile(time)}` }])
  })
})
