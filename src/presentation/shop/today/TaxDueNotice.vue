<script setup lang="ts">
import type { DeclarationDue } from '../../../domain/reminder/due'
import { BaseButton, NoticeBar } from '../../shared/components'
import { NOTICES } from './today.texts'

defineProps<{ due: DeclarationDue }>()
const emit = defineEmits<{ open: [] }>()
</script>

<template>
  <NoticeBar tone="warning" class="due" :title="NOTICES.taxDue(due)">
    <template #actions>
      <BaseButton size="sm" @click="emit('open')">{{ NOTICES.taxOpen }}</BaseButton>
    </template>
  </NoticeBar>
</template>

<style scoped>
.due {
  padding: var(--space-3) var(--space-4);
  font-size: var(--text-md);
}
</style>
