<template>
  <div class="base-group"><slot /></div>
</template>

<style scoped>
/* Boxes that fold, one under the other, as the rows of one list: a rule between them instead of a frame around each. */
.base-group {
  border: var(--border-thin, 1px) solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}
.base-group > :deep(details) {
  border: 0;
}
.base-group > :deep(details + details) {
  border-top: var(--border-thin, 1px) solid var(--line);
  border-top-left-radius: 0;
  border-top-right-radius: 0;
}
.base-group > :deep(details:not(:last-child)) {
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}
</style>
