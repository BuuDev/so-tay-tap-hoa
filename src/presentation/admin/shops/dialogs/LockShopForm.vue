<script setup lang="ts">
import type { ShopSummary } from '../../../../domain/account/shops'
import DialogForm from '../../shared/DialogForm.vue'
import type { Failure } from '../../shared/problems'
import { ACTION_TEXTS, TASK_TEXTS } from '../shops.texts'
import ShopIdentity from './ShopIdentity.vue'

defineProps<{ shop: ShopSummary; failure: Failure | null; busy: boolean }>()
const emit = defineEmits<{ submit: [shop: ShopSummary]; cancel: []; typing: [] }>()
</script>

<template>
  <DialogForm
    :confirm-label="ACTION_TEXTS.lock"
    danger
    :busy="busy"
    :failure="failure"
    @submit="emit('submit', shop)"
    @cancel="emit('cancel')"
    @typing="emit('typing')"
  >
    <ShopIdentity :shop="shop" />
    <p>{{ TASK_TEXTS.lockNote }}</p>
  </DialogForm>
</template>
