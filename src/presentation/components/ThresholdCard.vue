<script setup lang="ts">
import { PhScales } from '@phosphor-icons/vue'
import { computed } from 'vue'
import { formatVnd } from '../../domain/revenue'
import { thresholdStatus } from '../../domain/tax'
import { shortVnd } from '../../domain/shared/words'
import { settings } from '../../composition/store'

const props = defineProps<{ total: number; year: number }>()
const status = computed(() => thresholdStatus(props.total, settings.threshold))
</script>

<template>
  <section class="card">
    <h3 class="card-title">
      <PhScales weight="duotone" />
      So với mức {{ shortVnd(settings.threshold) }} đồng của thuế
    </h3>
    <div
      :class="['progress', { near: status.near, over: status.exceeded }]"
      role="progressbar"
      :aria-valuenow="status.percent"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div :style="{ width: `${status.percent}%` }" />
    </div>
    <p v-if="status.exceeded">
      <strong>Năm {{ year }} đã vượt mức.</strong>
      Vượt {{ formatVnd(total - settings.threshold) }}, phải nộp thuế. Cách làm có ở màn Kê khai.
    </p>
    <p v-else-if="status.near">
      <strong>Sắp chạm mức.</strong>
      Đã được {{ status.percent }}%, còn {{ formatVnd(status.remaining) }} nữa là vượt.
    </p>
    <p v-else>
      Đã được {{ status.percent }}%. Còn {{ formatVnd(status.remaining) }} nữa mới tới mức phải nộp thuế.
    </p>
  </section>
</template>
