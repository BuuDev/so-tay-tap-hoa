import { describe, expect, it } from 'vitest'
import { isGuessablePassword, isPassword, isTaxCode, MIN_PASSWORD_LENGTH, normalizeTaxCode } from './account'

const digits = (n: number) => '0123456789'.repeat(3).slice(0, n)

describe('tax code', () => {
  it.each([10, 12, 13])('AC-1 accepts %i digits', (n) => {
    expect(isTaxCode(digits(n))).toBe(true)
  })
  it.each([1, 9, 11, 14, 30])('AC-1 rejects %i digits', (n) => {
    expect(isTaxCode(digits(n))).toBe(false)
  })
  it.each(['', '   ', '-', '012345678a', 'abcdefghij', '0123456789a', 'MST0123456789'])(
    'AC-1 rejects %j (empty or with letters)',
    (text) => {
      expect(isTaxCode(text)).toBe(false)
    },
  )
  it.each([
    ['0123456789-001', '0123456789001'],
    ['0123 456 789', '0123456789'],
    ['  0123456789  ', '0123456789'],
    ['01-2345 6789-01', '012345678901'],
  ])('AC-1 accepts %j after removing spaces and hyphens', (typed, plain) => {
    expect(normalizeTaxCode(typed)).toBe(plain)
    expect(isTaxCode(typed)).toBe(true)
  })
  it('AC-1 does not count spaces and hyphens as digits', () => {
    expect(isTaxCode('012345678-')).toBe(false)
  })
})

describe('password', () => {
  it('AC-1 needs at least 8 characters', () => {
    expect(MIN_PASSWORD_LENGTH).toBe(8)
  })
  it.each(['', 'a', '1234567'])('AC-1 rejects the short password %j', (text) => {
    expect(isPassword(text)).toBe(false)
  })
  it.each(['12345678', 'abcdefgh', 'một mật khẩu rất dài '.repeat(3)])('AC-1 accepts %j', (text) => {
    expect(isPassword(text)).toBe(true)
  })
})

describe('guessable password', () => {
  const number = '0123456789001'

  it.each([
    ['0123456789001', number],
    ['abc0123456789001xyz', number],
    ['0123456789001', '0123456789-001'],
    ['shop0123456789001', ' 0123 456 789 001 '],
    ['0123456789-001', number],
  ])('AC-1 R6 %j contains the number %j', (password, typed) => {
    expect(isGuessablePassword(password, typed)).toBe(true)
  })
  it.each(['aaaaaaaa', '00000000', '!!!!!!!!!!!!'])('AC-1 R6 %j is one repeated character', (password) => {
    expect(isGuessablePassword(password, number)).toBe(true)
  })
  it.each(['12345678', '87654321', '90123456', '10987654', '01234567890123', '98765432109876'])(
    'AC-1 R6 %j is a run of consecutive digits',
    (password) => {
      expect(isGuessablePassword(password, '5555511111')).toBe(true)
    },
  )
  it.each(['tiemtaphoa2027', 'aaaaaaab', '12345679', '13579135', '11223344', '12345678a', 'abcdefgh', '012345678x'])(
    'AC-1 R6 accepts %j',
    (password) => {
      expect(isGuessablePassword(password, number)).toBe(false)
    },
  )
  it('AC-1 R6 does not call every password guessable when the phone number is empty', () => {
    expect(isGuessablePassword('tiemtaphoa2027', '')).toBe(false)
  })
})
