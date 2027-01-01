// Letters and digits that are not mistaken for one another when read out or copied by hand.
const CONSONANTS = 'bdghkmnprstv'
const VOWELS = 'aeiu'
const DIGITS = '23456789'

/**
 * A first password that is easy to read out and type: four syllables and four digits ("bamikedu4729").
 * `pick(n)` gives a random whole number from 0 to n - 1; it must come from a secure source.
 */
export function easyPassword(pick: (n: number) => number): string {
  const one = (letters: string) => letters.charAt(pick(letters.length))
  const syllables = Array.from({ length: 4 }, () => one(CONSONANTS) + one(VOWELS))
  const digits = Array.from({ length: 4 }, () => one(DIGITS))
  return [...syllables, ...digits].join('')
}
