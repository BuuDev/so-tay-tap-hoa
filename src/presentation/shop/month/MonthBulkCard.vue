<script setup lang="ts">
import { PhStack } from '@phosphor-icons/vue'
import { formatVnd } from '../../../domain/revenue'
import { BaseButton, BaseCard, StatRow } from '../../shared/components'
import { BULK_CARD } from './month.texts'

/** `total` is 0 while the month has no such total. */
defineProps<{ total: number }>()
const emit = defineEmits<{ open: [] }>()
</script>

<template>
  <BaseCard :title="BULK_CARD.title">
    <template #icon><PhStack weight="duotone" /></template>
    <p class="muted small">{{ BULK_CARD.about }}</p>
    <StatRow v-if="total > 0" :label="BULK_CARD.written" :value="formatVnd(total)" />
    <BaseButton variant="soft" @click="emit('open')">{{ total > 0 ? BULK_CARD.edit : BULK_CARD.write }}</BaseButton>
  </BaseCard>
</template>
