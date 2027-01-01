import { describe, expect, it } from 'vitest'
import {
  ACCOUNT_EMAIL_DOMAIN,
  accountEmail,
  isGuessablePassword,
  isPhone,
  normalizePhone,
  phoneOfAccountEmail,
} from './account'

const PHONE = '0912345678'

describe('phone number', () => {
  it.each([
    PHONE,
    '0912 345 678',
    '0912.345.678',
    '0912-345-678',
    '  0912345678  ',
    '0912. 345 - 678',
    '+84912345678',
    '84912345678',
    '+84 912 345 678',
    '+84.912.345.678',
    '84-912-345-678',
  ])('R1 accepts %j and keeps it as 10 digits starting with 0', (typed) => {
    expect(isPhone(typed)).toBe(true)
    expect(normalizePhone(typed)).toBe(PHONE)
  })
  it('R1 leaves a number already in the kept form as it is', () => {
    expect(normalizePhone(normalizePhone('+84 912 345 678'))).toBe(PHONE)
  })
  it.each([
    ['empty', ''],
    ['only spaces', '   '],
    ['only separators', '.-.'],
    ['one digit', '0'],
    ['9 digits', '091234567'],
    ['11 digits', '09123456789'],
    ['10 digits not starting with 0', '9123456780'],
    ['only the country code', '+84'],
    ['+84 with one digit missing', '+8491234567'],
    ['84 with one digit missing', '8491234567'],
    ['+84 with one digit too many', '+849123456789'],
    ['84 with one digit too many', '849123456789'],
    ['another country code', '+85912345678'],
    ['a letter in place of a digit', '091234567a'],
    ['a letter after the number', '0912345678a'],
    ['a letter before the number', 'a0912345678'],
    ['only letters', 'abcdefghij'],
  ])('R1 rejects %s (%j)', (_name, typed) => {
    expect(isPhone(typed)).toBe(false)
  })
})

describe('guessable password', () => {
  it.each([
    PHONE,
    'abc0912345678xyz',
    '0912 345 678',
    '0912.345.678',
    'tiem0912-345-678',
    '912345678',
    'tiem912345678',
    '912 345 678',
    '+84912345678',
    '84912345678',
  ])('R2 %j contains the phone number', (password) => {
    expect(isGuessablePassword(password, PHONE)).toBe(true)
  })
  it.each(['aaaaaaaa', '00000000', '!!!!!!!!!!!!'])('R2 %j is one repeated character', (password) => {
    expect(isGuessablePassword(password, PHONE)).toBe(true)
  })
  it.each(['12345678', '23456789', '87654321', '76543210'])('R2 %j is a run of digits', (password) => {
    expect(isGuessablePassword(password, '0977000111')).toBe(true)
  })
  it.each([
    'tiemtaphoa2027',
    'aaaaaaab',
    '12345679',
    '11223344',
    'abcdefgh',
    '12345678a',
    // Part of the number, or somebody else's.
    'tiem12345678',
    '0987654320',
  ])('R2 accepts %j', (password) => {
    expect(isGuessablePassword(password, PHONE)).toBe(false)
  })
})

describe('account email', () => {
  it('R6 is the phone number at the account domain', () => {
    expect(accountEmail(PHONE)).toBe(`${PHONE}@${ACCOUNT_EMAIL_DOMAIN}`)
  })
  it.each([PHONE, '0300000000', '0999999999'])('R6 gives %j back from its own email', (phone) => {
    expect(phoneOfAccountEmail(accountEmail(phone))).toBe(phone)
  })
  it.each([
    ['empty text', ''],
    ["an administrator's real email", 'quantri@example.com'],
    ['a phone number at another domain', `${PHONE}@example.com`],
    ['a domain that only ends like ours', `${PHONE}@x${ACCOUNT_EMAIL_DOMAIN}`],
    ['a subdomain of ours', `${PHONE}@x.${ACCOUNT_EMAIL_DOMAIN}`],
    ['a domain that only starts like ours', `${PHONE}@${ACCOUNT_EMAIL_DOMAIN}.example.com`],
    ['a name at our domain', `quantri@${ACCOUNT_EMAIL_DOMAIN}`],
    ['nothing at our domain', `@${ACCOUNT_EMAIL_DOMAIN}`],
    ['9 digits at our domain', `091234567@${ACCOUNT_EMAIL_DOMAIN}`],
    ['a 13-digit tax code at our domain', `0123456789001@${ACCOUNT_EMAIL_DOMAIN}`],
    ['only our domain', ACCOUNT_EMAIL_DOMAIN],
    ['only a phone number', PHONE],
  ])('R6 gives null for %s (%j)', (_name, email) => {
    expect(phoneOfAccountEmail(email)).toBeNull()
  })
})
