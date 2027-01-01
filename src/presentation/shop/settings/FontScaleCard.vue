<script setup lang="ts">
import { PhTextAa } from '@phosphor-icons/vue'
import type { FontScale } from '../../../domain/settings/settings'
import { BaseCard, SegmentedControl } from '../../shared/components'
import { FONT_SCALES, FONT_TEXTS } from './settings.texts'

defineProps<{ scale: FontScale }>()
const emit = defineEmits<{ choose: [scale: FontScale] }>()
</script>

<template>
  <BaseCard :title="FONT_TEXTS.title">
    <template #icon><PhTextAa weight="duotone" aria-hidden="true" /></template>
    <SegmentedControl
      :model-value="scale"
      :options="FONT_SCALES"
      :label="FONT_TEXTS.title"
      @update:model-value="(chosen) => emit('choose', chosen)"
    />
  </BaseCard>
</template>
