// Where the book is kept, as every screen tells it.
import { describe, expect, it } from 'vitest'
import { bookPlaceOf, isKeptByAccount, isSignedIn, type BookPlace } from './bookPlace'

describe('bookPlaceOf', () => {
  it.each([
    ['no account', { hasAccount: false, status: 'none', waiting: 0 }, 'device'],
    ['everything on the account', { hasAccount: true, status: 'synced', waiting: 0 }, 'saved'],
    ['one change waiting', { hasAccount: true, status: 'waiting', waiting: 1 }, 'unsaved'],
    ['changes being sent', { hasAccount: true, status: 'syncing', waiting: 3 }, 'unsaved'],
    ['a change made since the last run', { hasAccount: true, status: 'synced', waiting: 1 }, 'unsaved'],
    ['signed out', { hasAccount: true, status: 'signed-out', waiting: 0 }, 'signed-out'],
    ['signed out with changes waiting', { hasAccount: true, status: 'signed-out', waiting: 2 }, 'signed-out'],
    ['locked', { hasAccount: true, status: 'locked', waiting: 0 }, 'locked'],
    ['locked with changes waiting', { hasAccount: true, status: 'locked', waiting: 2 }, 'locked'],
  ] as const)('%s', (_name, book, place) => {
    expect(bookPlaceOf(book)).toBe(place)
  })
})

describe('what follows from the place', () => {
  it.each<[BookPlace, { kept: boolean; signedIn: boolean }]>([
    ['device', { kept: false, signedIn: false }],
    ['signed-out', { kept: false, signedIn: false }],
    ['locked', { kept: false, signedIn: true }],
    ['saved', { kept: true, signedIn: true }],
    ['unsaved', { kept: true, signedIn: true }],
  ])('%s', (place, { kept, signedIn }) => {
    expect(isKeptByAccount(place)).toBe(kept)
    expect(isSignedIn(place)).toBe(signedIn)
  })
})
