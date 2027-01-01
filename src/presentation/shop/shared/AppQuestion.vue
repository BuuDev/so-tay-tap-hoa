<script setup lang="ts">
import { computed } from 'vue'
import { question } from '../../../composition/shop'
import { AskDialog } from '../../shared/components'
import { QUESTION_NO, questionText } from './accountQuestions.texts'

const shown = computed(() => question.value && questionText(question.value))
</script>

<template>
  <AskDialog :question="shown" :no-label="QUESTION_NO" @answer="question?.answer($event)" />
</template>
