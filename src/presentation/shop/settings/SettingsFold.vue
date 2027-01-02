<script setup lang="ts">
import { ref } from 'vue'
import { DisclosureBox } from '../../shared/components'
import { FOLD_TEXTS } from './settings.texts'

/** A part of Settings that is seldom needed: folded behind its title, which says that it opens. */
defineProps<{ title: string }>()

const open = ref(false)
function onToggle(event: Event) {
  open.value = (event.target as HTMLDetailsElement).open
}
</script>

<template>
  <DisclosureBox :title="title" :hint="open ? FOLD_TEXTS.pressToFold : FOLD_TEXTS.pressToOpen" @toggle="onToggle">
    <template #icon><slot name="icon" /></template>
    <slot />
  </DisclosureBox>
</template>
