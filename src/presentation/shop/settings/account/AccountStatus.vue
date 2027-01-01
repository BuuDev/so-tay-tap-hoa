<script setup lang="ts">
import { PhArrowsClockwise, PhCloudCheck, PhCloudSlash, PhSignOut } from '@phosphor-icons/vue'
import { computed } from 'vue'
import type { SyncStatus } from '../../../../composition/sync'
import { BaseButton, StatusBadge } from '../../../shared/components'
import { ACCOUNT_LOCKED } from '../../shared/signedOut.texts'
import { ACCOUNT_TEXTS } from './account.texts'

const props = defineProps<{
  /** '' when the account has none. */
  phone: string
  status: SyncStatus
  /** How many changes the account does not have yet. */
  waiting: number
  busy: boolean
}>()
const emit = defineEmits<{ signOut: []; storeNow: [] }>()

/** While the book is not fully on the account, what is still waiting matters more than why. */
const state = computed(() => {
  if (props.status === 'synced') return { tone: 'ok', icon: PhCloudCheck, text: ACCOUNT_TEXTS.stored } as const
  if (props.status === 'syncing')
    return { tone: 'plain', icon: PhArrowsClockwise, text: ACCOUNT_TEXTS.storing } as const
  let text: string = props.status === 'locked' ? ACCOUNT_TEXTS.locked : ACCOUNT_TEXTS.notConnected
  if (props.waiting > 0) text = ACCOUNT_TEXTS.waiting(props.waiting)
  return { tone: 'warning', icon: PhCloudSlash, text } as const
})
</script>

<template>
  <!-- Signing out stays above all that comes and goes here, so it never slides under a finger. -->
  <div class="row between wrap">
    <p v-if="phone">
      {{ ACCOUNT_TEXTS.using }} <strong>{{ phone }}</strong>
    </p>
    <p v-else>{{ ACCOUNT_TEXTS.usingNoPhone }}</p>
    <BaseButton size="sm" :disabled="busy" @click="emit('signOut')">
      <template #icon><PhSignOut weight="duotone" aria-hidden="true" /></template>
      {{ ACCOUNT_TEXTS.signOut }}
    </BaseButton>
  </div>
  <StatusBadge class="state" :tone="state.tone" role="status">
    <template #icon><component :is="state.icon" weight="duotone" aria-hidden="true" /></template>
    {{ state.text }}
  </StatusBadge>
  <p v-if="status === 'locked'">{{ ACCOUNT_LOCKED }}</p>
  <template v-else>
    <BaseButton v-if="waiting > 0" :disabled="status === 'syncing'" @click="emit('storeNow')">
      <template #icon><PhArrowsClockwise weight="duotone" aria-hidden="true" /></template>
      {{ ACCOUNT_TEXTS.storeNow }}
    </BaseButton>
    <p v-if="status === 'waiting'" class="muted small">
      {{ waiting > 0 ? ACCOUNT_TEXTS.waitingHint : ACCOUNT_TEXTS.notConnectedHint }}
    </p>
    <p class="muted small">{{ phone ? ACCOUNT_TEXTS.otherDevice : ACCOUNT_TEXTS.otherDeviceNoPhone }}</p>
  </template>
</template>

<style scoped>
.state {
  justify-self: start;
}
</style>
