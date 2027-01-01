<script setup lang="ts">
import { PhFileArrowDown } from '@phosphor-icons/vue'
import { ref } from 'vue'
import { BaseCard, DisclosureBox } from '../../../shared/components'
import { PARTS } from '../../shared/openPart'
import { BACKUP_TEXTS } from './backup.texts'
import BackupPanel from './BackupPanel.vue'
import { useBackup } from './useBackup'

/** `folded`: the account already keeps the book, so this waits behind its title instead of standing out. */
defineProps<{ folded: boolean }>()

const open = ref(false)
const { count, lastBackup, reason, saveToFile, restoreFrom } = useBackup()

function onToggle(event: Event) {
  open.value = (event.target as HTMLDetailsElement).open
}
</script>

<template>
  <DisclosureBox
    v-if="folded"
    :id="PARTS.backup"
    class="part"
    :title="BACKUP_TEXTS.title"
    :hint="open ? BACKUP_TEXTS.pressToFold : BACKUP_TEXTS.pressToOpen"
    @toggle="onToggle"
  >
    <template #icon><PhFileArrowDown weight="duotone" aria-hidden="true" /></template>
    <BackupPanel v-bind="{ reason, lastBackup, count }" :urged="false" @save="saveToFile" @restore="restoreFrom" />
  </DisclosureBox>

  <BaseCard v-else :id="PARTS.backup" class="part" :title="BACKUP_TEXTS.title">
    <template #icon><PhFileArrowDown weight="duotone" aria-hidden="true" /></template>
    <BackupPanel v-bind="{ reason, lastBackup, count }" urged @save="saveToFile" @restore="restoreFrom" />
  </BaseCard>
</template>
