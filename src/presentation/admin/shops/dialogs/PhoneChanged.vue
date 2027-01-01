<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'
import { BaseButton, NoticeBar } from '../../../shared/components'
import { ACTION_TEXTS, phoneChangedText, TASK_TEXTS } from '../shops.texts'

defineProps<{ phone: string }>()
const emit = defineEmits<{ reset: []; done: [] }>()

const next = useTemplateRef<InstanceType<typeof BaseButton>>('next')
onMounted(() => next.value?.focus())
</script>

<template>
  <NoticeBar tone="ok" live>{{ phoneChangedText(phone) }}</NoticeBar>
  <div class="row">
    <BaseButton class="grow" @click="emit('done')">{{ TASK_TEXTS.phoneLater }}</BaseButton>
    <BaseButton ref="next" class="grow" variant="primary" @click="emit('reset')">{{ ACTION_TEXTS.reset }}</BaseButton>
  </div>
</template>
