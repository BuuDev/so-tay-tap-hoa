<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ text: string }>()

/** Every second piece is an amount, such as "1.250.000 đ"; the words themselves are left as they are. */
const pieces = computed(() => props.text.split(/(\d[\d.]* đ)(?!\p{L})/u))
</script>

<template>
  <template v-for="(piece, index) in pieces" :key="index">
    <span v-if="index % 2 === 1" class="base-amount">{{ piece }}</span>
    <template v-else>{{ piece }}</template>
  </template>
</template>

<style scoped>
/* An amount never leaves its "đ" behind at the start of the next line. */
.base-amount {
  white-space: nowrap;
}
</style>
