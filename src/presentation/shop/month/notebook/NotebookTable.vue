<script setup lang="ts">
import type { NotebookRow as Row } from '../../../../domain/revenue'
import { METHODS } from '../../shared/methods'
import { TABLE } from './notebook.texts'
import NotebookRow from './NotebookRow.vue'
import type { NotebookBoxes } from './useNotebookBoxes'

defineProps<{ month: number; rows: Row[]; boxes: NotebookBoxes }>()
const emit = defineEmits<{ markOff: [date: string, off: boolean] }>()
</script>

<template>
  <div class="grid" role="table" :aria-label="TABLE.label(month)">
    <div class="head" role="row">
      <span role="columnheader" class="day">{{ TABLE.day }}</span>
      <span v-for="method in METHODS" :key="method.value" role="columnheader" class="col">
        <component :is="method.icon" weight="duotone" /> {{ method.label }}
      </span>
      <span role="columnheader" class="sum">{{ TABLE.wholeDay }}</span>
    </div>
    <NotebookRow
      v-for="(row, index) in rows"
      :key="row.date"
      :row="row"
      :index="index"
      :boxes="boxes"
      @mark-off="emit('markOff', row.date, $event)"
    />
  </div>
</template>

<style scoped>
.grid {
  /* The rows are their own components, and stand in the same columns as the head. */
  --nb-columns: 7rem minmax(0, 1fr) minmax(0, 1fr) minmax(0, 9rem);
  --nb-gap: 0.5rem;
  display: grid;
}
.head {
  /* Which column is cash has to stay in view the whole way down the month. */
  position: sticky;
  top: var(--topbar-h);
  z-index: 2;
  display: grid;
  grid-template-columns: var(--nb-columns);
  gap: var(--nb-gap);
  align-items: center;
  padding: 0.45rem 0.3rem;
  border-radius: var(--radius) var(--radius) 0 0;
  background: var(--surface);
  border-bottom: 2px solid var(--line);
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--muted);
}
.col {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}
.head svg {
  width: 1.2rem;
  height: 1.2rem;
}
.sum {
  text-align: right;
}
@media (min-width: 900px) and (min-height: 501px) {
  .head {
    top: 0;
  }
}
/* A phone held sideways: the bar at the top scrolls away with the page. */
@media (max-height: 500px) {
  .head {
    top: 0;
  }
}
@media (max-width: 620px) {
  /* The table takes most of the card's side padding: a figure of seven digits has to fit in half a phone. */
  .grid {
    --nb-columns: 5.1rem minmax(0, 1fr) minmax(0, 1fr);
    --nb-gap: 0.35rem;
    margin-inline: -0.8rem;
  }
  .head {
    font-size: var(--text-xs);
  }
  .col {
    justify-content: flex-end;
    text-align: right;
    line-height: 1.15;
  }
  .head svg {
    display: none;
  }
  /* In the largest type the day has a line of its own, or no figure would fit beside it. */
  :root[data-scale='xlarge'] .grid {
    --nb-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
  :root[data-scale='xlarge'] .day {
    display: none;
  }
  .sum {
    display: none;
  }
}
</style>
