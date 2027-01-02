<script setup lang="ts">
import { PhCheckCircle, PhClockCountdown, PhSealCheck, PhWarning } from '@phosphor-icons/vue'
import { formatVnd } from '../../../domain/revenue'
import clipboardImage from '../../assets/clipboard_3d.png'
import { BaseCard, BigMoney, NoticeBar } from '../../shared/components'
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
        <BigMoney :text="formatVnd(total)" />
      </div>
    </div>
  </BaseCard>

  <NoticeBar v-for="notice in notices" :key="notice.title" :tone="notice.tone" :title="notice.title">
    <template #icon><component :is="MARKS[notice.mark]" weight="duotone" aria-hidden="true" /></template>
    {{ notice.text }}
  </NoticeBar>
</template>

<style scoped>
/* The line over the figure wraps, and a long figure is written smaller, so the picture stays beside them. */
.verdict {
  --picture: clamp(3rem, 14vw, 4.5rem);
  display: flex;
  align-items: center;
  gap: 0.9rem;
}
.verdict img {
  flex: none;
  width: var(--picture);
  height: auto;
}
.figure {
  flex: 1;
  min-width: 0;
}
.figure .base-big-money {
  margin-top: var(--space-1);
}
@media (max-width: 620px) {
  .figure {
    --money-room: calc(100vw - 70px - 0.9rem - var(--picture));
  }
  /* In the largest type the figure needs the whole width. */
  :root[data-scale='xlarge'] .verdict img {
    display: none;
  }
  :root[data-scale='xlarge'] .figure {
    --money-room: calc(100vw - 70px);
  }
}
</style>
