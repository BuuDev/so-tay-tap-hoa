<script setup lang="ts">
import { BaseCheckbox, BaseField, TextInput } from '../../shared/components'
import { SHOPS_TEXTS, shownOf } from './shops.texts'

defineProps<{ shown: number; total: number }>()
const query = defineModel<string>('query', { required: true })
const onlyLocked = defineModel<boolean>('onlyLocked', { required: true })
</script>

<template>
  <div class="finder">
    <BaseField id="shop-search" v-slot="{ control }" class="search" :label="SHOPS_TEXTS.search">
      <TextInput v-model="query" v-bind="control" autocomplete="off" spellcheck="false" maxlength="100" />
    </BaseField>
    <BaseCheckbox v-model="onlyLocked" :label="SHOPS_TEXTS.onlyLocked" />
    <p class="count" role="status">{{ shownOf(shown, total) }}</p>
  </div>
</template>

<style scoped>
.finder {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: var(--space-3) var(--space-5);
}
.search {
  flex: 1 1 18rem;
  max-width: 30rem;
}
.count {
  display: flex;
  align-items: center;
  min-height: var(--control-h);
  margin-left: auto;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}
@media (max-width: 600px) {
  .finder {
    flex-direction: column;
    align-items: stretch;
  }
  .search {
    flex: none;
  }
  .count {
    min-height: 0;
    margin-left: 0;
  }
}
</style>
