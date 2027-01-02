<script setup lang="ts">
import { PhCalendarCheck } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { weekdayIndex, type MonthProgress } from '../../../domain/revenue'
import { BaseCard } from '../../shared/components'
import { PARTS } from '../shared/openPart'
import { CALENDAR } from './month.texts'
import type { MonthDay } from './useMonthView'

const props = defineProps<{ days: MonthDay[]; today: string; progress: MonthProgress }>()
const emit = defineEmits<{ open: [date: string] }>()

/** Empty squares before the 1st, so each day stands under its weekday. */
const blanks = computed(() => (props.days[0] ? weekdayIndex(props.days[0].date) : 0))

const LEGEND = ['written', 'off', 'missing', 'today'] as const
</script>

<template>
  <BaseCard :id="PARTS.calendar" class="part" :title="CALENDAR.title">
    <template #icon><PhCalendarCheck weight="duotone" /></template>
    <div class="calendar" role="grid">
      <span v-for="name in CALENDAR.weekdays" :key="name" class="weekday">{{ name }}</span>
      <span v-for="n in blanks" :key="`blank-${n}`" />
      <button
        v-for="day in days"
        :key="day.date"
        type="button"
        :class="['day', day.state, { today: day.date === today }]"
        :disabled="day.date > today"
        :aria-label="CALENDAR.day(day.date, day.state, day.total)"
        @click="emit('open', day.date)"
      >
        {{ day.day }}
      </button>
    </div>
    <div class="legend small muted">
      <span v-for="kind in LEGEND" :key="kind"><i :class="['swatch', kind]" /> {{ CALENDAR[kind] }}</span>
    </div>
    <p class="small muted">{{ CALENDAR.counted(progress) }}</p>
  </BaseCard>
</template>

<style scoped>
.calendar {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.35rem;
}
.weekday {
  text-align: center;
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--muted);
}
.day {
  /* A set width: left to itself, the square grows as wide as its min-height and covers the next day. */
  width: 100%;
  aspect-ratio: 1;
  min-height: 2.6rem;
  padding: 0;
  border-radius: var(--radius-sm);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.day,
.swatch {
  border: var(--border-thick) solid var(--line);
  background: var(--surface);
}
.written {
  border-color: var(--primary);
  background: var(--primary);
  color: var(--on-solid);
}
.off {
  border-color: var(--accent);
  background: repeating-linear-gradient(135deg, var(--accent-soft) 0 6px, #fff 6px 12px);
  color: var(--accent-ink);
}
.today {
  outline: 3px solid var(--accent);
  outline-offset: 1px;
}
.day:disabled {
  border-style: dashed;
  color: var(--disabled-ink);
  cursor: default;
}
.written:disabled {
  color: var(--on-solid);
}
.legend,
.legend span {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.3rem 0.9rem;
}
.legend span {
  gap: 0.4rem;
}
.swatch {
  width: 1.1rem;
  height: 1.1rem;
  border-radius: 6px;
}
.swatch.today {
  outline-offset: 0;
}
/* On a phone the calendar takes most of the card's side padding, so each day is a fingertip wide. */
@media (max-width: 480px) {
  .calendar {
    gap: 2px;
    margin-inline: calc(2px - var(--card-pad));
  }
  .day.today {
    outline-offset: -2px;
  }
}
</style>
