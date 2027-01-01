<script setup lang="ts">
import { PhCheckCircle, PhWarningCircle } from '@phosphor-icons/vue'
import { NoticeBar } from '../../shared/components'
import { ADMIN_TEXTS } from './admin.texts'
import type { Notice } from './notice'

defineProps<{ notice: Notice }>()
const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <NoticeBar class="admin-notice" :tone="notice.tone" live :close-label="ADMIN_TEXTS.close" @close="emit('close')">
    <template #icon>
      <component :is="notice.tone === 'ok' ? PhCheckCircle : PhWarningCircle" weight="duotone" aria-hidden="true" />
    </template>
    {{ notice.text }}
  </NoticeBar>
</template>

<style scoped>
/* Stays in view: what it answers may have been pressed far down a long list. */
.admin-notice {
  position: sticky;
  top: var(--space-3);
  z-index: 2;
  align-items: center;
  font-weight: 600;
  box-shadow: var(--shadow);
}
</style>
