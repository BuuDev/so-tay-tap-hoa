<script setup lang="ts">
import { PhCaretLeft, PhCaretRight, PhChartBar, PhSquaresFour, PhTable } from '@phosphor-icons/vue'
import { computed, ref, watch } from 'vue'
import BaseSheet from '../components/BaseSheet.vue'
import MonthBulkForm from '../components/MonthBulkForm.vue'
import ThresholdCard from '../components/ThresholdCard.vue'
import { formatVnd, summarizeYear } from '../../domain/revenue'
import { shortVnd } from '../../domain/shared/words'
import { entries, monthMode, settings, today, view, viewMonth, viewYear } from '../../composition/store'

const currentYear = computed(() => Number(today.value.slice(0, 4)))
const currentMonth = computed(() => Number(today.value.slice(5, 7)))
const summary = computed(() => summarizeYear(entries.value, viewYear.value))
const max = computed(() => Math.max(1, ...summary.value.months.map((m) => m.total)))
const best = computed(() => summary.value.months.reduce((a, b) => (b.total > a.total ? b : a)))

/** A month that has already started; later ones cannot have revenue yet. */
const started = (month: number) => viewYear.value < currentYear.value || month <= currentMonth.value

const picked = ref<number | null>(null)
watch(viewYear, () => (picked.value = null))
const shown = computed(() => summary.value.months[(picked.value ?? best.value.month) - 1]!)

const yearMonth = (month: number) => `${viewYear.value}-${String(month).padStart(2, '0')}`

function openMonth(month: number, mode: 'calendar' | 'notebook' = 'calendar') {
  viewMonth.value = yearMonth(month)
  monthMode.value = mode
  view.value = 'month'
}

/** How the month compares with the total written in the paper notebook, when one was typed in. */
function notebookGap(month: number, total: number): number | null {
  const written = settings.notebookTotals[yearMonth(month)]
  return written ? total - written : null
}

const bulkMonth = ref<number | null>(null)
const bulkForm = ref<InstanceType<typeof MonthBulkForm> | null>(null)
async function closeBulk() {
  if ((await bulkForm.value?.mayClose()) !== false) bulkMonth.value = null
}
// A new year can begin while the sheet is open; its figure must not land in that year.
watch(viewYear, () => (bulkMonth.value = null))
</script>

<template>
  <div class="page">
    <div class="switcher">
      <button type="button" class="icon-btn" aria-label="Năm trước" @click="viewYear -= 1">
        <PhCaretLeft weight="bold" />
      </button>
      <strong>Năm {{ viewYear }}</strong>
      <button
        type="button"
        class="icon-btn"
        aria-label="Năm sau"
        :disabled="viewYear >= currentYear"
        @click="viewYear += 1"
      >
        <PhCaretRight weight="bold" />
      </button>
    </div>

    <div class="cols">
      <div class="stack">
        <section class="card">
          <p class="muted">Tổng tiền bán được cả năm</p>
          <p class="big-money">{{ formatVnd(summary.total) }}</p>
          <div class="stats">
            <div class="stat cash">
              <span>Tiền mặt</span>
              <strong>{{ formatVnd(summary.cash) }}</strong>
            </div>
            <div class="stat transfer">
              <span>Chuyển khoản</span>
              <strong>{{ formatVnd(summary.transfer) }}</strong>
            </div>
          </div>
        </section>

        <ThresholdCard :total="summary.total" :year="viewYear" />

        <section class="card">
          <h3 class="card-title">
            <PhSquaresFour weight="duotone" />
            Theo từng quý
          </h3>
          <div class="stats">
            <div v-for="(total, index) in summary.quarters" :key="index" class="stat">
              <span>Quý {{ index + 1 }} (tháng {{ index * 3 + 1 }} đến {{ index * 3 + 3 }})</span>
              <strong>{{ formatVnd(total) }}</strong>
            </div>
          </div>
        </section>
      </div>

      <div class="stack">
        <section class="card">
          <h3 class="card-title">
            <PhChartBar weight="duotone" />
            Tiền bán được từng tháng
          </h3>
          <p v-if="summary.total === 0" class="muted">Năm {{ viewYear }} chưa có số nào.</p>
          <template v-else>
            <p class="chart-read" aria-live="polite">
              <span class="muted">
                {{ picked === null ? 'Tháng cao nhất' : 'Đang xem' }}: tháng {{ shown.month }}
              </span>
              <strong class="money">{{ formatVnd(shown.total) }}</strong>
            </p>
            <div class="chart" role="group" aria-label="Biểu đồ cột, bấm vào một tháng để xem số">
              <button
                v-for="month in summary.months"
                :key="month.month"
                type="button"
                :class="['bar', { on: shown.month === month.month }]"
                :aria-label="`Tháng ${month.month}: ${formatVnd(month.total)}`"
                :aria-pressed="picked === month.month"
                @click="picked = month.month"
              >
                <span class="track">
                  <span
                    v-if="month.total > 0"
                    class="fill"
                    :style="{ height: `${Math.max(3, (month.total / max) * 100)}%` }"
                  />
                </span>
                <span class="tick">{{ month.month }}</span>
              </button>
            </div>
            <p class="small muted">Số dưới mỗi cột là tháng. Bấm vào cột để xem số tiền.</p>
          </template>
        </section>

        <section class="card">
          <h3 class="card-title">
            <PhTable weight="duotone" />
            Bảng 12 tháng
          </h3>
          <ul class="list">
            <li v-for="month in summary.months" :key="month.month">
              <div class="grow">
                <div>
                  <strong>Tháng {{ month.month }}</strong>
                </div>
                <div v-if="month.total > 0" class="small muted">
                  Tiền mặt {{ shortVnd(month.cash) }}, chuyển khoản {{ shortVnd(month.transfer) }}
                </div>
                <div v-if="notebookGap(month.month, month.total) === 0" class="small">
                  <span class="badge ok">Khớp sổ tay</span>
                </div>
                <div v-else-if="notebookGap(month.month, month.total) !== null" class="small">
                  <span class="badge warn">
                    Lệch sổ tay {{ formatVnd(Math.abs(notebookGap(month.month, month.total)!)) }}
                  </span>
                </div>
                <div v-else-if="started(month.month)" class="small">
                  <span class="badge warn">Chưa ghi</span>
                </div>
                <div v-else class="small muted">Chưa tới</div>
              </div>
              <span v-if="month.total > 0" class="money">{{ formatVnd(month.total) }}</span>
              <button
                v-if="started(month.month) && month.total === 0"
                type="button"
                class="btn btn-sm btn-soft"
                @click="openMonth(month.month, 'notebook')"
              >
                Chép sổ
              </button>
              <button
                v-if="started(month.month) && month.total === 0"
                type="button"
                class="btn btn-sm"
                @click="bulkMonth = month.month"
              >
                Ghi tổng
              </button>
              <button
                v-if="started(month.month)"
                type="button"
                class="btn btn-sm"
                :aria-label="`Mở tháng ${month.month}`"
                @click="openMonth(month.month, monthMode)"
              >
                Mở
                <PhCaretRight weight="bold" />
              </button>
            </li>
          </ul>
        </section>
      </div>
    </div>

    <BaseSheet
      :open="bulkMonth !== null"
      :title="`Ghi bù tháng ${bulkMonth} năm ${viewYear}`"
      @close="closeBulk"
    >
      <MonthBulkForm
        v-if="bulkMonth !== null"
        ref="bulkForm"
        :year-month="yearMonth(bulkMonth)"
        @saved="bulkMonth = null"
      />
    </BaseSheet>
  </div>
</template>

<style scoped>
.chart-read {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.3rem 0.8rem;
}
.chart {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 2px;
  height: 11rem;
  border-bottom: 2px solid var(--line);
}
.bar {
  display: grid;
  grid-template-rows: 1fr auto;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: 6px 6px 0 0;
  background: none;
}
.bar:hover,
.bar.on {
  background: var(--surface-2);
}
.track {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  min-height: 0;
}
.fill {
  width: 62%;
  max-width: 1.6rem;
  border-radius: 4px 4px 0 0;
  background: #6fb38d;
}
.bar.on .fill {
  background: var(--primary);
}
.tick {
  padding: 0.15rem 0;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--muted);
}
.bar.on .tick {
  color: var(--ink);
}
</style>
