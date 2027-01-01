<script setup lang="ts">
import { PhKey, PhSignOut } from '@phosphor-icons/vue'
import { BaseButton, PageHeader } from '../../shared/components'
import { ADMIN_TEXTS } from './admin.texts'

defineProps<{
  /** Who is signed in; null while nobody is. */
  email: string | null
  busy: boolean
}>()
const emit = defineEmits<{ changePassword: []; signOut: [] }>()
</script>

<template>
  <div class="strip">
    <PageHeader class="inside" :title="ADMIN_TEXTS.appName" :subtitle="ADMIN_TEXTS.place">
      <div v-if="email !== null" class="visit">
        <span class="email">{{ email }}</span>
        <BaseButton size="sm" :disabled="busy" @click="emit('changePassword')">
          <template #icon><PhKey weight="duotone" aria-hidden="true" /></template>
          {{ ADMIN_TEXTS.changePassword }}
        </BaseButton>
        <BaseButton size="sm" :disabled="busy" @click="emit('signOut')">
          <template #icon><PhSignOut weight="duotone" aria-hidden="true" /></template>
          {{ ADMIN_TEXTS.signOut }}
        </BaseButton>
      </div>
    </PageHeader>
  </div>
</template>

<style scoped>
.strip {
  border-bottom: var(--border-thin) solid var(--line);
  background: var(--surface);
}
.inside {
  max-width: var(--admin-width);
  margin: 0 auto;
  padding: var(--space-4) var(--admin-edge);
}
.visit {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-3);
}
.email {
  margin-right: var(--space-3);
  color: var(--muted);
  overflow-wrap: anywhere;
}
@media (max-width: 600px) {
  .visit {
    justify-content: flex-start;
  }
  .email {
    flex-basis: 100%;
  }
}
</style>
