<script setup lang="ts">
defineProps<{
  /** Already written the way it should read, unit included. */
  text: string
}>()
</script>

<template>
  <p class="base-big-money" :style="{ '--letters': text.length }">{{ text }}</p>
</template>

<style scoped>
/*
 * The one figure a card is about, whole on one line: the more digits, the smaller. 0.6em is the width of a letter;
 * --money-room is what a card leaves for it, which whoever puts something beside it makes less.
 */
.base-big-money {
  margin: 0;
  font-size: min(
    var(--text-money, clamp(1.3rem, 7.4vw, 1.9rem)),
    var(--money-room, calc(100vw - 70px)) / (var(--letters) * 0.6)
  );
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
  color: var(--primary-dark);
  white-space: nowrap;
}
</style>
