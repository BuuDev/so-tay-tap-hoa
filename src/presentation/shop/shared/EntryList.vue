<script setup lang="ts">
import { PhPencilSimple, PhTrash } from '@phosphor-icons/vue'
import { ask, removeEntry } from '../../../composition/shop'
import { formatVnd, type Entry } from '../../../domain/revenue'
import { BaseButton } from '../../shared/components'
import { ENTRY_LIST } from './entry.texts'
import MethodBadge from './MethodBadge.vue'

defineProps<{ items: Entry[] }>()
const emit = defineEmits<{ edit: [entry: Entry] }>()

async function remove(entry: Entry) {
  if (await ask(ENTRY_LIST.askRemove(entry))) removeEntry(entry.id, ENTRY_LIST.removed(entry))
}
</script>

<template>
  <ul class="list">
    <li v-for="entry in items" :key="entry.id">
      <div class="grow">
        <div class="money">{{ formatVnd(entry.amount) }}</div>
        <div class="row wrap small">
          <MethodBadge :method="entry.method" />
          <span v-if="entry.note" class="muted">{{ entry.note }}</span>
        </div>
      </div>
      <div class="row actions">
        <BaseButton size="sm" @click="emit('edit', entry)">
          <template #icon><PhPencilSimple weight="duotone" /></template>
          {{ ENTRY_LIST.edit }}
        </BaseButton>
        <BaseButton size="sm" variant="danger-soft" @click="remove(entry)">
          <template #icon><PhTrash weight="duotone" /></template>
          {{ ENTRY_LIST.remove }}
        </BaseButton>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.list > li:first-child {
  padding-top: 0;
}
.list > li:last-child {
  padding-bottom: 0;
}
.list > li > .grow {
  flex-basis: 7rem;
}
/* Both buttons stay on one line; without room beside the figure they move under it together. */
.actions {
  flex: none;
  margin-left: auto;
}
</style>
