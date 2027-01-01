<script setup lang="ts">
import { PhDeviceMobile, PhDotsThree, PhExport } from '@phosphor-icons/vue'
import { DisclosureBox } from '../../shared/components'
import { INSTALL_TEXTS, type CarryOver } from './installGuide.texts'

/** `carry`: what to do about the book already here; null while there is none. */
defineProps<{ carry: CarryOver | null }>()
</script>

<template>
  <DisclosureBox :title="INSTALL_TEXTS.title">
    <template #icon><PhDeviceMobile weight="duotone" aria-hidden="true" /></template>
    <div v-if="carry" class="guide-part">
      <strong>{{ carry.first.title }}</strong>
      <p v-for="line in carry.first.lines" :key="line">{{ line }}</p>
    </div>
    <div class="guide-part">
      <strong>{{ INSTALL_TEXTS.iphone }}</strong>
      <ol class="numbered">
        <li>{{ INSTALL_TEXTS.openSafari }}</li>
        <li>
          {{ INSTALL_TEXTS.pressShare }} <PhExport class="inline-icon" aria-hidden="true" />{{
            INSTALL_TEXTS.shareLooks
          }}
          <PhDotsThree class="inline-icon" weight="bold" aria-hidden="true" /> {{ INSTALL_TEXTS.dotsFirst }}
        </li>
        <li v-for="step in INSTALL_TEXTS.lastSteps" :key="step">{{ step }}</li>
      </ol>
    </div>
    <div v-if="carry" class="guide-part">
      <strong>{{ INSTALL_TEXTS.whenEmpty }}</strong>
      <p>{{ carry.whenEmpty }}</p>
    </div>
    <p>
      <strong>{{ INSTALL_TEXTS.mac }}</strong> {{ INSTALL_TEXTS.macStep }}
    </p>
  </DisclosureBox>
</template>

<style scoped>
.guide-part {
  display: grid;
  gap: 0.45rem;
}
.numbered {
  display: grid;
  gap: 0.45rem;
  margin: 0;
  padding-left: 1.3rem;
}
.inline-icon {
  width: 1.35em;
  height: 1.35em;
  vertical-align: -0.3em;
}
</style>
