<script setup lang="ts">
import { PhCaretDown, PhCaretUp, PhCaretUpDown } from '@phosphor-icons/vue'
import { computed } from 'vue'
import type { SortDirection } from '../../../domain/account/shopList'
import { BaseButton } from '../../shared/components'
import { sortBy } from './shops.texts'

const props = defineProps<{
  column: string
  /** Null while the list is not sorted by this column. */
  direction: SortDirection | null
  /** The direction in words, for the pointer; '' while not sorted by this. */
  directionText: string
}>()

const icon = computed(() => {
  if (props.direction === null) return PhCaretUpDown
  return props.direction === 'asc' ? PhCaretUp : PhCaretDown
})
</script>

<template>
  <BaseButton
    :class="['sort', { chosen: direction !== null }]"
    size="sm"
    variant="text"
    :aria-label="sortBy(column)"
    :title="directionText || undefined"
  >
    {{ column }}
    <component :is="icon" weight="bold" aria-hidden="true" />
  </BaseButton>
</template>

<style scoped>
.sort.sort {
  justify-content: flex-start;
  gap: var(--space-1);
  padding-inline: 0;
  border: 0;
  color: var(--muted);
  font-size: inherit;
  text-align: left;
  text-decoration: none;
}
.sort.sort :deep(svg) {
  width: 1em;
  height: 1em;
}
.sort.chosen {
  color: var(--primary-dark);
}
</style>
