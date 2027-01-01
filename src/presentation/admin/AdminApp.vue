<script setup lang="ts">
import { PhWarningCircle } from '@phosphor-icons/vue'
import { admin } from '../../composition/admin'
import { BaseSheet, NoticeBar } from '../shared/components'
import { CHANGE_PASSWORD_TEXTS } from './account/changePassword.texts'
import ChangePasswordForm from './account/ChangePasswordForm.vue'
import LoginView from './login/LoginView.vue'
import { ADMIN_TEXTS } from './shared/admin.texts'
import AdminHeader from './shared/AdminHeader.vue'
import AdminNotice from './shared/AdminNotice.vue'
import ShopsView from './shops/ShopsView.vue'
import { useAdminApp } from './useAdminApp'

const { email, starting, busy, reason, notice, changingPassword, signedOut, signOut, passwordChanged } =
  useAdminApp(admin)
</script>

<template>
  <div class="admin">
    <AdminHeader :email="email" :busy="busy" @change-password="changingPassword = true" @sign-out="signOut" />

    <main class="content">
      <NoticeBar v-if="!admin" tone="warning" :title="ADMIN_TEXTS.notSetUp">
        <template #icon><PhWarningCircle weight="duotone" aria-hidden="true" /></template>
        {{ ADMIN_TEXTS.notSetUpWhy }}
      </NoticeBar>

      <p v-else-if="starting" class="muted" role="status">{{ ADMIN_TEXTS.starting }}</p>

      <LoginView v-else-if="email === null" :admin="admin" :reason="reason" />

      <template v-else>
        <AdminNotice v-if="notice" :notice="notice" @close="notice = null" />
        <ShopsView :admin="admin" :when-signed-out="signedOut" />
        <BaseSheet
          :open="changingPassword"
          :title="CHANGE_PASSWORD_TEXTS.title"
          :close-label="ADMIN_TEXTS.close"
          @close="changingPassword = false"
        >
          <ChangePasswordForm
            :admin="admin"
            :when-done="passwordChanged"
            :when-signed-out="signedOut"
            @cancel="changingPassword = false"
          />
        </BaseSheet>
      </template>
    </main>
  </div>
</template>

<style>
/* Made for a computer, so smaller than the shop's app; "html" makes it win over base.css. */
html:root {
  font-size: 16px;
}
</style>

<style scoped>
.admin {
  --admin-width: 92rem;
  --admin-edge: clamp(0.9rem, 2.5vw, 2rem);
}
.content {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.2rem;
  max-width: var(--admin-width);
  margin: 0 auto;
  padding: 1.5rem var(--admin-edge) 3rem;
}
</style>
