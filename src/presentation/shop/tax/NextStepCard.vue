<script setup lang="ts">
import { PhListChecks } from '@phosphor-icons/vue'
import { BaseButton, BaseCard } from '../../shared/components'
import { NEXT_TEXTS } from './tax.texts'

defineProps<{ number: number; title: string }>()
const emit = defineEmits<{ open: [] }>()
</script>

<template>
  <BaseCard :title="NEXT_TEXTS.title">
    <template #icon><PhListChecks weight="duotone" aria-hidden="true" /></template>
    <p>{{ NEXT_TEXTS.step(number, title) }}</p>
    <BaseButton variant="primary" size="lg" @click="emit('open')">{{ NEXT_TEXTS.open }}</BaseButton>
  </BaseCard>
</template>
