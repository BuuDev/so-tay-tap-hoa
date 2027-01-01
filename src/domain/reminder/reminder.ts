/** The hours a daily reminder can be set for. One calendar file is built for each. */
export const REMINDER_TIMES = ['07:00', '12:00', '18:00', '19:00', '20:00', '20:30', '21:00', '22:00'] as const

export type ReminderTime = (typeof REMINDER_TIMES)[number]

export const DEFAULT_REMINDER_TIME: ReminderTime = '20:30'

/** Where the calendar file of a reminder time is served, relative to the app: "nhac/2030.ics". */
export function reminderFile(time: ReminderTime): string {
  return `nhac/${time.replace(':', '')}.ics`
}

const escapeText = (text: string) =>
  text
    .replace(/\\/g, '\\\\')
    .replace(/([,;])/g, '\\$1')
    .replace(/\n/g, '\\n')

/** Calendar files allow 75 bytes a line; longer lines continue on the next one after a space. */
function fold(line: string): string {
  const encoder = new TextEncoder()
  const pieces: string[] = []
  let current = ''
  let size = 0
  for (const char of line) {
    const bytes = encoder.encode(char).length
    if (size + bytes > (pieces.length === 0 ? 75 : 74)) {
      pieces.push(current)
      current = ''
      size = 0
    }
    current += char
    size += bytes
  }
  pieces.push(current)
  return pieces.join('\r\n ')
}

/**
 * A calendar file holding one event that repeats every day at `time` (the phone's own clock) and
 * alerts at that moment. Opening it on an iPhone offers to add the event to Calendar, which then
 * reminds every day without the app running. The same id is used for every time, so the phone can
 * tell a changed reminder from a second one.
 */
export function dailyReminderIcs(time: ReminderTime): string {
  const [hour, minute] = time.split(':')
  const title = 'Ghi tiền bán hàng hôm nay'
  const body = 'Mở ứng dụng Sổ doanh thu ở màn hình chính và ghi số tiền bán được hôm nay.'
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//So doanh thu tap hoa//Nhac ghi so//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:nhac-ghi-so-moi-ngay@so-doanh-thu-tap-hoa',
    'DTSTAMP:20270101T000000Z',
    // No time zone: the event sits at this hour on whatever clock the phone keeps.
    `DTSTART:20270101T${hour}${minute}00`,
    'DURATION:PT10M',
    'RRULE:FREQ=DAILY',
    `SUMMARY:${escapeText(title)}`,
    `DESCRIPTION:${escapeText(body)}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(title)}`,
    'TRIGGER:PT0S',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}
