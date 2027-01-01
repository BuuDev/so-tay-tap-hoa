import { computed, onMounted, onUnmounted, ref, watch, type Ref } from 'vue'
import { newVersionReady, refreshToday, todayDraft, view } from '../../composition/shop'
import { unfinished } from './shared/unfinished'

const isField = (target: unknown) => target instanceof Element && target.matches('input, textarea, select')

/**
 * When to show the line about a new version: never in the way of typing, and never pushing the page down
 * mid-read. Coming back to the app is one such moment, and also when the day may have changed.
 */
export function useNewVersion(): Ref<boolean> {
  const shown = ref(false)
  const inField = ref(false)
  const typing = computed(
    () => inField.value || unfinished.value || todayDraft.amount > 0 || todayDraft.note.trim() !== '',
  )
  watch(typing, (yes) => {
    if (yes) shown.value = false
  })

  /** Called only when the screen changes anyway: another tab, or the app coming back to the front. */
  function offer() {
    // A box removed while it had the cursor may never have reported losing it.
    inField.value = isField(document.activeElement)
    if (newVersionReady.value && !typing.value) shown.value = true
  }
  watch(view, offer, { flush: 'post' })

  function onFocusMove(event: FocusEvent) {
    inField.value = event.type === 'focusin' && isField(event.target)
  }
  function onVisible() {
    if (document.visibilityState !== 'visible') return
    refreshToday()
    offer()
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', onVisible)
    document.addEventListener('focusin', onFocusMove)
    document.addEventListener('focusout', onFocusMove)
  })
  onUnmounted(() => {
    document.removeEventListener('visibilitychange', onVisible)
    document.removeEventListener('focusin', onFocusMove)
    document.removeEventListener('focusout', onFocusMove)
  })

  return shown
}
