<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    tone?: 'plain' | 'reminder' | 'warning'
    /** 'form' when the whole card is one form; listen to `submit` on the card itself. */
    as?: 'section' | 'form' | 'div'
    headingLevel?: 2 | 3
  }>(),
  { title: undefined, tone: 'plain', as: 'section', headingLevel: 3 },
)
</script>

<template>
  <component :is="as" :class="['base-card', tone]">
    <div v-if="title || $slots.actions" class="head">
      <component :is="`h${headingLevel}`" v-if="title" class="title">
        <slot name="icon" />
        {{ title }}
      </component>
      <div v-if="$slots.actions" class="actions"><slot name="actions" /></div>
    </div>
    <slot />
  </component>
</template>

<style scoped>
/*
 * A column, not a grid: each grid inside another multiplies what Safari needs to lay a page out, and a card always
 * stands between two of them. Measured on Today: a tenth of the time.
 */
.base-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-5, 1rem);
  padding: var(--card-pad, 1.1rem);
  border: var(--border-thin, 1px) solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}
/* A badge keeps its own width; everything else fills the card. */
.base-card > :deep(.base-badge) {
  align-self: flex-start;
}
/* What stands at the right drops under the title when there is no room beside it. */
.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3, 0.5rem) var(--space-4, 0.7rem);
}
.title {
  display: flex;
  align-items: center;
  gap: var(--space-3, 0.5rem);
  margin: 0;
  font-size: var(--text-lg, 1.1rem);
  font-weight: 700;
  line-height: 1.3;
  text-wrap: balance;
}
.title :deep(svg) {
  flex: none;
  width: 1.45em;
  height: 1.45em;
  color: var(--primary);
}
.actions {
  margin-left: auto;
}
.reminder {
  border-color: var(--warn);
  background: var(--warn-soft);
}
.reminder .title,
.reminder .title :deep(svg) {
  color: var(--warn-ink, #5c3d00);
}
.warning {
  border-color: var(--danger);
  background: var(--danger-soft);
}
.warning .title,
.warning .title :deep(svg) {
  color: var(--danger);
}
</style>
