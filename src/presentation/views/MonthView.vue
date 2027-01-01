<script setup lang="ts">
import {
  PhBank,
  PhCalendarDots,
  PhCalendarCheck,
  PhCaretLeft,
  PhCaretRight,
  PhListChecks,
  PhMoney,
  PhMoonStars,
  PhNotebook,
  PhStack,
} from '@phosphor-icons/vue'
import { computed, ref, watch } from 'vue'
import BaseSheet from '../components/BaseSheet.vue'
import EntryForm from '../components/EntryForm.vue'
import EntryList from '../components/EntryList.vue'
import MonthBulkForm from '../components/MonthBulkForm.vue'
import NotebookGrid from '../components/NotebookGrid.vue'
import {
  addMonths,
  calendarOf,
  formatVnd,
  longDate,
  monthBulkOf,
  monthProgress,
  weekdayIndex,
  type Entry,
} from '../../domain/revenue'
import { shortVnd } from '../../domain/shared/words'
import { entries, markDayOff, monthMode, settings, today, viewMonth } from '../../composition/store'

const title = computed(() => {
  const [year, month] = viewMonth.value.split('-')
  return `Tháng ${Number(month)} năm ${year}`
})
const isCurrentMonth = computed(() => viewMonth.value >= today.value.slice(0, 7))

const days = computed(() => calendarOf(entries.value, viewMonth.value))
const blanks = computed(() => weekdayIndex(`${viewMonth.value}-01`))
const bulk = computed(() => monthBulkOf(entries.value, viewMonth.value))
const bulkTotal = computed(() => bulk.value.cash + bulk.value.transfer)

const totals = computed(() => {
  const sum = { cash: 0, transfer: 0 }
  for (const entry of entries.value) {
    if (entry.date.startsWith(`${viewMonth.value}-`)) sum[entry.method] += entry.amount
  }
  return { ...sum, total: sum.cash + sum.transfer }
})

const written = computed(() => days.value.filter((d) => d.count > 0))
const progress = computed(() => monthProgress(entries.value, settings.daysOff, viewMonth.value, today.value))
const isOff = (date: string) => settings.daysOff.includes(date)

// ----- One day, opened from the calendar -----
const openDate = ref<string | null>(null)
const editing = ref<Entry | null>(null)
const dayForm = ref<InstanceType<typeof EntryForm> | null>(null)
const openEntries = computed(() =>
  entries.value.filter((e) => e.date === openDate.value && e.scope !== 'month'),
)

function openDay(date: string) {
  if (date > today.value) return
  editing.value = null
  openDate.value = date
}

async function closeDay() {
  if ((await dayForm.value?.mayClose()) !== false) openDate.value = null
}

const bulkOpen = ref(false)
const bulkForm = ref<InstanceType<typeof MonthBulkForm> | null>(null)
async function closeBulk() {
  if ((await bulkForm.value?.mayClose()) !== false) bulkOpen.value = false
}
// A new month can begin while the sheet is open; its figure must not land in that month.
watch(viewMonth, () => (bulkOpen.value = false))
</script>

<template>
  <div class="page">
    <div class="switcher">
      <button type="button" class="icon-btn" aria-label="Tháng trước" @click="viewMonth = addMonths(viewMonth, -1)">
        <PhCaretLeft weight="bold" />
      </button>
      <strong>{{ title }}</strong>
      <button
        type="button"
        class="icon-btn"
        aria-label="Tháng sau"
        :disabled="isCurrentMonth"
        @click="viewMonth = addMonths(viewMonth, 1)"
      >
        <PhCaretRight weight="bold" />
      </button>
    </div>

    <div class="seg">
      <button type="button" class="seg-btn" :aria-pressed="monthMode === 'calendar'" @click="monthMode = 'calendar'">
        <PhCalendarDots weight="duotone" />
        Xem lịch
      </button>
      <button type="button" class="seg-btn" :aria-pressed="monthMode === 'notebook'" @click="monthMode = 'notebook'">
        <PhNotebook weight="duotone" />
        Chép từ sổ tay
      </button>
    </div>

    <NotebookGrid v-if="monthMode === 'notebook'" :year-month="viewMonth" />

    <div v-else class="cols">
      <div class="stack">
        <section class="card">
          <p class="muted">Tổng tiền bán được trong tháng</p>
          <p class="big-money">{{ formatVnd(totals.total) }}</p>
          <div class="stats">
            <div class="stat cash">
              <span class="row"><PhMoney weight="duotone" size="20" /> Tiền mặt</span>
              <strong>{{ formatVnd(totals.cash) }}</strong>
            </div>
            <div class="stat transfer">
              <span class="row"><PhBank weight="duotone" size="20" /> Chuyển khoản</span>
              <strong>{{ formatVnd(totals.transfer) }}</strong>
            </div>
          </div>
        </section>

        <section class="card">
          <h3 class="card-title">
            <PhCalendarCheck weight="duotone" />
            Bấm vào một ngày để ghi hoặc sửa
          </h3>
          <div class="calendar" role="grid">
            <span v-for="name in ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']" :key="name" class="weekday">
              {{ name }}
            </span>
            <span v-for="n in blanks" :key="`blank-${n}`" />
            <button
              v-for="day in days"
              :key="day.date"
              type="button"
              :class="['day', { has: day.count > 0, today: day.date === today, off: day.count === 0 && isOff(day.date) }]"
              :disabled="day.date > today"
              :aria-label="`${longDate(day.date)}: ${day.count > 0 ? formatVnd(day.total) : isOff(day.date) ? 'nghỉ bán' : 'chưa ghi'}`"
              @click="openDay(day.date)"
            >
              {{ day.day }}
            </button>
          </div>
          <div class="row wrap small muted">
            <span class="row"><i class="swatch has" /> Đã ghi</span>
            <span class="row"><i class="swatch off" /> Nghỉ bán</span>
            <span class="row"><i class="swatch" /> Chưa ghi</span>
            <span class="row"><i class="swatch today" /> Hôm nay</span>
          </div>
          <p class="small muted">
            Trong {{ progress.passed }} ngày đã qua: ghi {{ progress.written }} ngày, nghỉ {{ progress.off }} ngày,
            còn thiếu {{ progress.missing.length }} ngày.
          </p>
        </section>
      </div>

      <div class="stack">
        <section class="card">
          <h3 class="card-title">
            <PhStack weight="duotone" />
            Ghi một số tổng cho cả tháng
          </h3>
          <p class="muted small">
            Dành cho tháng đã qua mà không ghi từng ngày. Số này được cộng thêm vào các ngày đã ghi ở trên.
          </p>
          <div v-if="bulkTotal > 0" class="row between">
            <span>Số tổng đã ghi</span>
            <span class="money">{{ formatVnd(bulkTotal) }}</span>
          </div>
          <button type="button" class="btn btn-soft" @click="bulkOpen = true">
            {{ bulkTotal > 0 ? 'Sửa số tổng cả tháng' : 'Ghi số tổng cả tháng' }}
          </button>
        </section>

        <section class="card">
          <h3 class="card-title">
            <PhListChecks weight="duotone" />
            Các ngày đã ghi
          </h3>
          <p v-if="written.length === 0" class="muted">Tháng này chưa ghi ngày nào.</p>
          <ul v-else class="list">
            <li v-for="day in [...written].reverse()" :key="day.date">
              <button type="button" class="day-row" @click="openDay(day.date)">
                <span class="grow">{{ longDate(day.date) }}</span>
                <span class="money" :title="formatVnd(day.total)">{{ shortVnd(day.total) }}</span>
                <PhCaretRight weight="bold" size="20" />
              </button>
            </li>
          </ul>
        </section>
      </div>
    </div>

    <BaseSheet :open="openDate !== null" :title="openDate ? longDate(openDate) : ''" @close="closeDay">
      <template v-if="openDate">
        <section v-if="openEntries.length > 0" class="card">
          <EntryList :items="openEntries" @edit="editing = $event" />
        </section>
        <section v-else class="card">
          <div v-if="isOff(openDate)" class="row">
            <PhMoonStars weight="duotone" size="28" />
            <strong class="grow">Ngày này đã đánh dấu nghỉ bán.</strong>
          </div>
          <button
            type="button"
            :class="['btn', isOff(openDate) ? '' : 'btn-accent']"
            @click="markDayOff(openDate, !isOff(openDate))"
          >
            <PhMoonStars weight="duotone" />
            {{ isOff(openDate) ? 'Bỏ đánh dấu nghỉ' : 'Hôm đó nghỉ, không bán' }}
          </button>
        </section>
        <section class="card">
          <h3 class="card-title">{{ editing ? 'Sửa khoản đã ghi' : 'Ghi thêm cho ngày này' }}</h3>
          <EntryForm
            ref="dayForm"
            :date="openDate"
            :editing="editing"
            id-prefix="day"
            @saved="editing = null"
            @cancel="editing = null"
          />
        </section>
        <button type="button" class="btn btn-lg btn-block" @click="closeDay">Đóng</button>
      </template>
    </BaseSheet>

    <BaseSheet :open="bulkOpen" :title="`Số tổng ${title.toLowerCase()}`" @close="closeBulk">
      <MonthBulkForm ref="bulkForm" :year-month="viewMonth" @saved="bulkOpen = false" />
    </BaseSheet>
  </div>
</template>

<style scoped>
.calendar {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.35rem;
}
.weekday {
  text-align: center;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--muted);
}
.day {
  aspect-ratio: 1;
  min-height: 2.6rem;
  border: 2px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.day.has {
  border-color: var(--primary);
  background: var(--primary);
  color: #fff;
}
.day.off,
.swatch.off {
  border-color: var(--accent);
  background: repeating-linear-gradient(135deg, var(--accent-soft) 0 6px, #fff 6px 12px);
  color: #7a3b0c;
}
.day.today {
  outline: 3px solid var(--accent);
  outline-offset: 1px;
}
.day:disabled {
  border-style: dashed;
  color: #b3b8b0;
  cursor: default;
}
.swatch {
  width: 1.1rem;
  height: 1.1rem;
  border: 2px solid var(--line);
  border-radius: 6px;
  background: var(--surface);
}
.swatch.has {
  border-color: var(--primary);
  background: var(--primary);
}
.swatch.today {
  outline: 3px solid var(--accent);
}
.day-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  min-height: 2.6rem;
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
}
</style>
