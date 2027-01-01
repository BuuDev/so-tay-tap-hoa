import { browserFiles } from '../infrastructure/browser/files'

// How files and text reach the person on this device: the browser's share sheet, download and clipboard.
export const { deliverFile, copyText } = browserFiles
