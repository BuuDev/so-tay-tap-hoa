import { ref } from 'vue'
import { browserFiles } from '../infrastructure/browser/files'
import { keepUpToDate } from '../infrastructure/browser/updates'

// How files and text reach the person on this device: the browser's share sheet, download and clipboard.
export const { deliverFile, copyText } = browserFiles

// Whether the app runs from its own icon or in a browser tab.
export { isInstalled, isUninstalledOnIphone } from '../infrastructure/browser/install'

/** A newer build is ready; it shows after `reloadPage`, which is left to the person so no typing is lost. */
export const newVersionReady = ref(false)
export { reloadPage } from '../infrastructure/browser/updates'

export function startUpdates(): void {
  keepUpToDate(`${import.meta.env.BASE_URL}sw.js`, () => (newVersionReady.value = true))
}
