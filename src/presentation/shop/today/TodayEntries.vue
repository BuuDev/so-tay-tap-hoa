<script setup lang="ts">
import { PhReceipt } from '@phosphor-icons/vue'
import { formatVnd, type Entry } from '../../../domain/revenue'
import cartImage from '../../assets/shopping_cart_3d.png'
import { BaseCard, EmptyState } from '../../shared/components'
import EntryList from '../shared/EntryList.vue'
import { TODAY } from './today.texts'

defineProps<{ day: 'today' | 'yesterday'; items: Entry[]; total: number }>()
const emit = defineEmits<{ edit: [entry: Entry] }>()
</script>

<template>
  <BaseCard :title="TODAY.written[day]">
    <template #icon><PhReceipt weight="duotone" /></template>
    <!-- With a single entry the sum would only say its amount twice. -->
    <template v-if="items.length > 1" #actions>
      <span class="money">{{ formatVnd(total) }}</span>
    </template>
    <EntryList v-if="items.length > 0" :items="items" @edit="emit('edit', $event)" />
    <EmptyState v-else :text="TODAY.nothing" :image="cartImage" />
  </BaseCard>
</template>
