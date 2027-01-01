<script setup lang="ts">
import { PhBank, PhCheckCircle, PhMoney } from '@phosphor-icons/vue'
import { computed, reactive, ref, watch } from 'vue'
import { displayDate, formatVnd, type Entry } from '../../domain/revenue'
import { commitEntries, entries, markDayOff, notify, type EntryDraft } from '../../composition/store'
import { holdWhile, mayDrop } from '../unfinished'
import AmountInput from './AmountInput.vue'

const props = defineProps<{
  date: string
  editing?: Entry | null
  idPrefix: string
  /** Where to keep a new entry while it is typed, so it outlives this form. Editing never touches it. */
  draft?: EntryDraft
}>()
const emit = defineEmits<{ saved: []; cancel: [] }>()

const own = reactive<EntryDraft>({ amount: 0, method: 'cash', note: '' })
const fields = computed(() => (props.draft && !props.editing ? props.draft : own))

watch(
  () => props.editing,
  (entry) => {
    own.amount = entry?.amount ?? 0
    own.method = entry?.method ?? 'cash'
    own.note = entry?.note ?? ''
  },
  { immediate: true },
)

/** The draft was typed before this form came on screen, so it is easy to take for one already saved. */
const leftover = ref((props.draft?.amount ?? 0) > 0)
watch(
  () => props.draft?.amount,
  (amount) => {
    if (!amount) leftover.value = false
  },
)

holdWhile(() => Boolean(props.editing) || fields.value.amount > 0 || fields.value.note.trim() !== '')

/** Whether the sheet around this form may close; asks first when a typed amount would be lost. */
function mayClose(): Promise<boolean> {
  const { amount } = fields.value
  const unsaved = amount > 0 && amount !== props.editing?.amount
  return mayDrop(unsaved ? [amount] : [], props.editing ? 'Lưu thay đổi' : 'Ghi vào sổ')
}
defineExpose({ mayClose })

function submit() {
  // Puts the phone's keyboard away, which would otherwise cover the message that follows.
  if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur()
  const typed = fields.value
  if (typed.amount <= 0) {
    notify('error', 'Chưa có số tiền. Hãy gõ số tiền bán được.')
    return
  }
  const entry: Entry = {
    id: props.editing?.id ?? crypto.randomUUID(),
    date: props.date,
    amount: typed.amount,
    method: typed.method,
    note: typed.note.trim(),
  }
  const next = props.editing
    ? entries.value.map((e) => (e.id === entry.id ? entry : e))
    : [...entries.value, entry]
  if (!commitEntries(next, `Đã ghi ${formatVnd(entry.amount)} cho ngày ${displayDate(entry.date)}.`)) return
  markDayOff(entry.date, false)
  typed.amount = 0
  typed.note = ''
  emit('saved')
}
</script>

<template>
  <form class="stack" @submit.prevent="submit">
    <AmountInput :id="`${idPrefix}-amount`" v-model="fields.amount" label="Số tiền bán được" quick />

    <div class="field">
      <span>Khách trả bằng</span>
      <div class="seg">
        <button type="button" class="seg-btn" :aria-pressed="fields.method === 'cash'" @click="fields.method = 'cash'">
          <PhMoney weight="duotone" />
          Tiền mặt
        </button>
        <button
          type="button"
          class="seg-btn transfer"
          :aria-pressed="fields.method === 'transfer'"
          @click="fields.method = 'transfer'"
        >
          <PhBank weight="duotone" />
          Chuyển khoản
        </button>
      </div>
    </div>

    <label class="field" :for="`${idPrefix}-note`">
      <span>Ghi chú <span class="hint">(không cần cũng được)</span></span>
      <input :id="`${idPrefix}-note`" v-model="fields.note" class="input" type="text" maxlength="200" />
    </label>

    <p v-if="leftover && !editing" class="leftover">Số này chưa ghi vào sổ. Bấm Ghi vào sổ để lưu.</p>
    <div class="row">
      <button type="submit" class="btn btn-primary btn-lg grow">
        <PhCheckCircle weight="duotone" />
        {{ editing ? 'Lưu thay đổi' : 'Ghi vào sổ' }}
      </button>
      <button v-if="editing" type="button" class="btn btn-lg" @click="emit('cancel')">Thôi</button>
    </div>
  </form>
</template>

<style scoped>
.leftover {
  font-weight: 600;
  color: var(--warn);
}
</style>
