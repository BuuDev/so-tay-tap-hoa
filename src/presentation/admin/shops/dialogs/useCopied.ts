import { onUnmounted, ref, type Ref } from 'vue'

export interface CopiedModel {
  copied: Ref<boolean>
  refused: Ref<boolean>
  copyIt: (text: string) => Promise<void>
}

/** Copying, and saying for a moment that it was done. */
export function useCopied(copy: (text: string) => Promise<boolean>): CopiedModel {
  const copied = ref(false)
  const refused = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  onUnmounted(() => clearTimeout(timer))

  async function copyIt(text: string) {
    const ok = await copy(text)
    clearTimeout(timer)
    copied.value = ok
    refused.value = !ok
    if (ok) timer = setTimeout(() => (copied.value = false), 3000)
  }

  return { copied, refused, copyIt }
}
