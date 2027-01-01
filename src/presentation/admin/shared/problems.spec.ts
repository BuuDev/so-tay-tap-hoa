import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AdminError, type AdminProblem, type PasswordChange } from '../../../composition/admin'
import { ADMIN_REFUSALS } from '../../../domain/account/shops'
import { explain, PASSWORD_CHANGES } from './problems'

beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => vi.restoreAllMocks())

const CODES: AdminProblem[] = [...ADMIN_REFUSALS, 'wrong', 'network', 'other']

describe('what the admin page says when something went wrong', () => {
  it.each(CODES)('has a sentence for %s', (code) => {
    const sentence = explain(new AdminError(code))
    expect(sentence.trim()).not.toBe('')
    expect(sentence).not.toBe(code)
  })
  it.each(CODES)('says neither "tiệm" nor "cất" for %s', (code) => {
    expect(explain(new AdminError(code)).normalize('NFC')).not.toMatch(/tiệm|cất/i)
  })
  it.each([new Error('boom'), 'boom', null, undefined])(
    'still has a sentence for something that is not an AdminError: %s',
    (error) => {
      expect(explain(error).trim()).not.toBe('')
    },
  )
})

describe("how changing the administrator's password went", () => {
  const SAID: Record<PasswordChange, string> = {
    ok: 'Đã đổi mật khẩu. Các máy khác phải đăng nhập lại.',
    'wrong-current': 'Mật khẩu hiện tại chưa đúng. Hãy gõ lại.',
    'same-password': 'Mật khẩu mới trùng mật khẩu hiện tại. Hãy gõ mật khẩu khác.',
    network:
      'Chưa rõ đã đổi được hay chưa. Hãy xem lại mạng rồi đăng nhập lại bằng mật khẩu mới; không được thì dùng mật khẩu cũ.',
    // The same words as for a shop's password.
    'bad-password': explain(new AdminError('bad-password')),
    'guessable-password': explain(new AdminError('guessable-password')),
  }

  it.each(Object.entries(SAID) as [PasswordChange, string][])(
    '%s is said as the glossary has it',
    (answer, sentence) => {
      expect(sentence.trim()).not.toBe('')
      expect(PASSWORD_CHANGES[answer]).toBe(sentence)
    },
  )
  it('has nothing else to say', () => {
    expect(Object.keys(PASSWORD_CHANGES).sort()).toEqual(Object.keys(SAID).sort())
  })
})
