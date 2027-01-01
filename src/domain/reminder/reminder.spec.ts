import { afterEach, describe, expect, it, vi } from 'vitest'
import { dailyReminderIcs, DEFAULT_REMINDER_TIME, reminderFile, REMINDER_TIMES } from './reminder'

const times = [...REMINDER_TIMES]
const unfolded = (ics: string) =>
  ics
    .replaceAll('\r\n ', '')
    .split('\r\n')
    .filter((line) => line !== '')

// Lines strictly between BEGIN:name and END:name.
const block = (lines: string[], name: string) => {
  const begin = lines.indexOf(`BEGIN:${name}`)
  const end = lines.indexOf(`END:${name}`)
  expect(begin).toBeGreaterThanOrEqual(0)
  expect(end).toBeGreaterThan(begin)
  return lines.slice(begin + 1, end)
}

const event = (ics: string) => block(unfolded(ics), 'VEVENT')
const alarm = (ics: string) => block(event(ics), 'VALARM')
// The event's own properties, without the alarm.
const eventProps = (ics: string) => {
  const lines = event(ics)
  return lines.filter((_, i) => i < lines.indexOf('BEGIN:VALARM') || i > lines.indexOf('END:VALARM'))
}
const props = (lines: string[], name: string) => lines.filter((line) => new RegExp(`^${name}[;:]`).test(line))

afterEach(() => vi.useRealTimers())

describe('AC-O REMINDER_TIMES', () => {
  it('holds valid HH:MM times, unique and ascending', () => {
    expect(times.length).toBeGreaterThan(0)
    for (const time of times) expect(time).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/)
    expect(new Set(times).size).toBe(times.length)
    expect(times).toEqual([...times].sort())
  })
  it("has '20:30' as the default", () => {
    expect(DEFAULT_REMINDER_TIME).toBe('20:30')
    expect(times).toContain('20:30')
  })
})

describe('AC-O reminderFile', () => {
  it.each([
    ['20:30', 'nhac/2030.ics'],
    ['07:00', 'nhac/0700.ics'],
  ] as const)('%s -> %s', (time, path) => {
    expect(reminderFile(time)).toBe(path)
  })
  it('gives a different relative path for every time', () => {
    const paths = times.map(reminderFile)
    expect(new Set(paths).size).toBe(times.length)
    expect(paths.some((path) => path.startsWith('/'))).toBe(false)
  })
})

describe.each(times)('AC-O dailyReminderIcs(%s)', (time) => {
  const ics = dailyReminderIcs(time)
  const hhmmss = `${time.replace(':', '')}00`

  it('uses CRLF on every line inside a VCALENDAR', () => {
    expect(ics.endsWith('\r\n')).toBe(true)
    expect(ics.replaceAll('\r\n', '')).not.toMatch(/[\r\n]/)
    const lines = unfolded(ics)
    expect(lines[0]).toBe('BEGIN:VCALENDAR')
    expect(lines.at(-1)).toBe('END:VCALENDAR')
    expect(lines).toContain('VERSION:2.0')
    expect(props(lines, 'PRODID')).toHaveLength(1)
  })
  it('has exactly one event with the required properties', () => {
    const lines = unfolded(ics)
    expect(lines.filter((l) => l === 'BEGIN:VEVENT')).toHaveLength(1)
    expect(lines.filter((l) => l === 'END:VEVENT')).toHaveLength(1)
    for (const name of ['UID', 'DTSTAMP', 'DTSTART', 'RRULE', 'SUMMARY']) {
      expect(props(eventProps(ics), name), name).toHaveLength(1)
    }
    expect(props(eventProps(ics), 'SUMMARY')[0]).toContain('Ghi tiền bán hàng hôm nay')
  })
  it('starts at that floating local time', () => {
    const start = props(eventProps(ics), 'DTSTART')[0]
    expect(start).toMatch(new RegExp(`:\\d{8}T${hhmmss}$`))
    expect(start).not.toContain('TZID')
  })
  it('repeats daily for ever', () => {
    const rule = props(eventProps(ics), 'RRULE')[0]
    expect(rule).toMatch(/^RRULE:FREQ=DAILY(;|$)/)
    expect(rule).not.toMatch(/UNTIL|COUNT|INTERVAL=(?!1(;|$))/)
  })
  it('has one display alarm at the event time', () => {
    expect(unfolded(ics).filter((l) => l === 'BEGIN:VALARM')).toHaveLength(1)
    expect(unfolded(ics).filter((l) => l === 'END:VALARM')).toHaveLength(1)
    const lines = alarm(ics)
    expect(lines).toContain('ACTION:DISPLAY')
    expect(props(lines, 'DESCRIPTION')).toHaveLength(1)
    const triggers = props(lines, 'TRIGGER')
    expect(triggers).toHaveLength(1)
    // A zero duration: "-PT0M", "PT0S", ...
    expect(triggers[0]).toMatch(/^TRIGGER(;[^:]*)?:[+-]?P(0[WD])?(T(0H)?(0M)?(0S)?)?$/)
  })
  it('keeps every line within 75 bytes', () => {
    for (const line of ics.split('\r\n')) expect(Buffer.byteLength(line, 'utf8'), line).toBeLessThanOrEqual(75)
  })
  it('is the same on every call, even later', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2030, 5, 15, 9, 45, 12))
    expect(dailyReminderIcs(time)).toBe(ics)
  })
})

describe('AC-O across times', () => {
  it('shares one UID and differs in content', () => {
    const files = times.map(dailyReminderIcs)
    expect(new Set(files.map((f) => props(eventProps(f), 'UID')[0])).size).toBe(1)
    expect(new Set(files).size).toBe(times.length)
  })
})
