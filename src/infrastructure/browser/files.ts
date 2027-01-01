import type { DeliverResult, FileGateway } from '../../application/ports'
import { isInstalled } from './install'

export class BrowserFiles implements FileGateway {
  constructor(private readonly isInstalled: () => boolean) {}

  /**
   * Hands a file to the person: the system share sheet where there is one (iPhone: Zalo, AirDrop, Files),
   * otherwise a plain download. Opened from the home screen, a download may silently do nothing, so a share
   * sheet that breaks there is reported as 'failed' instead.
   */
  async deliverFile(filename: string, content: string, type: string, title: string): Promise<DeliverResult> {
    const file = new File([content], filename, { type })
    if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title })
        return 'shared'
      } catch (error) {
        // Closing the share sheet is a choice, not a failure.
        if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
        console.error('Không mở được bảng chia sẻ', error)
        if (this.isInstalled()) return 'failed'
      }
    }
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    return 'downloaded'
  }

  /** Copies text for pasting into the tax site. Returns false when the browser refuses. */
  async copyText(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch (error) {
      console.error('Không chép được', error)
      return false
    }
  }
}

const files: FileGateway = new BrowserFiles(isInstalled)

export const deliverFile: FileGateway['deliverFile'] = (filename, content, type, title) =>
  files.deliverFile(filename, content, type, title)
export const copyText: FileGateway['copyText'] = (text) => files.copyText(text)
