<script setup lang="ts">
import { PhDiceFive, PhUserPlus } from '@phosphor-icons/vue'
import { useTemplateRef } from 'vue'
import { BaseButton, BaseCard, BaseField, NoticeBar, TextInput } from '../../shared/components'
import type { Failure } from '../shared/problems'
import { useFocusOnFailure } from '../shared/useFocusOnFailure'
import { CREATE_TEXTS } from './shops.texts'

const props = defineProps<{ busy: boolean; failure: Failure | null; makePassword: () => string }>()
const emit = defineEmits<{ submit: []; typing: [] }>()
const phone = defineModel<string>('phone', { required: true })
const password = defineModel<string>('password', { required: true })

const box = useTemplateRef<HTMLElement>('box')
useFocusOnFailure(box, () => props.failure)

const problemAt = (field: Failure['field']) => (props.failure?.field === field ? props.failure.text : undefined)

function suggest() {
  password.value = props.makePassword()
  emit('typing')
}
</script>

<template>
  <div ref="box">
    <BaseCard
      as="form"
      :title="CREATE_TEXTS.title"
      :heading-level="2"
      @submit.prevent="emit('submit')"
      @input="emit('typing')"
    >
      <template #icon><PhUserPlus weight="duotone" aria-hidden="true" /></template>
      <div class="fields">
        <BaseField id="new-phone" v-slot="{ control }" :label="CREATE_TEXTS.phone" :error="problemAt('phone')">
          <TextInput
            v-model="phone"
            v-bind="control"
            type="tel"
            maxlength="20"
            autocomplete="off"
            :placeholder="CREATE_TEXTS.phoneExample"
          />
        </BaseField>
        <BaseField id="new-password" v-slot="{ control }" :label="CREATE_TEXTS.password" :error="problemAt('password')">
          <TextInput
            v-model="password"
            v-bind="control"
            maxlength="72"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
          />
        </BaseField>
        <div class="buttons">
          <BaseButton @click="suggest">
            <template #icon><PhDiceFive weight="duotone" aria-hidden="true" /></template>
            {{ CREATE_TEXTS.suggest }}
          </BaseButton>
          <BaseButton type="submit" variant="primary" :disabled="busy">{{ CREATE_TEXTS.confirm }}</BaseButton>
        </div>
      </div>
      <NoticeBar v-if="problemAt(null)" tone="error" live>{{ problemAt(null) }}</NoticeBar>
    </BaseCard>
  </div>
</template>

<style scoped>
.fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(15rem, 100%), 1fr));
  gap: var(--space-5);
}
.buttons {
  display: flex;
  flex-wrap: wrap;
  grid-column: 1 / -1;
  gap: var(--space-4);
}
.buttons > * {
  flex: 1 1 auto;
}
/* On one line with the boxes, the buttons stand level with them, below where the labels end. */
@media (min-width: 1024px) {
  .fields {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
  }
  .buttons {
    grid-column: auto;
    align-self: start;
    margin-top: calc(1lh + var(--space-2));
  }
}
</style>
