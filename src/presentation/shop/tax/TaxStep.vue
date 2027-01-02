<script setup lang="ts">
import { PhCheckCircle, PhListMagnifyingGlass } from '@phosphor-icons/vue'
import type { GuideStep, GuideValue } from '../../../domain/tax'
import { BaseButton, DisclosureBox } from '../../shared/components'
import CopyValue from './CopyValue.vue'
import NoteList from './NoteList.vue'
import { stepBox } from './showBox'
import { STEPS_TEXTS } from './tax.texts'

defineProps<{ step: GuideStep; number: number; done: boolean; open: boolean; hasGaps: boolean }>()
const emit = defineEmits<{ toggle: []; copy: [value: GuideValue]; openYear: []; showFields: [] }>()
</script>

<template>
  <li>
    <DisclosureBox :id="stepBox(step.id)" :class="['step', 'part', { done }]" :title="step.title" :open="open">
      <template #icon>
        <PhCheckCircle v-if="done" class="mark" weight="fill" role="img" :aria-label="STEPS_TEXTS.done" />
        <span v-else class="mark number">{{ number }}</span>
      </template>
      <p class="muted small">{{ step.why }}</p>
      <NoteList v-if="step.todo.length > 0" :notes="step.todo.map((text) => ({ text }))" />
      <BaseButton v-if="step.id === 'book' && hasGaps" variant="soft" @click="emit('openYear')">
        {{ STEPS_TEXTS.openYear }}
      </BaseButton>
      <BaseButton v-if="step.id === 'fill'" variant="soft" @click="emit('showFields')">
        <template #icon><PhListMagnifyingGlass weight="duotone" aria-hidden="true" /></template>
        {{ STEPS_TEXTS.showFields }}
      </BaseButton>
      <CopyValue v-for="value in step.values" :key="value.label" :value="value" @copy="emit('copy', value)" />
      <BaseButton :variant="done ? 'soft' : 'primary'" :aria-pressed="done" @click="emit('toggle')">
        <template #icon><PhCheckCircle :weight="done ? 'fill' : 'duotone'" aria-hidden="true" /></template>
        {{ done ? STEPS_TEXTS.done : STEPS_TEXTS.markDone }}
      </BaseButton>
    </DisclosureBox>
  </li>
</template>

<style scoped>
/* `li` in front: these win over the look the box has by itself. */
li .step {
  border: var(--border-thick) solid var(--line);
  background: var(--bg);
  box-shadow: none;
}
li .step.done {
  border-color: var(--primary);
  background: var(--primary-soft);
}
/* The tick takes the place of the number, in its size, so the titles stay in line and keep their width. */
li .step .mark {
  flex: none;
  width: 2.2rem;
  height: 2.2rem;
}
.number {
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--primary);
  color: var(--on-solid);
  font-weight: 700;
}
@media (max-width: 620px) {
  li .step {
    --text-lg: 1rem;
  }
  /* A rule parts them, not a frame inside the frame of the card: the words get the whole width. */
  li .step,
  li .step.done {
    border: 0;
    border-radius: 0;
    background: none;
  }
  li + li .step {
    border-top: var(--border-thin) solid var(--line);
  }
  li .step > :deep(.head) {
    padding: var(--space-4) 0;
  }
  li .step > :deep(.body) {
    padding: 0 0 var(--space-5);
  }
}
</style>
