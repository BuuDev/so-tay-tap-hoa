import { computed } from 'vue'
import { sync } from '../../../composition/sync'
import { bookPlaceOf, type BookPlace } from '../../../domain/account/bookPlace'

export type { BookPlace }

/** Where the book is kept right now. */
export const bookPlace = computed<BookPlace>(() =>
  bookPlaceOf({
    hasAccount: !!sync && sync.account.value !== null,
    status: sync?.status.value ?? 'none',
    waiting: sync?.pendingCount.value ?? 0,
  }),
)

/** The account of this device has no phone number, so whoever signs out of it cannot sign in again. */
export const hasNoPhone = computed(() => sync?.account.value?.phone === '')

/**
 * How many changes the account does not have because sending them did not work. 0 while they are on their way, so
 * the words on screen do not flicker with every entry.
 */
export const stuckChanges = computed(() =>
  bookPlace.value === 'unsaved' && sync?.status.value === 'waiting' ? sync.pendingCount.value : 0,
)
