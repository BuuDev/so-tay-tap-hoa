<script setup lang="ts">
import { computed } from 'vue'
import { question } from '../../composition/store'
import BaseSheet from './BaseSheet.vue'

const open = computed(() => question.value !== null)
</script>

<template>
  <BaseSheet :open="open" :title="question?.title ?? ''" @close="question?.answer(false)">
    <template v-if="question">
      <p>{{ question.text }}</p>
      <div class="row">
        <button type="button" class="btn btn-lg grow" @click="question.answer(false)">
          {{ question.no ?? 'Không' }}
        </button>
        <button
          type="button"
          :class="['btn btn-lg grow', question.danger ? 'btn-danger-solid' : 'btn-primary']"
          @click="question.answer(true)"
        >
          {{ question.yes }}
        </button>
      </div>
    </template>
  </BaseSheet>
</template>
