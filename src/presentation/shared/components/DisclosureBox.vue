<script setup lang="ts">
import { PhCaretDown } from '@phosphor-icons/vue'
import { computed } from 'vue'

const props = defineProps<{
  title: string
  /** A quieter line under the title. */
  hint?: string
}>()

/** The title, and what it ends with in brackets, which goes to the next line as a whole. */
const parts = computed(() => /^(.+ )(\(.+\))$/.exec(props.title)?.slice(1) ?? [props.title])
</script>

<template>
  <details class="box">
    <summary class="head pressable">
      <slot name="icon" />
      <span class="words">
        <span class="title"
          >{{ parts[0] }}<span v-if="parts[1]" class="aside">{{ parts[1] }}</span></span
        >
        <!-- The space keeps it apart from the title when it is read out. -->
        <template v-if="hint"
          >{{ ' ' }}<span class="hint">{{ hint }}</span></template
        >
      </span>
      <PhCaretDown class="caret" weight="bold" aria-hidden="true" />
    </summary>
    <div class="body"><slot /></div>
  </details>
</template>

<style scoped>
.box {
  border: var(--border-thin, 1px) solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}
/* The padding is on the title, so the whole strip opens the box. */
.head {
  display: flex;
  align-items: center;
  gap: var(--space-3, 0.5rem);
  min-height: var(--tap, 44px);
  padding: var(--card-pad, 1.1rem);
  border-radius: var(--radius);
  font-size: var(--text-lg, 1.1rem);
  font-weight: 700;
  line-height: 1.3;
  list-style: none;
  cursor: pointer;
}
.head::-webkit-details-marker {
  display: none;
}
.head:focus-visible {
  outline: var(--focus-ring, 3px solid var(--accent));
  outline-offset: 2px;
}
.head :deep(svg) {
  flex: none;
  width: 1.45em;
  height: 1.45em;
  color: var(--primary);
}
.words {
  display: grid;
  flex: 1;
  min-width: 0;
  text-wrap: balance;
}
.aside {
  display: inline-block;
}
.hint {
  color: var(--muted);
  font-size: var(--text-sm, 0.88rem);
  font-weight: 400;
}
.head :deep(.caret) {
  width: 1.2em;
  height: 1.2em;
  color: var(--muted);
  transition: transform var(--dur-fast) var(--ease-out);
}
/* Only its own arrow: a box may stand inside another one. */
.box[open] > .head > :deep(.caret) {
  transform: rotate(180deg);
}
.body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-5, 1rem);
  padding: 0 var(--card-pad, 1.1rem) var(--card-pad, 1.1rem);
}
.box[open] > .body {
  animation: fade-in var(--dur-fast) var(--ease-out);
}
@media (prefers-reduced-motion: reduce) {
  .head :deep(.caret) {
    transition: none;
  }
}
</style>
