<script setup lang="ts">
import { PhCopy } from '@phosphor-icons/vue'
import type { GuideValue } from '../../../domain/tax'
import { BaseButton } from '../../shared/components'
import { TAX_TEXTS } from './tax.texts'

defineProps<{ value: GuideValue }>()
const emit = defineEmits<{ copy: [value: GuideValue] }>()
</script>

<template>
  <div class="value">
    <div class="words">
      <div class="small muted">{{ value.label }}</div>
      <div class="figure">{{ value.text }}</div>
    </div>
    <BaseButton class="press" variant="soft" size="sm" @click="emit('copy', value)">
      <template #icon><PhCopy weight="duotone" aria-hidden="true" /></template>
      {{ value.copy === '' ? TAX_TEXTS.openSettings : TAX_TEXTS.copy }}
    </BaseButton>
  </div>
</template>

<style scoped>
.value {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4) 0.8rem;
  border: var(--border-thin) solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
/* A long button drops under the text instead of squeezing it to one letter a line. */
.words {
  flex: 1 1 8rem;
  min-width: 0;
}
.figure {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.press {
  margin-left: auto;
}
</style>
