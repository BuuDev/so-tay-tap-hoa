/** What time it is. Rules and screens get a date from here instead of asking the system themselves. */
export interface Clock {
  now(): Date
  /** Today as YYYY-MM-DD on the device's own calendar. */
  today(): string
}
