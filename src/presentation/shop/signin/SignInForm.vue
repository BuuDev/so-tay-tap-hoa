<script setup lang="ts">
import { PhSignIn } from '@phosphor-icons/vue'
import { computed, onMounted, useTemplateRef, watch } from 'vue'
import { isPhone } from '../../../domain/account/account'
import { BaseButton, BaseCard, BaseCheckbox, BaseField, NoticeBar, TextInput } from '../../shared/components'
import { SIGN_IN_TEXTS, type SignInNotice } from './signin.texts'

const props = defineProps<{
  /** The account this device's book belongs to, when it has one. */
  accountPhone: string | null
  busy: boolean
  notice: SignInNotice | null
}>()
const emit = defineEmits<{ submit: [] }>()

const phone = defineModel<string>('phone', { required: true })
const password = defineModel<string>('password', { required: true })
const showPassword = defineModel<boolean>('showPassword', { required: true })

const phoneBox = useTemplateRef('phoneBox')
const passwordBox = useTemplateRef('passwordBox')
// The number of this device's account is filled in already; then only the password is left to type.
onMounted(() => (isPhone(phone.value) ? passwordBox : phoneBox).value?.focus())

const errorAt = (at: SignInNotice['at']) => (props.notice?.at === at ? props.notice.text : undefined)
const phoneError = computed(() => errorAt('phone'))
const passwordError = computed(() => errorAt('password'))

const noticeBox = useTemplateRef('noticeBox')
/** Brings the person to what was said: a phone's screen may be showing another part of the form. */
function goToNotice() {
  if (props.notice?.at === 'phone') phoneBox.value?.focus()
  else if (props.notice?.at === 'password') passwordBox.value?.focus()
  else noticeBox.value?.scrollIntoView({ block: 'center' })
}
watch(() => props.notice, goToNotice, { flush: 'post' })
</script>

<template>
  <BaseCard as="form" @submit.prevent="emit('submit')">
    <p v-if="accountPhone !== null" class="muted small">{{ SIGN_IN_TEXTS.ownBook(accountPhone) }}</p>
    <BaseField id="account-phone" v-slot="{ control }" :label="SIGN_IN_TEXTS.phone" :error="phoneError">
      <TextInput
        ref="phoneBox"
        v-model="phone"
        v-bind="control"
        type="tel"
        inputmode="numeric"
        maxlength="20"
        autocomplete="username"
      />
    </BaseField>
    <BaseField id="account-password" v-slot="{ control }" :label="SIGN_IN_TEXTS.password" :error="passwordError">
      <TextInput
        ref="passwordBox"
        v-model="password"
        v-bind="control"
        :type="showPassword ? 'text' : 'password'"
        maxlength="72"
        autocapitalize="off"
        autocorrect="off"
        spellcheck="false"
        autocomplete="current-password"
        enterkeyhint="go"
      />
    </BaseField>
    <BaseCheckbox v-model="showPassword" :label="SIGN_IN_TEXTS.showPassword" />
    <div v-if="notice?.at === 'form'" ref="noticeBox">
      <NoticeBar :tone="notice.tone" live>{{ notice.text }}</NoticeBar>
    </div>
    <BaseButton type="submit" variant="primary" size="lg" :busy="busy">
      <template #icon><PhSignIn weight="duotone" aria-hidden="true" /></template>
      {{ busy ? SIGN_IN_TEXTS.signingIn : SIGN_IN_TEXTS.signIn }}
    </BaseButton>
    <p class="muted small">{{ accountPhone === null ? SIGN_IN_TEXTS.noAccount : SIGN_IN_TEXTS.forgot }}</p>
  </BaseCard>
</template>
