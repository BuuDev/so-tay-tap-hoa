<script setup lang="ts">
// Attributes such as `id` or `disabled` go to the box itself, not to the words around it.
defineOptions({ inheritAttrs: false })
defineProps<{ label: string }>()
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <label class="base-check">
    <input v-model="model" class="box" type="checkbox" v-bind="$attrs" />
    {{ label }}
  </label>
</template>

<style scoped>
/* The words belong to what can be pressed, so the whole line is as tall as a button. */
.base-check {
  display: flex;
  align-items: center;
  gap: var(--space-3, 0.5rem);
  min-height: max(var(--tap, 44px), var(--control-h-sm, 2.6rem));
  cursor: pointer;
}
.box {
  flex: none;
  width: 1.4rem;
  height: 1.4rem;
  margin: 0;
  accent-color: var(--primary);
}
.box:focus-visible {
  outline: var(--focus-ring, 3px solid var(--accent));
  outline-offset: 2px;
}
</style>
