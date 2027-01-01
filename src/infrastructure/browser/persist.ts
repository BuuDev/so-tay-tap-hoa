import type { StorageKeeper } from '../../application/ports'

/** Asks the browser to keep the book even when the device runs low on space. */
export class BrowserStorageKeeper implements StorageKeeper {
  askToKeep(): void {
    navigator.storage?.persist?.().catch((error: unknown) => console.error('Không xin được quyền lưu bền', error))
  }
}
