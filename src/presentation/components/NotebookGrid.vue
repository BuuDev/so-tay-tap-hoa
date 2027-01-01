<script setup lang="ts">
import {
  PhBank,
  PhCheckCircle,
  PhEquals,
  PhMoney,
  PhMoonStars,
  PhNotebook,
  PhPlus,
  PhWarning,
} from '@phosphor-icons/vue'
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import {
  calendarOf,
  caretAfterGrouping,
  dayCell,
  formatNumber,
  groupDigits,
  formatParts,
  formatVnd,
  meansDayOff,
  monthBulkOf,
  monthProgress,
  parseSum,
  setDayParts,
  setMonthBulk,
  weekdayIndex,
  type PaymentMethod,
} from '../../domain/revenue'
import {
  ask,
  commitEntries,
  commitQuietly,
  entries,
  markDayOff,
  settings,
  today,
  updateSettings,
} from '../../composition/store'

const props = defineProps<{ yearMonth: string }>()

const WEEKDAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN']
const METHODS: { key: PaymentMethod; label: string; short: string }[] = [
  { key: 'cash', label: 'Tiền mặt', short: 'Mặt' },
  { key: 'transfer', label: 'Chuyển khoản', short: 'Khoản' },
]

const unit = computed(() => settings.typingUnit)
const monthLabel = computed(() => `tháng ${Number(props.yearMonth.slice(5, 7))}`)

const rows = computed(() =>
  calendarOf(entries.value, props.yearMonth)
    .filter((day) => day.date <= today.value)
    .map((day) => {
      const weekday = weekdayIndex(day.date)
      return {
        date: day.date,
        day: day.day,
        weekday: WEEKDAYS[weekday]!,
        sunday: weekday === 6,
        off: settings.daysOff.includes(day.date),
        cash: dayCell(entries.value, day.date, 'cash'),
        transfer: dayCell(entries.value, day.date, 'transfer'),
      }
    }),
)

const bulk = computed(() => monthBulkOf(entries.value, props.yearMonth))
const bulkTotal = computed(() => bulk.value.cash + bulk.value.transfer)
const cashTotal = computed(() => rows.value.reduce((sum, row) => sum + row.cash.amount, 0))
const transferTotal = computed(() => rows.value.reduce((sum, row) => sum + row.transfer.amount, 0))
const total = computed(() => cashTotal.value + transferTotal.value + bulkTotal.value)
const progress = computed(() => monthProgress(entries.value, settings.daysOff, props.yearMonth, today.value))

// ----- Typing: the text of a cell while it has the cursor, and cells whose text could not be read -----
const drafts = reactive<Record<string, string>>({})
const invalid = reactive<Record<string, boolean>>({})
/** The cell typed in last; the touch button for adding a figure sits under it. */
const lastCell = ref('')
const key = (date: string, method: PaymentMethod) => `${date}|${method}`

/** The figures of a cell as they read in the box: in the chosen unit, with dots between thousands. */
const boxText = (parts: number[]) => groupDigits(formatParts(parts, unit.value))

function shown(date: string, method: PaymentMethod, parts: number[]): string {
  return drafts[key(date, method)] ?? boxText(parts)
}

/** The sum being typed on a day, worked out: "500 + 1.200" and "1.700.000 đ". Null for fewer than two figures. */
function typedSum(date: string): { figures: string; total: string } | null {
  const parts = parseSum(drafts[lastCell.value] ?? '', unit.value)
  if (!lastCell.value.startsWith(`${date}|`) || !parts || parts.length < 2) return null
  return {
    figures: parts.map((part) => boxText([part])).join(' + '),
    total: formatVnd(parts.reduce((a, b) => a + b, 0)),
  }
}

const isTypingSum = (date: string, method: PaymentMethod) =>
  lastCell.value === key(date, method) && typedSum(date) !== null

function onFocus(date: string, method: PaymentMethod, parts: number[], event: FocusEvent) {
  lastCell.value = key(date, method)
  drafts[key(date, method)] ??= boxText(parts)
  ;(event.target as HTMLInputElement).select()
}

/** Puts the dots in as the figure is typed ("1660" reads "1.660") and keeps the cursor where it was. */
function regroup(input: HTMLInputElement): string {
  const typed = input.value
  const grouped = groupDigits(typed)
  if (grouped !== typed) {
    const caret = caretAfterGrouping(typed, input.selectionStart ?? typed.length, grouped)
    input.value = grouped
    input.setSelectionRange(caret, caret)
  }
  return grouped
}

function onInput(date: string, method: PaymentMethod, event: Event) {
  drafts[key(date, method)] = regroup(event.target as HTMLInputElement)
  delete invalid[key(date, method)]
}

/** Leaving a cell writes it to the book. Text that is not a sum stays in the cell, marked, and is not saved. */
function onBlur(date: string, method: PaymentMethod, parts: number[]) {
  const k = key(date, method)
  const text = drafts[k]
  if (text === undefined) return
  if (text === boxText(parts)) {
    delete drafts[k]
    return
  }
  // Typing "n" (nghỉ) in an empty day marks the shop as closed that day.
  if (meansDayOff(text)) {
    const other = method === 'cash' ? 'transfer' : 'cash'
    if (parts.length === 0 && dayCell(entries.value, date, other).amount === 0 && markDayOff(date, true)) {
      delete drafts[k]
    } else {
      invalid[k] = true
    }
    return
  }
  const typed = parseSum(text, unit.value)
  if (typed === null) {
    invalid[k] = true
    return
  }
  if (commitQuietly(setDayParts(entries.value, date, method, typed))) delete drafts[k]
}

/** Enter and the down arrow go to the same column of the next day; the up arrow goes back. */
function onKey(event: KeyboardEvent, index: number, method: PaymentMethod) {
  const step = event.key === 'Enter' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
  if (step === 0) return
  event.preventDefault()
  // Days marked closed have no boxes, so keep going until a day that has one.
  for (let i = index + step; i >= 0 && i < rows.value.length; i += step) {
    const next = document.getElementById(`nb-${method}-${i}`)
    if (next) {
      next.focus()
      return
    }
  }
  ;(event.target as HTMLInputElement).blur()
}

/** Does what the "+" key does on a computer: the next figure typed is added to the ones in the cell. */
function addFigure(date: string, method: PaymentMethod, index: number) {
  const input = document.getElementById(`nb-${method}-${index}`) as HTMLInputElement
  input.focus()
  const text = input.value.trimEnd()
  input.value = text === '' || text.endsWith('+') ? text : `${text}+`
  input.setSelectionRange(input.value.length, input.value.length)
  drafts[key(date, method)] = input.value
  delete invalid[key(date, method)]
}

/** Leaves the box being typed in, which saves it: the phone may never bring this page back. */
function leaveBox() {
  const box = document.activeElement
  if (box instanceof HTMLInputElement && box.id.startsWith('nb-')) box.blur()
}

function onHidden() {
  if (document.visibilityState === 'hidden') leaveBox()
}

onMounted(() => document.addEventListener('visibilitychange', onHidden))
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', onHidden)
  leaveBox()
})

function setUnit(value: 1 | 1000) {
  for (const k of Object.keys(drafts)) delete drafts[k]
  for (const k of Object.keys(invalid)) delete invalid[k]
  updateSettings({ typingUnit: value })
}

// ----- Checking against the total the notebook itself gives for the month -----
const notebookTotal = computed(() => settings.notebookTotals[props.yearMonth] ?? 0)
const notebookDraft = ref<string | null>(null)
const notebookInvalid = ref(false)
const notebookText = computed(
  () => notebookDraft.value ?? (notebookTotal.value > 0 ? boxText([notebookTotal.value]) : ''),
)

function onNotebookInput(event: Event) {
  notebookDraft.value = regroup(event.target as HTMLInputElement)
  notebookInvalid.value = false
}
const difference = computed(() => total.value - notebookTotal.value)

function saveNotebookTotal() {
  const text = notebookDraft.value
  if (text === null) return
  const typed = parseSum(text, unit.value)
  if (typed === null) {
    notebookInvalid.value = true
    return
  }
  const totals = { ...settings.notebookTotals }
  const sum = typed.reduce((a, b) => a + b, 0)
  if (sum > 0) totals[props.yearMonth] = sum
  else delete totals[props.yearMonth]
  if (updateSettings({ notebookTotals: totals })) notebookDraft.value = null
}

async function dropBulk() {
  const yes = await ask({
    title: 'Bỏ số tổng cả tháng?',
    text: `Tháng này đang có một số tổng ${formatVnd(bulkTotal.value)} ghi bù trước đây. Nếu nay chép từng ngày thì nên bỏ số đó để khỏi tính hai lần.`,
    yes: 'Bỏ số tổng',
    danger: true,
  })
  if (yes) commitEntries(setMonthBulk(entries.value, props.yearMonth, { cash: 0, transfer: 0 }), 'Đã bỏ số tổng cả tháng.', true)
}
</script>

<template>
  <section class="card">
    <h3 class="card-title">
      <PhNotebook weight="duotone" />
      Chép sổ tay {{ monthLabel }}
    </h3>
    <ul class="muted small for-touch touch-guide">
      <li>Chạm vào ô của từng ngày rồi gõ số. Chạm sang ô khác là số được lưu.</li>
      <li>Một ngày có nhiều số: gõ số đầu, bấm <strong>Thêm số nữa</strong>, gõ số sau.</li>
      <li>Ngày không bán: bấm <strong>Nghỉ</strong>.</li>
    </ul>
    <p class="muted small for-keys">
      Gõ số của từng ngày rồi bấm Enter để xuống ngày kế tiếp; số được lưu ngay. Một ngày có nhiều dòng trong sổ
      thì gõ nối bằng dấu cộng, ví dụ <strong>500+300+1200</strong>. Ngày nghỉ bán thì bấm nút
      <strong>Nghỉ</strong> của ngày đó, hoặc gõ chữ <strong>n</strong> vào ô rồi Enter.
    </p>
    <div class="field">
      <span>Cách gõ số</span>
      <div class="seg">
        <button type="button" class="seg-btn" :aria-pressed="unit === 1000" @click="setUnit(1000)">
          Gõ theo nghìn đồng
        </button>
        <button type="button" class="seg-btn" :aria-pressed="unit === 1" @click="setUnit(1)">Gõ đủ số đồng</button>
      </div>
      <span class="hint">
        {{
          unit === 1000
            ? 'Gõ 1250 nghĩa là 1.250.000 đồng. Số lẻ dưới một nghìn thì dùng dấu phẩy: 12,5 là 12.500 đồng.'
            : 'Gõ đủ cả các số 0: 1250000 là 1.250.000 đồng.'
        }}
      </span>
    </div>

    <div v-if="bulkTotal > 0" class="notice">
      <PhWarning weight="duotone" />
      <div>
        <strong>Tháng này đang có số tổng ghi bù {{ formatVnd(bulkTotal) }}.</strong>
        <p class="small">Số đó đang được cộng chung với các ngày bên dưới.</p>
        <button type="button" class="btn btn-sm" @click="dropBulk">Bỏ số tổng đó</button>
      </div>
    </div>

    <div class="grid" role="table" :aria-label="`Bảng chép sổ ${monthLabel}`">
      <div class="head" role="row">
        <span role="columnheader">Ngày</span>
        <span role="columnheader" class="col"><PhMoney weight="duotone" /> Tiền mặt</span>
        <span role="columnheader" class="col"><PhBank weight="duotone" /> Chuyển khoản</span>
        <span role="columnheader" class="sum">Cộng ngày</span>
      </div>
      <div v-for="(row, index) in rows" :key="row.date" :class="['line', { sunday: row.sunday }]" role="row">
        <div class="date" role="cell">
          <strong>{{ row.day }}</strong>
          <span>{{ row.weekday }}</span>
          <button
            type="button"
            class="off-btn"
            :aria-pressed="row.off"
            :disabled="row.cash.amount + row.transfer.amount > 0"
            :aria-label="row.off ? `Bỏ đánh dấu nghỉ ngày ${row.day}` : `Đánh dấu ngày ${row.day} nghỉ bán`"
            tabindex="-1"
            @click="markDayOff(row.date, !row.off)"
          >
            {{ row.off ? 'Bỏ nghỉ' : 'Nghỉ' }}
          </button>
        </div>
        <div v-if="row.off" class="closed" role="cell">
          <PhMoonStars weight="duotone" />
          Nghỉ bán
        </div>
        <div v-for="method in row.off ? [] : METHODS" :key="method.key" class="cell" role="cell">
          <input
            :id="`nb-${method.key}-${index}`"
            :value="shown(row.date, method.key, row[method.key].parts)"
            :class="['input', method.key, { bad: invalid[key(row.date, method.key)] }]"
            type="text"
            inputmode="decimal"
            autocomplete="off"
            enterkeyhint="next"
            :placeholder="method.short"
            :aria-label="`${method.label} ngày ${row.day}`"
            :aria-invalid="invalid[key(row.date, method.key)] ? 'true' : undefined"
            @focus="onFocus(row.date, method.key, row[method.key].parts, $event)"
            @input="onInput(row.date, method.key, $event)"
            @blur="onBlur(row.date, method.key, row[method.key].parts)"
            @keydown="onKey($event, index, method.key)"
          />
          <!-- mousedown is held back so the box keeps the cursor and the keyboard stays up. -->
          <button
            v-if="lastCell === key(row.date, method.key)"
            v-show="shown(row.date, method.key, row[method.key].parts).trim() !== ''"
            type="button"
            class="add-btn for-touch"
            tabindex="-1"
            :aria-label="`Thêm một số nữa vào ${method.label.toLowerCase()} ngày ${row.day}`"
            @mousedown.prevent
            @click="addFigure(row.date, method.key, index)"
          >
            <PhPlus weight="bold" />
            Thêm số nữa
          </button>
          <span v-if="invalid[key(row.date, method.key)]" class="under bad-text">Chỉ gõ số và dấu cộng</span>
          <span v-else-if="row[method.key].parts.length > 1 && !isTypingSum(row.date, method.key)" class="under">
            {{ row[method.key].parts.map(formatNumber).join(' + ') }}
          </span>
          <span v-else-if="row[method.key].amount > 0 && !isTypingSum(row.date, method.key)" class="under">{{ formatVnd(row[method.key].amount) }}</span>
        </div>
        <div class="sum money" role="cell">
          <template v-if="row.cash.amount + row.transfer.amount > 0">
            {{ formatVnd(row.cash.amount + row.transfer.amount) }}
          </template>
        </div>
        <!-- Across both columns: one is too narrow for a whole sum in large type. -->
        <div v-if="typedSum(row.date)" class="under typed" role="cell">
          {{ typedSum(row.date)?.figures }} <span class="typed-total">= {{ typedSum(row.date)?.total }}</span>
        </div>
      </div>
    </div>
  </section>

  <div class="totals" aria-live="polite">
    <span>
      <strong>Cộng cả {{ monthLabel }}</strong>
      <span class="small">
        · ghi {{ progress.written }} ngày, nghỉ {{ progress.off }} ngày<template v-if="progress.missing.length > 0"
          >, còn thiếu {{ progress.missing.length }} ngày</template
        >
      </span>
    </span>
    <strong class="money">{{ formatVnd(total) }}</strong>
  </div>

  <section class="card">
    <h3 class="card-title">
      <PhEquals weight="duotone" />
      So với sổ tay
    </h3>
    <div class="stats">
      <div class="stat cash">
        <span>Tiền mặt</span>
        <strong>{{ formatVnd(cashTotal + bulk.cash) }}</strong>
      </div>
      <div class="stat transfer">
        <span>Chuyển khoản</span>
        <strong>{{ formatVnd(transferTotal + bulk.transfer) }}</strong>
      </div>
    </div>

    <label class="field" for="nb-total">
      Tổng {{ monthLabel }} ghi trong sổ tay
      <span class="hint">Không bắt buộc. Gõ con số mẹ đã cộng trong sổ để xem có khớp với bảng trên không.</span>
      <input
        id="nb-total"
        :value="notebookText"
        :class="['input', { bad: notebookInvalid }]"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        @input="onNotebookInput"
        @blur="saveNotebookTotal"
        @keydown.enter="($event.target as HTMLInputElement).blur()"
      />
    </label>
    <div v-if="notebookTotal > 0 && difference === 0" class="notice ok">
      <PhCheckCircle weight="duotone" />
      <div><strong>Khớp với sổ tay.</strong> Cả hai đều là {{ formatVnd(total) }}.</div>
    </div>
    <div v-else-if="notebookTotal > 0" class="notice">
      <PhEquals weight="duotone" />
      <div>
        <strong>Lệch {{ formatVnd(Math.abs(difference)) }} so với sổ tay.</strong>
        <p class="small">
          Sổ tay ghi {{ formatVnd(notebookTotal) }}, bảng trên cộng được {{ formatVnd(total) }}, tức
          {{ difference > 0 ? 'nhiều hơn' : 'ít hơn' }} sổ tay. Dò lại từng ngày ở cột Cộng ngày; nếu các ngày đều
          đúng thì con số cộng tay trong sổ bị sai.
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.grid {
  display: grid;
  gap: 0;
}
.head,
.line {
  display: grid;
  grid-template-columns: 4.2rem minmax(0, 1fr) minmax(0, 1fr) minmax(0, 9rem);
  gap: 0.5rem;
  align-items: start;
  padding: 0.45rem 0.3rem;
}
.head {
  align-items: center;
  background: var(--surface);
  border-bottom: 2px solid var(--line);
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--muted);
}
.head .col {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}
.head svg {
  width: 1.2rem;
  height: 1.2rem;
}
.line {
  border-bottom: 1px solid var(--line);
}
.line.sunday {
  background: var(--surface-2);
  border-bottom: 2px solid var(--line);
}
.date {
  display: grid;
  line-height: 1.2;
  padding-top: 0.4rem;
}
.date strong {
  font-size: 1.15rem;
}
.date span {
  font-size: 0.78rem;
  color: var(--muted);
}
.off-btn {
  width: 100%;
  min-height: 44px;
  margin-top: 0.25rem;
  padding: 0.15rem 0.2rem;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  font-size: 0.85rem;
  font-weight: 600;
  line-height: 1.15;
  color: var(--muted);
}
.off-btn[aria-pressed='true'] {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: #7a3b0c;
}
.off-btn:disabled {
  visibility: hidden;
}
/* A finger has no Enter, "+" or "n" key, and a keyboard needs no buttons for them. */
.for-touch {
  display: none;
}
@media (pointer: coarse) {
  .for-touch {
    display: revert;
  }
  .add-btn.for-touch {
    display: flex;
  }
  .for-keys {
    display: none;
  }
}
.touch-guide {
  margin: 0;
  padding-left: 1.3rem;
}
.touch-guide li + li {
  margin-top: 0.35rem;
}
.add-btn {
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  min-height: 44px;
  padding: 0.2rem;
  border: 2px solid var(--accent-soft);
  border-radius: 12px;
  background: var(--accent-soft);
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1.15;
  color: #7a3b0c;
}
.add-btn svg {
  flex: none;
  width: 1.1rem;
  height: 1.1rem;
}
.closed {
  grid-column: 2 / 4;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.7rem;
  padding: 0 0.8rem;
  border: 2px dashed var(--line);
  border-radius: 14px;
  color: var(--muted);
  font-weight: 600;
}
.closed svg {
  width: 1.3rem;
  height: 1.3rem;
}
.cell {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.15rem;
}
.cell .input {
  min-height: 2.7rem;
  padding: 0.35rem 0.6rem;
  text-align: right;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
}
.cell .input::placeholder {
  font-weight: 400;
  font-size: 0.8rem;
  color: var(--muted);
}
.cell .input.transfer:focus {
  border-color: var(--transfer);
  box-shadow: 0 0 0 4px var(--transfer-soft);
}
.input.bad {
  border-color: var(--danger);
  background: var(--danger-soft);
}
.under {
  font-size: 0.75rem;
  text-align: right;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.typed {
  grid-column: 2 / 4;
  font-size: 0.85rem;
}
.typed-total {
  display: inline-block;
  white-space: nowrap;
}
.bad-text {
  color: var(--danger);
  font-weight: 600;
}
.sum {
  padding-top: 0.55rem;
  text-align: right;
}
.head .sum {
  padding-top: 0;
}
.totals {
  position: sticky;
  bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom) + 0.4rem);
  z-index: 3;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.2rem 1rem;
  padding: 0.7rem 1rem;
  border-radius: var(--radius);
  background: var(--primary-dark);
  color: #fff;
  box-shadow: var(--shadow);
}
.totals .money {
  font-size: 1.3rem;
}
@media (min-width: 900px) and (min-height: 501px) {
  .head {
    position: sticky;
    top: 0;
    z-index: 2;
  }
  .totals {
    bottom: 0.8rem;
  }
}
@media (max-width: 620px) {
  .head,
  .line {
    grid-template-columns: 3.6rem minmax(0, 1fr) minmax(0, 1fr);
  }
  .cell .input {
    padding-inline: 0.4rem;
  }
  .add-btn svg {
    width: 0.9rem;
    height: 0.9rem;
  }
  .typed {
    grid-column: 1 / -1;
  }
  .sum {
    order: 1;
    grid-column: 2 / -1;
    padding-top: 0;
    font-size: 0.9rem;
  }
  .head .sum {
    display: none;
  }
  .sum:empty {
    display: none;
  }
}
</style>
