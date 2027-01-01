<script setup lang="ts">
import { PhCloudSlash, PhDeviceMobile, PhFileArrowDown, PhLockKey } from '@phosphor-icons/vue'
import { BaseButton, NoticeBar } from '../../shared/components'
import type { BookPlace } from '../shared/bookPlace'
import type { PARTS } from '../shared/openPart'
import { NOTICES } from './today.texts'

defineProps<{
  place: BookPlace
  /** The account has no phone number, so nothing here may say to sign in again. */
  noPhone: boolean
  /** Changes the account does not have and could not be sent just now. */
  stuck: number
  suggestInstall: boolean
  /** The book has entries, which do not move to the home screen by themselves. */
  hasEntries: boolean
  backupDue: 'never' | 'long-ago' | null
  /** Signing in is offered next to a backup; without an account service there is nothing to sign in to. */
  hasAccounts: boolean
}>()
const emit = defineEmits<{ open: [part: keyof typeof PARTS]; signIn: []; hideInstall: [] }>()
</script>

<template>
  <NoticeBar v-if="place === 'locked'" tone="warning">
    <template #icon><PhLockKey weight="duotone" /></template>
    {{ NOTICES.locked }}
  </NoticeBar>

  <NoticeBar v-if="stuck > 0" tone="warning" :title="NOTICES.stuck(stuck)">
    <template #icon><PhCloudSlash weight="duotone" /></template>
    {{ NOTICES.stuckMore }}
  </NoticeBar>

  <NoticeBar v-if="suggestInstall">
    <template #icon><PhDeviceMobile weight="duotone" /></template>
    <p>{{ NOTICES.install }}</p>
    <p v-if="hasEntries">{{ place === 'saved' && !noPhone ? NOTICES.installSaved : NOTICES.installCarry }}</p>
    <template #actions>
      <BaseButton size="sm" @click="emit('open', 'installGuide')">{{ NOTICES.installHow }}</BaseButton>
      <BaseButton size="sm" @click="emit('hideInstall')">{{ NOTICES.installNo }}</BaseButton>
    </template>
  </NoticeBar>

  <NoticeBar v-if="backupDue" :title="NOTICES.backup[backupDue]">
    <template #icon><PhFileArrowDown weight="duotone" /></template>
    <p>{{ NOTICES.backupMore }}</p>
    <p v-if="hasAccounts">{{ NOTICES.backupSignIn }}</p>
    <template #actions>
      <BaseButton size="sm" @click="emit('open', 'backup')">{{ NOTICES.backupOpen }}</BaseButton>
      <BaseButton v-if="hasAccounts" size="sm" @click="emit('signIn')">{{ NOTICES.signIn }}</BaseButton>
    </template>
  </NoticeBar>
</template>
