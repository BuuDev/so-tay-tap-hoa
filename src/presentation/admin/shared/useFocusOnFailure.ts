import { nextTick, watch, type Ref } from 'vue'

/**
 * While a form works its buttons are disabled, and the focus falls off them. When the work failed, it goes to the box
 * that was refused, or back to the button that sends the form.
 */
export function useFocusOnFailure(form: Readonly<Ref<HTMLElement | null>>, failure: () => unknown): void {
  watch(failure, async (now) => {
    if (!now) return
    await nextTick()
    const find = (selector: string) => form.value?.querySelector<HTMLElement>(selector)
    const target = find('[aria-invalid="true"]') ?? find('[type="submit"]')
    target?.focus()
  })
}
