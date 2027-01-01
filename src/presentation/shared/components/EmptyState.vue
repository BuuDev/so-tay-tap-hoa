<script setup lang="ts">
defineProps<{
  text: string
  /** Address of a picture; it only decorates, so it is not read out. */
  image?: string
}>()
</script>

<template>
  <div class="base-empty">
    <img v-if="image" :src="image" alt="" />
    <p class="text">{{ text }}</p>
    <slot />
  </div>
</template>

<style scoped>
.base-empty {
  display: grid;
  justify-items: center;
  gap: var(--space-3, 0.5rem);
  padding: var(--space-5, 1rem) var(--space-3, 0.5rem);
  text-align: center;
  color: var(--muted);
}
.base-empty img {
  width: 6rem;
  height: 6rem;
}
.text {
  margin: 0;
}
</style>
