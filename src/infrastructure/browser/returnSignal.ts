import type { ReturnSignal } from '../../application/ports'

export class BrowserReturnSignal implements ReturnSignal {
  onReturn(listener: () => void): void {
    window.addEventListener('online', () => listener())
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') listener()
    })
  }
}
