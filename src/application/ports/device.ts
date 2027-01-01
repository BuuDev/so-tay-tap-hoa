/** 'failed': nothing left the app. */
export type DeliverResult = 'shared' | 'downloaded' | 'cancelled' | 'failed'

/** Handing files and text to the person using the device. */
export interface FileGateway {
  deliverFile(filename: string, content: string, type: string, title: string): Promise<DeliverResult>
  /** Returns false when the device refuses. */
  copyText(text: string): Promise<boolean>
}

/** Chance, which the rules never make up themselves. */
export interface RandomSource {
  /** An id no other line of any book has. */
  newId(): string
  /** A whole number from 0 up to, not including, `limit`. */
  below(limit: number): number
}

/** Putting the page on paper. */
export interface Printer {
  /** Opens the device's print dialog; what comes of it is not known. */
  print(): void
}

/** Keeping what is stored here even when the device runs low on space. */
export interface StorageKeeper {
  /** Only a wish: the device may say no, and the app goes on either way. */
  askToKeep(): void
}

/** The moments to catch up with the account: the network returned, or the person came back to the app. */
export interface ReturnSignal {
  onReturn(listener: () => void): void
}
