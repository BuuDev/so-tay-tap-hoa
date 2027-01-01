<script setup lang="ts">
import { PhCaretDown, PhCaretUp } from '@phosphor-icons/vue'
import type { ShopSortKey } from '../../../domain/account/shopList'
import { BaseButton, BaseField, SelectInput, type SelectOption } from '../../shared/components'
import { SORT_COLUMNS } from './shopColumns'
import { DIRECTION_TEXTS, SORT_TEXTS, turnSort } from './shops.texts'
import type { ShopSort } from './useShopList'

defineProps<{ sort: ShopSort | null }>()
const emit = defineEmits<{ pick: [key: ShopSortKey | null]; turn: [] }>()

const OPTIONS: SelectOption<ShopSortKey | ''>[] = [
  { value: '', label: SORT_TEXTS.none },
  ...SORT_COLUMNS.map(({ label, sort }) => ({ value: sort, label })),
]
</script>

<template>
  <!-- For a window without the titles of the table; there the titles themselves are pressed. -->
  <div class="sorting">
    <BaseField id="shop-sort" v-slot="{ control }" class="by" :label="SORT_TEXTS.label">
      <SelectInput
        v-bind="control"
        :model-value="sort?.key ?? ''"
        :options="OPTIONS"
        @update:model-value="(key) => emit('pick', key || null)"
      />
    </BaseField>
    <BaseButton v-if="sort" :aria-label="turnSort(DIRECTION_TEXTS[sort.key][sort.direction])" @click="emit('turn')">
      <template #icon>
        <component :is="sort.direction === 'asc' ? PhCaretUp : PhCaretDown" weight="bold" aria-hidden="true" />
      </template>
      {{ DIRECTION_TEXTS[sort.key][sort.direction] }}
    </BaseButton>
  </div>
</template>

<style scoped>
.sorting {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: var(--space-3);
}
.by {
  flex: 0 1 18rem;
  min-width: 11rem;
}
@media (max-width: 600px) {
  .by {
    flex: 1 1 11rem;
  }
}
@media (min-width: 1024px) {
  .sorting {
    display: none;
  }
}
</style>
