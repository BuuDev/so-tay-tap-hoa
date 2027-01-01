import type { RandomSource } from '../../application/ports'

/** The browser's cryptographic random numbers: passwords are made from them. */
export class BrowserRandom implements RandomSource {
  newId(): string {
    return crypto.randomUUID()
  }

  below(limit: number): number {
    const [drawn] = crypto.getRandomValues(new Uint32Array(1))
    // Never a stand-in number: a password would be made from it.
    if (drawn === undefined) throw new Error('no random number')
    return drawn % limit
  }
}
