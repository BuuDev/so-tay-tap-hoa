import { computed, onBeforeUnmount, reactive, watch } from 'vue'
import { formatVnd } from '../domain/revenue'
import { ask } from '../composition/store'

const holders = reactive(new Set<symbol>())

/** Some form on screen holds typing that is not saved yet. */
export const unfinished = computed(() => holders.size > 0)

/** Counts the calling component as unfinished while `busy` is true and it is on screen. */
export function holdWhile(busy: () => boolean): void {
  const id = Symbol()
  watch(busy, (yes) => void (yes ? holders.add(id) : holders.delete(id)), { immediate: true })
  onBeforeUnmount(() => holders.delete(id))
}

/** Asks before typed amounts are thrown away; with none, there is nothing to ask. `button` saves them. */
export async function mayDrop(amounts: number[], button = 'Ghi vào sổ'): Promise<boolean> {
  if (amounts.length === 0) return true
  return await ask({
    title: 'Số này chưa ghi vào sổ',
    text: `Vừa gõ ${amounts.map(formatVnd).join(' và ')} nhưng chưa bấm ${button}. Đóng lại thì số này mất.`,
    yes: 'Bỏ số này',
    no: 'Quay lại',
    danger: true,
  })
}
