<script setup lang="ts">
import { PhCloudSlash } from '@phosphor-icons/vue'
import { BaseButton, NoticeBar } from '../../shared/components'
import { NO_PHONE_SIGNED_OUT, SIGN_IN_AGAIN, SIGNED_OUT } from '../shared/signedOut.texts'
import { NOTICES } from './today.texts'

defineProps<{
  /** The account has no phone number: signing in again is not possible, so it is not offered. */
  noPhone: boolean
}>()
const emit = defineEmits<{ signIn: []; openBackup: [] }>()
</script>

<template>
  <NoticeBar tone="warning" :title="SIGNED_OUT">
    <template #icon><PhCloudSlash weight="duotone" /></template>
    {{ noPhone ? NO_PHONE_SIGNED_OUT : NOTICES.signedOutMore }}
    <template #actions>
      <BaseButton v-if="noPhone" size="sm" @click="emit('openBackup')">{{ NOTICES.backupOpen }}</BaseButton>
      <BaseButton v-else size="sm" @click="emit('signIn')">{{ SIGN_IN_AGAIN }}</BaseButton>
    </template>
  </NoticeBar>
</template>
