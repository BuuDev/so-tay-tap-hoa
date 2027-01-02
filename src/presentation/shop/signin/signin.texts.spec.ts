// What went wrong while signing in is told on several screens, whose buttons have other names.
import { describe, expect, it } from 'vitest'
import { NOT_ENTERED, SIGN_IN_PROBLEMS } from './signin.texts'

describe('what to do about a failed sign-in', () => {
  it.each([
    ['no network', SIGN_IN_PROBLEMS.network],
    ['a book that did not come', NOT_ENTERED.unreachable],
    ['a full device', NOT_ENTERED.unsaved],
  ])('ends with signing in again: %s', (_name, text) => {
    expect(text).toMatch(/ rồi đăng nhập lại\.$/)
  })
  it('is to wait and sign in again for an unknown cause, before whom to ask', () => {
    expect(SIGN_IN_PROBLEMS.other).toMatch(/ rồi đăng nhập lại\. Nếu vẫn không được, /)
  })
  it.each([...Object.entries(SIGN_IN_PROBLEMS), ...Object.entries(NOT_ENTERED)])(
    'never names the button: %s',
    (_name, text) => {
      expect(text).not.toMatch(/"Đăng nhập/i)
    },
  )
})
