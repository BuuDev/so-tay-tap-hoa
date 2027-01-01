<script setup lang="ts">
import { PhCheckCircle, PhClockCountdown, PhSealCheck, PhWarning } from '@phosphor-icons/vue'
import { formatVnd } from '../../../domain/revenue'
import clipboardImage from '../../assets/clipboard_3d.png'
import { BaseCard, NoticeBar } from '../../shared/components'
import { TAX_TEXTS, type StageNotice } from './tax.texts'

defineProps<{ year: number; total: number; notices: StageNotice[] }>()

const MARKS = { sealed: PhSealCheck, fine: PhCheckCircle, over: PhWarning, clock: PhClockCountdown }
</script>

<template>
  <BaseCard>
    <div class="verdict">
      <img :src="clipboardImage" alt="" />
      <div class="figure">
        <p class="muted">{{ TAX_TEXTS.revenue(year) }}</p>
        <p class="big-money">{{ formatVnd(total) }}</p>
      </div>
    </div>
  </BaseCard>

  <NoticeBar v-for="notice in notices" :key="notice.title" :tone="notice.tone" :title="notice.title">
    <template #icon><component :is="MARKS[notice.mark]" weight="duotone" aria-hidden="true" /></template>
    {{ notice.text }}
  </NoticeBar>
</template>

<style scoped>
/* The picture shrinks a little to fit beside the figure, and moves above it when even that is too wide. */
.verdict {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.9rem;
}
.figure {
  display: grid;
  flex: 1 1 auto;
  gap: var(--space-1);
  min-width: 0;
}
/* In the largest type it still has to fit on one line. */
.big-money {
  font-size: var(--text-money);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
  color: var(--primary-dark);
  white-space: nowrap;
}
.verdict img {
  flex: 999 1 2.5rem;
  min-width: 0;
  max-width: clamp(3rem, 14vw, 4.5rem);
  height: auto;
}
</style>
