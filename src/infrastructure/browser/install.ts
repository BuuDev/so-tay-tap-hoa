/** True when the app was opened from its own icon (home screen, Dock), not in a browser tab. */
export function isInstalled(): boolean {
  // `standalone` is Safari's own, older answer to the same question.
  const { standalone } = navigator as Navigator & { standalone?: boolean }
  return standalone === true || window.matchMedia('(display-mode: standalone)').matches
}

/** True on an iPhone or iPad showing the app in a browser tab, where it could be put on the home screen. */
export function isUninstalledOnIphone(): boolean {
  // An iPad introduces itself as a Mac; only the touch screen tells them apart.
  const apple =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)
  return apple && !isInstalled()
}
