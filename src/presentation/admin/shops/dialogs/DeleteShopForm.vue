<script setup lang="ts">
import { PhWarningCircle } from '@phosphor-icons/vue'
import { computed, ref } from 'vue'
import { confirmsDelete } from '../../../../domain/account/account'
import type { ShopSummary } from '../../../../domain/account/shops'
import { BaseField, NoticeBar, TextInput } from '../../../shared/components'
import DialogForm from '../../shared/DialogForm.vue'
import type { Failure } from '../../shared/problems'
import { confirmLabel, TASK_TEXTS } from '../shops.texts'
import ShopIdentity from './ShopIdentity.vue'

const props = defineProps<{ shop: ShopSummary; failure: Failure | null; busy: boolean }>()
const emit = defineEmits<{ submit: [shop: ShopSummary, typed: string]; cancel: []; typing: [] }>()

const typed = ref('')
const confirmed = computed(() => confirmsDelete(props.shop, typed.value))
</script>

<template>
  <DialogForm
    :confirm-label="TASK_TEXTS.deleteConfirm"
    danger
    :busy="busy"
    :blocked="!confirmed"
    :failure="failure"
    :fields="['confirmation']"
    @submit="emit('submit', shop, typed)"
    @cancel="emit('cancel')"
    @typing="emit('typing')"
  >
    <ShopIdentity :shop="shop" />
    <NoticeBar tone="error">
      <template #icon><PhWarningCircle weight="duotone" aria-hidden="true" /></template>
      {{ TASK_TEXTS.deleteNote }}
    </NoticeBar>
    <BaseField
      id="delete-confirmation"
      v-slot="{ control }"
      :label="confirmLabel(shop)"
      :error="failure?.field === 'confirmation' ? failure.text : undefined"
    >
      <TextInput
        v-model="typed"
        v-bind="control"
        :type="shop.phone ? 'tel' : 'text'"
        maxlength="20"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
      />
    </BaseField>
  </DialogForm>
</template>
