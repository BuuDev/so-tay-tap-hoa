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
      <div :class="['figure', { whole: value.copy !== '' }]">{{ value.text }}</div>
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
/* The button drops under the words as soon as they would no longer hold the whole figure on one line. */
.words {
  flex: 1 1 0;
  min-width: min-content;
}
.figure {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
/* What has to be copied by eye as well: never broken in two, the hyphen of a tax code included. */
.whole {
  font-size: min(1em, 5.2vw);
  white-space: nowrap;
}
.press {
  margin-left: auto;
}
</style>
