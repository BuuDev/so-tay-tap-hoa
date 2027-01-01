import { describe, expect, it } from 'vitest'
import { isGuessablePassword, isPassword } from './account'
import { easyPassword } from './easyPassword'

type Pick = (n: number) => number
const PHONES = ['0912345678', '0300000000', '0999999999', '0922222222']

const expectGood = (password: string) => {
  expect(isPassword(password), password).toBe(true)
  for (const phone of PHONES) expect(isGuessablePassword(password, phone), `${password} / ${phone}`).toBe(false)
}

// Alternates between the smallest and the largest choice.
const alternating = (first: 0 | 1): Pick => {
  let turn = first
  return (n) => {
    turn = turn ? 0 : 1
    return turn ? 0 : n - 1
  }
}
// A small seeded generator (mulberry32), so a failure can be repeated.
const seeded = (seed: number): Pick => {
  let a = seed
  return (n) => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 2 ** 32) * n)
  }
}
const counting = (): Pick => {
  let i = 0
  return (n) => i++ % n
}

describe('first password', () => {
  it.each<[string, Pick]>([
    ['always the smallest', () => 0],
    ['always the largest', (n) => n - 1],
    ['smallest and largest in turn', alternating(0)],
    ['largest and smallest in turn', alternating(1)],
    ['counting up', counting()],
  ])('R7 is long enough and not guessable when picking %s', (_name, pick) => {
    expectGood(easyPassword(pick))
  })
  it('R7 is long enough and not guessable for 1000 seeds', () => {
    for (let seed = 0; seed < 1000; seed++) expectGood(easyPassword(seeded(seed)))
  })
})
