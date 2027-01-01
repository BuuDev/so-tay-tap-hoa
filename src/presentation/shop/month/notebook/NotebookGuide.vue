<script setup lang="ts">
import { GUIDE } from './notebook.texts'
</script>

<template>
  <ul v-for="(lines, kind) in GUIDE" :key="kind" :class="['guide muted small', kind]">
    <li v-for="(line, index) in lines" :key="index">
      <template v-for="(piece, at) in line" :key="at">
        <strong v-if="typeof piece !== 'string'">{{ piece.strong }}</strong>
        <template v-else>{{ piece }}</template>
      </template>
    </li>
  </ul>
</template>

<style scoped>
.guide {
  margin: 0;
  padding-left: 1.3rem;
}
.guide li + li {
  margin-top: 0.35rem;
}
.touch {
  display: none;
}
@media (pointer: coarse) {
  .touch {
    display: revert;
  }
  .keys {
    display: none;
  }
}
</style>
