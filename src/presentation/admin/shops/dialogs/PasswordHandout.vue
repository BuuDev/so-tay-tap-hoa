<script setup lang="ts">
import { PhCopy } from '@phosphor-icons/vue'
import { onMounted, useTemplateRef } from 'vue'
import { BaseButton, NoticeBar } from '../../../shared/components'
import { HANDOUT_TEXTS, handoutText } from '../shops.texts'
import { useCopied } from './useCopied'

const props = defineProps<{
  /** '' for an account that has none. */
  phone: string
  password: string
  copy: (text: string) => Promise<boolean>
}>()
const emit = defineEmits<{ done: [] }>()

const { copied, refused, copyIt } = useCopied(props.copy)
const copyButton = useTemplateRef<InstanceType<typeof BaseButton>>('copyButton')
// Not on a closing button: one more Enter would lose the password.
onMounted(() => copyButton.value?.focus())
</script>

<template>
  <NoticeBar tone="ok" live>
    <div class="handout">
      <p v-if="phone">
        {{ HANDOUT_TEXTS.phone }} <code>{{ phone }}</code>
      </p>
      <p>
        {{ HANDOUT_TEXTS.password }} <code>{{ password }}</code>
      </p>
    </div>
  </NoticeBar>
  <p>{{ HANDOUT_TEXTS.note }}</p>
  <NoticeBar v-if="refused" tone="error" live>{{ HANDOUT_TEXTS.copyFailed }}</NoticeBar>
  <div class="row">
    <BaseButton ref="copyButton" class="grow" variant="primary" @click="copyIt(handoutText(phone, password))">
      <template #icon><PhCopy weight="duotone" aria-hidden="true" /></template>
      {{ copied ? HANDOUT_TEXTS.copied : HANDOUT_TEXTS.copy }}
    </BaseButton>
    <BaseButton class="grow" @click="emit('done')">{{ HANDOUT_TEXTS.done }}</BaseButton>
  </div>
</template>

<style scoped>
.handout {
  display: grid;
  gap: var(--space-3);
}
.handout code {
  display: block;
  font-size: 1.6rem;
  font-weight: 700;
  overflow-wrap: anywhere;
  user-select: all;
}
</style>
