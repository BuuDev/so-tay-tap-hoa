<script setup lang="ts">
import { ref } from 'vue'
import type { ShopSummary } from '../../../../domain/account/shops'
import { BaseField, TextInput } from '../../../shared/components'
import DialogForm from '../../shared/DialogForm.vue'
import type { Failure } from '../../shared/problems'
import { TASK_TEXTS } from '../shops.texts'
import ShopIdentity from './ShopIdentity.vue'

defineProps<{ shop: ShopSummary; failure: Failure | null; busy: boolean }>()
const emit = defineEmits<{ submit: [shop: ShopSummary, phone: string]; cancel: []; typing: [] }>()

const phone = ref('')
</script>

<template>
  <DialogForm
    :confirm-label="TASK_TEXTS.phoneConfirm"
    :busy="busy"
    :failure="failure"
    :fields="['phone']"
    @submit="emit('submit', shop, phone)"
    @cancel="emit('cancel')"
    @typing="emit('typing')"
  >
    <ShopIdentity :shop="shop" />
    <p>{{ TASK_TEXTS.phoneNote }}</p>
    <BaseField
      id="change-phone"
      v-slot="{ control }"
      :label="TASK_TEXTS.phoneNew"
      :error="failure?.field === 'phone' ? failure.text : undefined"
    >
      <TextInput v-model="phone" v-bind="control" type="tel" maxlength="20" autocomplete="off" />
    </BaseField>
  </DialogForm>
</template>
