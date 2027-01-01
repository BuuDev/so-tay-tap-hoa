<script setup lang="ts">
import { PhCaretRight, PhListChecks } from '@phosphor-icons/vue'
import { dayOfMonth, formatVnd, type CalendarDay } from '../../../domain/revenue'
import { BaseCard } from '../../shared/components'
import { WRITTEN_DAYS } from './month.texts'

defineProps<{ days: CalendarDay[] }>()
const emit = defineEmits<{ open: [date: string] }>()

/** "Chủ nhật, ngày 27" as the two pieces it may break into. */
const pieces = (date: string) => dayOfMonth(date).replace(', ', ',|').split('|')
</script>

<template>
  <BaseCard :title="WRITTEN_DAYS.title">
    <template #icon><PhListChecks weight="duotone" /></template>
    <p v-if="days.length === 0" class="muted">{{ WRITTEN_DAYS.none }}</p>
    <ul v-else class="list">
      <li v-for="day in days" :key="day.date">
        <button type="button" class="day-row" @click="emit('open', day.date)">
          <span class="grow">
            <template v-for="piece in pieces(day.date)" :key="piece">
              <span class="whole">{{ piece }}</span>{{ ' ' }}
            </template>
          </span>
          <span class="money">{{ formatVnd(day.total) }}</span>
          <PhCaretRight weight="bold" size="20" />
        </button>
      </li>
    </ul>
  </BaseCard>
</template>

<style scoped>
.list > li {
  padding-block: 0.2rem;
}
/* Never narrower than its longest piece, or the figure would be drawn over it. */
.day-row .grow {
  min-width: min-content;
}
.day-row .money {
  font-size: min(1em, 5.4vw);
}
/* Each piece stays whole, one under the other when there is no room. */
.whole {
  display: inline-block;
  white-space: nowrap;
}
.day-row {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  width: 100%;
  min-height: max(var(--tap), 2.6rem);
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
}
</style>
