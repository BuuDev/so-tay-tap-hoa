// Signing in: a phone number is the name, a password is the secret.
// Many people know a shop's phone number, so it never opens the book on its own.

export const MIN_PASSWORD_LENGTH = 8

/**
 * The made-up mail domain behind every phone number. ".invalid" can never be registered, so no mail
 * can ever reach a stranger. The app and the admin function both read it from here; changing it
 * locks every existing account out.
 */
export const ACCOUNT_EMAIL_DOMAIN = 'mst.sodoanhthu.invalid'

/** The address a shop's account is kept under. `phone` is already in the form of `normalizePhone`. */
export function accountEmail(phone: string): string {
  return `${phone}@${ACCOUNT_EMAIL_DOMAIN}`
}

/** The phone number behind a shop's address, or null when the address is not one made from a phone number. */
export function phoneOfAccountEmail(email: string): string | null {
  const end = `@${ACCOUNT_EMAIL_DOMAIN}`
  if (!email.endsWith(end)) return null
  const phone = email.slice(0, -end.length)
  return isPhone(phone) ? phone : null
}

/** A tax code as typed, without the spaces and dashes people write it with ("0123456789-001"). */
export function normalizeTaxCode(text: string): string {
  return text.replace(/[\s-]/g, '')
}

/**
 * 10 digits (a business), 13 digits (a branch), or 12 digits (the owner's personal ID number,
 * which household businesses use as their tax code since July 2025).
 */
export function isTaxCode(text: string): boolean {
  return /^(\d{10}|\d{12}|\d{13})$/.test(normalizeTaxCode(text))
}

/**
 * A phone number in the one form accounts are kept under: "0912 345 678", "0912.345.678",
 * "+84 912-345-678" and "84912345678" all become "0912345678". Anything else only loses its
 * spaces, dots and dashes; ask `isPhone` whether it is a number at all.
 */
export function normalizePhone(text: string): string {
  return text.replace(/[\s.-]/g, '').replace(/^\+?84(\d{9})$/, '0$1')
}

/** A Vietnamese mobile number: 10 digits starting with 0, in any way `normalizePhone` understands. */
export function isPhone(text: string): boolean {
  return /^0\d{9}$/.test(normalizePhone(text))
}

/**
 * What an administrator types to confirm erasing a shop: its phone number, or, for an account that has
 * none, the first 8 characters of its id, which is how the admin page names such an account.
 */
export function deleteConfirmation(shop: { id: string; phone: string }): string {
  return shop.phone || shop.id.slice(0, 8).toLowerCase()
}

/** Whether `typed` confirms erasing this shop. Nothing typed never does. */
export function confirmsDelete(shop: { id: string; phone: string }, typed: string): boolean {
  const said = shop.phone ? normalizePhone(typed) : typed.trim().toLowerCase()
  return said !== '' && said === deleteConfirmation(shop)
}

export function isPassword(text: string): boolean {
  return text.length >= MIN_PASSWORD_LENGTH
}

const DIGITS = '01234567890123456789'
const DIGITS_DOWN = [...DIGITS].reverse().join('')

/**
 * A password somebody who only knows the phone number would try first: the number itself (or a
 * password containing it, with or without its leading 0), one character repeated, or digits counted up or down ("12345678").
 */
export function isGuessablePassword(password: string, phone: string): boolean {
  // Without the leading 0, so the "+84…" way of writing it is caught too.
  const number = normalizePhone(phone).replace(/^0/, '')
  // Typed with its dots, dashes or spaces, it is still the phone number.
  if (number !== '' && password.replace(/[\s.-]/g, '').includes(number)) return true
  if (new Set(password).size <= 1) return true
  return DIGITS.includes(password) || DIGITS_DOWN.includes(password)
}
