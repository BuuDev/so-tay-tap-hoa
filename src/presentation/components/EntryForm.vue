<script setup lang="ts">
import { PhBank, PhCheckCircle, PhMoney } from '@phosphor-icons/vue'
import { ref, watch } from 'vue'
import { displayDate, formatVnd, type Entry, type PaymentMethod } from '../../domain/revenue'
import { commitEntries, entries, markDayOff, notify } from '../../composition/store'
import AmountInput from './AmountInput.vue'

const props = defineProps<{ date: string; editing?: Entry | null; idPrefix: string }>()
const emit = defineEmits<{ saved: []; cancel: [] }>()

const amount = ref(0)
const method = ref<PaymentMethod>('cash')
const note = ref('')

watch(
  () => props.editing,
  (entry) => {
    amount.value = entry?.amount ?? 0
    method.value = entry?.method ?? 'cash'
    note.value = entry?.note ?? ''
  },
  { immediate: true },
)

function submit() {
  if (amount.value <= 0) {
    notify('error', 'Chưa có số tiền. Hãy gõ số tiền bán được.')
    return
  }
  const entry: Entry = {
    id: props.editing?.id ?? crypto.randomUUID(),
    date: props.date,
    amount: amount.value,
    method: method.value,
    note: note.value.trim(),
  }
  const next = props.editing
    ? entries.value.map((e) => (e.id === entry.id ? entry : e))
    : [...entries.value, entry]
  if (!commitEntries(next, `Đã ghi ${formatVnd(entry.amount)} cho ngày ${displayDate(entry.date)}.`)) return
  markDayOff(entry.date, false)
  amount.value = 0
  note.value = ''
  emit('saved')
}
</script>

<template>
  <form class="stack" @submit.prevent="submit">
    <AmountInput :id="`${idPrefix}-amount`" v-model="amount" label="Số tiền bán được" quick />

    <div class="field">
      <span>Khách trả bằng</span>
      <div class="seg">
        <button type="button" class="seg-btn" :aria-pressed="method === 'cash'" @click="method = 'cash'">
          <PhMoney weight="duotone" />
          Tiền mặt
        </button>
        <button
          type="button"
          class="seg-btn transfer"
          :aria-pressed="method === 'transfer'"
          @click="method = 'transfer'"
        >
          <PhBank weight="duotone" />
          Chuyển khoản
        </button>
      </div>
    </div>

    <label class="field" :for="`${idPrefix}-note`">
      <span>Ghi chú <span class="hint">(không cần cũng được)</span></span>
      <input :id="`${idPrefix}-note`" v-model="note" class="input" type="text" maxlength="200" />
    </label>

    <div class="row">
      <button type="submit" class="btn btn-primary btn-lg grow">
        <PhCheckCircle weight="duotone" />
        {{ editing ? 'Lưu thay đổi' : 'Ghi vào sổ' }}
      </button>
      <button v-if="editing" type="button" class="btn btn-lg" @click="emit('cancel')">Thôi</button>
    </div>
  </form>
</template>
