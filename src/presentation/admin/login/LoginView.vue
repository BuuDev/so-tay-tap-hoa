<script setup lang="ts">
import { PhSignIn } from '@phosphor-icons/vue'
import { useTemplateRef } from 'vue'
import type { Admin } from '../../../composition/admin'
import { BaseButton, BaseCard, BaseField, NoticeBar, TextInput } from '../../shared/components'
import { useFocusOnFailure } from '../shared/useFocusOnFailure'
import { LOGIN_TEXTS } from './login.texts'
import { useLoginView } from './useLoginView'

const props = defineProps<{
  admin: Admin
  /** Why the last visit ended, or could not be picked up; '' when there is nothing to say. */
  reason: string
}>()

const { email, password, busy, problem, signIn } = useLoginView(props.admin, () => props.reason)
const box = useTemplateRef<HTMLElement>('box')
useFocusOnFailure(box, () => problem.value)
</script>

<template>
  <div ref="box" class="login">
    <BaseCard as="form" :title="LOGIN_TEXTS.title" :heading-level="2" @submit.prevent="signIn">
      <p class="muted">{{ LOGIN_TEXTS.hint }}</p>
      <BaseField id="admin-email" v-slot="{ control }" :label="LOGIN_TEXTS.email">
        <TextInput v-model="email" v-bind="control" type="email" autocomplete="username" required />
      </BaseField>
      <BaseField id="admin-password" v-slot="{ control }" :label="LOGIN_TEXTS.password">
        <TextInput v-model="password" v-bind="control" type="password" autocomplete="current-password" required />
      </BaseField>
      <NoticeBar v-if="problem" tone="error" live>{{ problem }}</NoticeBar>
      <BaseButton type="submit" variant="primary" block :busy="busy">
        <template #icon><PhSignIn weight="duotone" aria-hidden="true" /></template>
        {{ busy ? LOGIN_TEXTS.signingIn : LOGIN_TEXTS.signIn }}
      </BaseButton>
    </BaseCard>
  </div>
</template>

<style scoped>
.login {
  width: min(26rem, 100%);
  margin: clamp(0rem, 10vh, 6rem) auto 0;
}
</style>
