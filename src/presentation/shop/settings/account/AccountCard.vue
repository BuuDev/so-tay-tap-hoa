<script setup lang="ts">
import { PhCloudSlash, PhSignIn, PhUserCircle } from '@phosphor-icons/vue'
import { openSignIn } from '../../../../composition/shop'
import { BaseButton, BaseCard, StatusBadge } from '../../../shared/components'
import { PARTS } from '../../shared/openPart'
import { SIGN_IN_AGAIN, SIGNED_OUT, whoseBook } from '../../shared/signedOut.texts'
import { ACCOUNT_TEXTS } from './account.texts'
import AccountStatus from './AccountStatus.vue'
import { useAccount } from './useAccount'

// Shown only when the app was built with an account service.
const { account, status, waiting, signedIn, busy, storeNow, signOut } = useAccount()
</script>

<template>
  <BaseCard :id="PARTS.account" class="part" :title="ACCOUNT_TEXTS.title">
    <template #icon><PhUserCircle weight="duotone" aria-hidden="true" /></template>
    <AccountStatus
      v-if="signedIn && account"
      :phone="account.phone"
      :status="status"
      :waiting="waiting"
      :busy="busy"
      @sign-out="signOut"
      @store-now="storeNow"
    />
    <template v-else>
      <StatusBadge v-if="account" class="state" tone="warning">
        <template #icon><PhCloudSlash weight="duotone" aria-hidden="true" /></template>
        {{ SIGNED_OUT }}
      </StatusBadge>
      <p class="muted small">{{ account ? whoseBook(account.phone) : ACCOUNT_TEXTS.why }}</p>
      <!-- Without a number there is no signing in "again", yet this stays the only way in once one is given. -->
      <BaseButton :variant="account?.phone === '' ? 'secondary' : 'primary'" @click="openSignIn">
        <template #icon><PhSignIn weight="duotone" aria-hidden="true" /></template>
        {{ account?.phone ? SIGN_IN_AGAIN : ACCOUNT_TEXTS.signIn }}
      </BaseButton>
    </template>
  </BaseCard>
</template>

<style scoped>
.state {
  justify-self: start;
}
</style>
