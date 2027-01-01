<script setup lang="ts">
import type { ShopSortKey } from '../../../domain/account/shopList'
import type { ShopLimits, ShopSummary } from '../../../domain/account/shops'
import ShopRow from './ShopRow.vue'
import { COLUMNS } from './shopColumns'
import { DIRECTION_TEXTS } from './shops.texts'
import ShopSortButton from './ShopSortButton.vue'
import type { ShopSort } from './useShopList'

const props = defineProps<{
  shops: readonly ShopSummary[]
  limits: ShopLimits | null
  sort: ShopSort | null
  statsFailed: boolean
  busy: boolean
}>()
const emit = defineEmits<{ sort: [key: ShopSortKey]; manage: [shop: ShopSummary] }>()

const directionOf = (key: ShopSortKey) => (props.sort?.key === key ? props.sort.direction : null)
const ariaSort = (key: ShopSortKey) => {
  const direction = directionOf(key)
  if (direction === null) return 'none'
  return direction === 'asc' ? 'ascending' : 'descending'
}
</script>

<template>
  <!-- The roles are written out because the narrow layout is not drawn as a table, and would stop being one. -->
  <table role="table">
    <thead role="rowgroup">
      <tr role="row">
        <th
          v-for="column in COLUMNS"
          :key="column.label"
          role="columnheader"
          scope="col"
          :aria-sort="column.sort && ariaSort(column.sort)"
        >
          <ShopSortButton
            v-if="column.sort"
            :column="column.label"
            :direction="directionOf(column.sort)"
            :direction-text="sort?.key === column.sort ? DIRECTION_TEXTS[column.sort][sort.direction] : ''"
            @click="emit('sort', column.sort)"
          />
          <template v-else>{{ column.label }}</template>
        </th>
      </tr>
    </thead>
    <tbody role="rowgroup">
      <ShopRow
        v-for="shop in shops"
        :key="shop.id"
        :shop="shop"
        :limits="limits"
        :stats-failed="statsFailed"
        :busy="busy"
        @manage="emit('manage', shop)"
      />
    </tbody>
  </table>
</template>

<style scoped>
table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--text-sm);
}
th {
  padding: 0 var(--space-3);
  color: var(--muted);
  font-weight: 600;
  line-height: 1.25;
  text-align: left;
}
@media (min-width: 1024px) and (max-width: 1199px) {
  table {
    font-size: 0.82rem;
  }
  th {
    padding-inline: 0.2rem;
  }
}
@media (max-width: 1023px) {
  table,
  tbody {
    display: block;
  }
  /* Every figure carries its own title, and sorting is done in ShopSort. */
  thead {
    display: none;
  }
  tbody {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(20rem, 100%), 1fr));
    gap: var(--space-5);
  }
}
</style>
