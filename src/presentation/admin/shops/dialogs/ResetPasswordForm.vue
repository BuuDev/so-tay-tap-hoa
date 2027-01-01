<script setup lang="ts">
import { PhDiceFive } from '@phosphor-icons/vue'
import { ref } from 'vue'
import type { ShopSummary } from '../../../../domain/account/shops'
import { BaseButton, BaseField, TextInput } from '../../../shared/components'
import DialogForm from '../../shared/DialogForm.vue'
import type { Failure } from '../../shared/problems'
import { TASK_TEXTS } from '../shops.texts'
import ShopIdentity from './ShopIdentity.vue'

const props = defineProps<{
  shop: ShopSummary
  failure: Failure | null
  busy: boolean
  makePassword: () => string
}>()
const emit = defineEmits<{ submit: [shop: ShopSummary, password: string]; cancel: []; typing: [] }>()

const password = ref(props.makePassword())

function another() {
  password.value = props.makePassword()
  emit('typing')
}
</script>

<template>
  <DialogForm
    :confirm-label="TASK_TEXTS.resetConfirm"
    :busy="busy"
    :failure="failure"
    :fields="['password']"
    @submit="emit('submit', shop, password)"
    @cancel="emit('cancel')"
    @typing="emit('typing')"
  >
    <ShopIdentity :shop="shop" />
    <p>{{ TASK_TEXTS.resetNote }}</p>
    <BaseField
      id="reset-password"
      v-slot="{ control }"
      :label="TASK_TEXTS.resetPassword"
      :error="failure?.field === 'password' ? failure.text : undefined"
    >
      <TextInput
        v-model="password"
        v-bind="control"
        maxlength="72"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
      />
    </BaseField>
    <BaseButton @click="another">
      <template #icon><PhDiceFive weight="duotone" aria-hidden="true" /></template>
      {{ TASK_TEXTS.resetAnother }}
    </BaseButton>
  </DialogForm>
</template>
