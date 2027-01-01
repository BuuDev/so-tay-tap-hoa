<script setup lang="ts">
import { PhCheckCircle } from '@phosphor-icons/vue'
import { computed, ref, watch } from 'vue'
import { formatVnd, monthBulkOf, setMonthBulk } from '../../domain/revenue'
import { commitEntries, entries } from '../../composition/store'
import { holdWhile, mayDrop } from '../unfinished'
import AmountInput from './AmountInput.vue'

const props = defineProps<{ yearMonth: string }>()
const emit = defineEmits<{ saved: [] }>()

const cash = ref(0)
const transfer = ref(0)
const label = computed(() => {
  const [year, month] = props.yearMonth.split('-')
  return `tháng ${Number(month)} năm ${year}`
})

watch(
  () => props.yearMonth,
  (yearMonth) => {
    const bulk = monthBulkOf(entries.value, yearMonth)
    cash.value = bulk.cash
    transfer.value = bulk.transfer
  },
  { immediate: true },
)

/** Amounts typed here that the book does not have yet. */
function unsaved(): number[] {
  const bulk = monthBulkOf(entries.value, props.yearMonth)
  const typed: number[] = []
  if (cash.value !== bulk.cash) typed.push(cash.value)
  if (transfer.value !== bulk.transfer) typed.push(transfer.value)
  return typed.filter((amount) => amount > 0)
}

holdWhile(() => unsaved().length > 0)
defineExpose({ mayClose: () => mayDrop(unsaved()) })

function submit() {
  const next = setMonthBulk(entries.value, props.yearMonth, { cash: cash.value, transfer: transfer.value })
  const total = cash.value + transfer.value
  const text = total > 0 ? `Đã ghi tổng ${label.value}: ${formatVnd(total)}.` : `Đã bỏ số tổng của ${label.value}.`
  if (commitEntries(next, text, true)) emit('saved')
}
</script>

<template>
  <form class="stack" @submit.prevent="submit">
    <p class="muted">
      Dùng khi {{ label }} không ghi từng ngày. Gõ tổng số tiền bán được của cả tháng. Không nhớ chia ra thế nào
      thì gõ hết vào ô tiền mặt.
    </p>
    <AmountInput id="bulk-cash" v-model="cash" label="Tiền mặt cả tháng" />
    <AmountInput id="bulk-transfer" v-model="transfer" label="Chuyển khoản cả tháng" />
    <button type="submit" class="btn btn-primary btn-lg">
      <PhCheckCircle weight="duotone" />
      Ghi vào sổ
    </button>
  </form>
</template>
