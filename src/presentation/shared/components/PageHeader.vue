<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    subtitle?: string
    /** Something else on the bar says it already: the title is then only read out. */
    titleUnseen?: boolean
    /** 'bar' is the green strip that stays at the top of a phone's screen. */
    tone?: 'plain' | 'bar'
  }>(),
  { subtitle: undefined, tone: 'plain' },
)
</script>

<template>
  <header :class="['header', tone, { 'title-unseen': titleUnseen }]">
    <slot name="image" />
    <div class="words">
      <h1 class="title">{{ title }}</h1>
      <p v-if="subtitle" class="subtitle">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.default" class="side"><slot /></div>
  </header>
</template>

<style scoped>
/* What stands at the right goes to its own line when the type is large or the screen narrow. */
.header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3, 0.5rem) var(--space-4, 0.7rem);
}
.header > :deep(img) {
  flex: none;
  width: 2.3rem;
  height: 2.3rem;
}
.words {
  flex: 1 1 8rem;
  min-width: 0;
}
.title {
  margin: 0;
  font-size: var(--text-title, 1.45rem);
  font-weight: 700;
  line-height: 1.25;
}
.subtitle {
  margin: 0;
  font-size: var(--text-xs, 0.8rem);
  color: var(--muted);
}
.side {
  flex: 0 1 auto;
  margin-left: auto;
}
/* One line each and no wrapping, so the bar is always as tall as --topbar-h says. */
.bar {
  position: sticky;
  top: 0;
  z-index: 5;
  flex-wrap: nowrap;
  height: var(--topbar-h);
  padding: env(safe-area-inset-top) calc(1rem + env(safe-area-inset-right)) 0 calc(1rem + env(safe-area-inset-left));
  background: var(--primary);
  color: var(--on-solid, #ffffff);
}
.bar .title,
.bar .subtitle {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.2;
}
.bar .title {
  font-size: var(--text-lg, 1.1rem);
}
.bar .subtitle {
  color: inherit;
}
.title-unseen .words {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.title-unseen .side {
  flex: 1;
}
/* A phone held sideways has little height to give away. */
@media (max-height: 500px) {
  .bar {
    position: static;
  }
}
</style>
