<script setup lang="ts">
import { PhCircleNotch } from '@phosphor-icons/vue'
import { computed, useTemplateRef } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'soft' | 'accent' | 'danger' | 'danger-soft' | 'text'
    size?: 'sm' | 'md' | 'lg'
    type?: 'button' | 'submit'
    /** Work is under way: a turning mark takes the icon's place, and pressing does nothing. */
    busy?: boolean
    disabled?: boolean
    block?: boolean
    /** Makes it a link that looks like a button. */
    href?: string
  }>(),
  { variant: 'secondary', size: 'md', type: 'button', href: undefined },
)

const blocked = computed(() => props.disabled || props.busy)
/** A link cannot be disabled, so a blocked one is drawn as a button. */
const isLink = computed(() => props.href !== undefined && !blocked.value)

const el = useTemplateRef<HTMLElement>('el')
defineExpose({ focus: () => el.value?.focus() })
</script>

<template>
  <component
    :is="isLink ? 'a' : 'button'"
    ref="el"
    :class="['button', variant, size, { block }]"
    :type="isLink ? undefined : type"
    :href="isLink ? href : undefined"
    :disabled="isLink ? undefined : blocked"
    :aria-busy="busy ? 'true' : undefined"
  >
    <PhCircleNotch v-if="busy" class="turning" weight="bold" aria-hidden="true" />
    <slot v-else name="icon" />
    <slot />
  </component>
</template>

<style scoped>
.button {
  /* On white paper the edge is all that says this is a button: it has to be seen with weak eyes. */
  --edge: var(--field-border, #8a806b);
  --fill: var(--surface);
  --text: var(--ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3, 0.5rem);
  min-height: max(var(--tap, 44px), var(--control-h, 3rem));
  padding: var(--space-3, 0.5rem) var(--card-pad, 1.1rem);
  border: var(--border-thick, 2px) solid var(--edge);
  border-radius: var(--radius-control, 14px);
  background: var(--fill);
  color: var(--text);
  font-weight: 600;
  line-height: 1.25;
  text-align: center;
  text-decoration: none;
}
.button :deep(svg) {
  flex: none;
  width: 1.45em;
  height: 1.45em;
}
.button:focus-visible {
  outline: var(--focus-ring, 3px solid var(--accent));
  outline-offset: 2px;
}
.button:active:not(:disabled) {
  transform: translateY(1px);
}
.button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.button[aria-busy='true'] {
  opacity: 0.75;
  cursor: progress;
}
.sm {
  min-height: max(var(--tap, 44px), var(--control-h-sm, 2.6rem));
  padding: var(--space-2, 0.35rem) var(--space-4, 0.7rem);
  font-size: var(--text-sm, 0.88rem);
}
.lg {
  min-height: max(var(--tap, 44px), var(--control-h-lg, 3.5rem));
  font-size: var(--text-lg, 1.1rem);
}
.block {
  width: 100%;
}

.primary {
  --edge: var(--primary);
  --fill: var(--primary);
  --text: var(--on-solid, #ffffff);
}
.accent {
  --edge: var(--accent-strong, #ad5310);
  --fill: var(--accent-strong, #ad5310);
  --text: var(--on-solid, #ffffff);
}
.danger {
  --edge: var(--danger);
  --fill: var(--danger);
  --text: var(--on-solid, #ffffff);
}
.soft {
  --edge: var(--primary-soft);
  --fill: var(--primary-soft);
  --text: var(--primary-dark);
}
.danger-soft {
  --edge: var(--danger-soft);
  --fill: var(--danger-soft);
  --text: var(--danger);
}
.text {
  --edge: transparent;
  --fill: transparent;
  --text: var(--primary-dark);
  text-decoration: underline;
}
/* Only where there is a pointer: on a phone the hover look would stay after the finger is gone. */
@media (hover: hover) {
  .primary:hover:not(:disabled) {
    --edge: var(--primary-dark);
    --fill: var(--primary-dark);
  }
  .accent:hover:not(:disabled) {
    --edge: var(--accent-strong-dark, #8f430b);
    --fill: var(--accent-strong-dark, #8f430b);
  }
}
.turning {
  animation: turn 1s linear infinite;
}
@keyframes turn {
  to {
    transform: rotate(1turn);
  }
}
@media (prefers-reduced-motion: reduce) {
  .turning {
    animation: none;
  }
}
</style>
