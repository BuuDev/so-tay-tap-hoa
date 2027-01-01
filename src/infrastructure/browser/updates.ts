/**
 * Turns on the service worker at `url` and calls `onNewVersion` when a newer build has taken over while
 * this page still shows the old one. The very first install is not a new version, so it is not reported.
 */
export function keepUpToDate(url: string, onNewVersion: () => void): void {
  if (!('serviceWorker' in navigator)) return
  const worker = navigator.serviceWorker

  let controlled = worker.controller !== null
  worker.addEventListener('controllerchange', () => {
    if (controlled) onNewVersion()
    controlled = true
  })

  // An app opened from the home screen has no reload button, so coming back to it is the moment to look.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return
    worker
      .getRegistration()
      .then((registration) => registration?.update())
      // Usually just no network: the next return looks again.
      .catch((error: unknown) => console.warn('Chưa xem được có bản mới hay không', error))
  })

  window.addEventListener('load', () => {
    worker
      .register(url)
      .catch((error: unknown) => console.error('Không bật được chế độ dùng không cần mạng', error))
  })
}

export function reloadPage(): void {
  window.location.reload()
}
