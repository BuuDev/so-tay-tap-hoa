<script setup lang="ts">
import { PhFileArrowDown } from '@phosphor-icons/vue'
import { BaseCard } from '../../../shared/components'
import { PARTS } from '../../shared/openPart'
import SettingsFold from '../SettingsFold.vue'
import { BACKUP_TEXTS } from './backup.texts'
import BackupPanel from './BackupPanel.vue'
import { useBackup } from './useBackup'

/** `folded`: the account already keeps the book, so this waits behind its title instead of standing out. */
defineProps<{ folded: boolean }>()

const { count, lastBackup, reason, saveToFile, restoreFrom } = useBackup()
</script>

<template>
  <SettingsFold v-if="folded" :id="PARTS.backup" class="part" :title="BACKUP_TEXTS.title">
    <template #icon><PhFileArrowDown weight="duotone" aria-hidden="true" /></template>
    <BackupPanel v-bind="{ reason, lastBackup, count }" :urged="false" @save="saveToFile" @restore="restoreFrom" />
  </SettingsFold>

  <BaseCard v-else :id="PARTS.backup" class="part" :title="BACKUP_TEXTS.title">
    <template #icon><PhFileArrowDown weight="duotone" aria-hidden="true" /></template>
    <BackupPanel v-bind="{ reason, lastBackup, count }" urged @save="saveToFile" @restore="restoreFrom" />
  </BaseCard>
</template>
