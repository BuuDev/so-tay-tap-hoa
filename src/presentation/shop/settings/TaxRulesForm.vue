<script setup lang="ts">
import { PhGear } from '@phosphor-icons/vue'
import type { TaxRules } from '../../../domain/tax'
import { BaseButton, BaseField, TextInput } from '../../shared/components'
import AmountInput from '../shared/AmountInput.vue'
import { RULES_TEXTS } from './settings.texts'
import SettingsFold from './SettingsFold.vue'
import { useTaxRules } from './useTaxRules'

const props = defineProps<{ saved: TaxRules }>()
const emit = defineEmits<{ save: [rules: TaxRules | null] }>()

const { threshold, vatRate, pitRate, read, reset } = useTaxRules(props.saved)

function resetAndSave() {
  reset()
  emit('save', read())
}
</script>

<template>
  <SettingsFold :title="RULES_TEXTS.title">
    <template #icon><PhGear weight="duotone" aria-hidden="true" /></template>
    <form class="stack" @submit.prevent="emit('save', read())">
      <p class="muted small">{{ RULES_TEXTS.hint }}</p>
      <AmountInput id="threshold" v-model="threshold" :label="RULES_TEXTS.threshold" />
      <BaseField id="vat-rate" v-slot="{ control }" :label="RULES_TEXTS.vatRate">
        <TextInput v-model="vatRate" v-bind="control" inputmode="decimal" />
      </BaseField>
      <BaseField id="pit-rate" v-slot="{ control }" :label="RULES_TEXTS.pitRate">
        <TextInput v-model="pitRate" v-bind="control" inputmode="decimal" />
      </BaseField>
      <div class="actions">
        <BaseButton type="submit" variant="primary">{{ RULES_TEXTS.save }}</BaseButton>
        <BaseButton @click="resetAndSave">{{ RULES_TEXTS.reset }}</BaseButton>
      </div>
    </form>
  </SettingsFold>
</template>

<style scoped>
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
}
.actions > * {
  flex: 1 1 12rem;
}
</style>
