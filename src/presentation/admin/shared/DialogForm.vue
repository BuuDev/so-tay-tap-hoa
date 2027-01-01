<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue'
import { BaseButton, NoticeBar } from '../../shared/components'
import { ADMIN_TEXTS } from './admin.texts'
import { useFocusOnFailure } from './useFocusOnFailure'

const props = withDefaults(
  defineProps<{
    /** What the button that goes ahead says. */
    confirmLabel: string
    danger?: boolean
    busy: boolean
    /** Going ahead is not possible yet. */
    blocked?: boolean
    /** What went wrong. Said here, unless it is about one of `fields`. */
    failure: { text: string; field: string | null } | null
    /** The boxes in this form that show what is wrong with them themselves. */
    fields?: readonly string[]
  }>(),
  { fields: () => [] },
)
const emit = defineEmits<{ submit: []; cancel: []; typing: [] }>()

const form = useTemplateRef<HTMLFormElement>('form')
// The first box, or "Không" when there is none: never the button that goes ahead.
onMounted(() => form.value?.querySelector<HTMLElement>('input, button')?.focus())
useFocusOnFailure(form, () => props.failure)

const problem = computed(() =>
  props.failure && !props.fields.includes(props.failure.field ?? '') ? props.failure.text : '',
)

/** Erasing a shop hangs on this, so it does not rely on the button alone being disabled. */
function submit() {
  if (!props.busy && !props.blocked) emit('submit')
}
</script>

<template>
  <form ref="form" class="dialog-form" novalidate @submit.prevent="submit" @input="emit('typing')">
    <slot />
    <NoticeBar v-if="problem" tone="error" live>{{ problem }}</NoticeBar>
    <div class="buttons">
      <BaseButton class="grow" @click="emit('cancel')">{{ ADMIN_TEXTS.no }}</BaseButton>
      <BaseButton class="grow" type="submit" :variant="danger ? 'danger' : 'primary'" :busy="busy" :disabled="blocked">
        {{ confirmLabel }}
      </BaseButton>
    </div>
  </form>
</template>

<style scoped>
.dialog-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5);
}
.buttons {
  display: flex;
  gap: var(--space-4);
}
</style>
