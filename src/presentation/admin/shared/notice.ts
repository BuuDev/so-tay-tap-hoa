/** What to tell the administrator about the last thing they did. */
export interface Notice {
  tone: 'ok' | 'error'
  text: string
}
