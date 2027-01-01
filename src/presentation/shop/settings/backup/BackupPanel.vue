<script setup lang="ts">
import { PhClockCounterClockwise, PhFileArrowDown } from '@phosphor-icons/vue'
import { useTemplateRef } from 'vue'
import { BaseButton } from '../../../shared/components'
import { BACKUP_TEXTS } from './backup.texts'

defineProps<{
  reason: string
  /** When the book was last backed up, as it reads; null for never. */
  lastBackup: string | null
  /** How many entries the book has. */
  count: number
  /** Backing up is the thing to do here, so its button stands out. */
  urged: boolean
}>()
const emit = defineEmits<{ save: []; restore: [file: File] }>()

const picker = useTemplateRef<HTMLInputElement>('picker')

function onPick(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  // Cleared, so picking the same file again is noticed too.
  input.value = ''
  if (file) emit('restore', file)
}
</script>

<template>
  <div class="panel">
    <p class="muted small">{{ reason }}</p>
    <p class="small">
      {{ lastBackup ? BACKUP_TEXTS.last(lastBackup) : BACKUP_TEXTS.never }}
      {{ BACKUP_TEXTS.size(count) }}
    </p>
    <BaseButton
      :variant="urged ? 'primary' : 'secondary'"
      :size="urged ? 'lg' : 'md'"
      :disabled="count === 0"
      @click="emit('save')"
    >
      <template #icon><PhFileArrowDown weight="duotone" aria-hidden="true" /></template>
      {{ BACKUP_TEXTS.save }}
    </BaseButton>
    <p class="muted small">{{ BACKUP_TEXTS.saveHint }}</p>
    <BaseButton @click="picker?.click()">
      <template #icon><PhClockCounterClockwise weight="duotone" aria-hidden="true" /></template>
      {{ BACKUP_TEXTS.restore }}
    </BaseButton>
    <input ref="picker" type="file" accept="application/json,.json" hidden @change="onPick" />
    <p class="muted small">{{ BACKUP_TEXTS.restoreHint }}</p>
  </div>
</template>

<style scoped>
.panel {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.9rem;
}
</style>
