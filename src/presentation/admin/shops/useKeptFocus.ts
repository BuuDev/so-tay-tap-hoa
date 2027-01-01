import { nextTick, watch, type Ref } from 'vue'

/**
 * Keeps the keyboard where it was. The buttons of the page are disabled while something is being done, and the focus
 * falls off them; afterwards it returns to the same button. A dialog gives the focus back by itself, unless the shop
 * it was about is no longer there: then it goes to `fallback`.
 */
export function useKeptFocus(
  busy: Ref<boolean>,
  dialogOpen: () => boolean,
  fallback: Readonly<Ref<HTMLElement | null>>,
): void {
  let held: Element | null = null
  const isLost = () => document.activeElement === document.body

  // At once, while the button still has it; given back only when the page is drawn with the button enabled again.
  watch(busy, (working) => working && (held = document.activeElement), { flush: 'sync' })
  watch(
    busy,
    (working) => {
      if (working || !isLost()) return
      if (held instanceof HTMLElement && held.isConnected) held.focus({ preventScroll: true })
    },
    { flush: 'post' },
  )

  watch(dialogOpen, async (open) => {
    if (open) return
    await nextTick()
    if (isLost()) fallback.value?.focus({ preventScroll: true })
  })
}
