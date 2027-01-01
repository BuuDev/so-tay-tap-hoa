<script setup lang="ts">
import type { Admin } from '../../../composition/admin'
import { BaseField, TextInput } from '../../shared/components'
import DialogForm from '../shared/DialogForm.vue'
import { CHANGE_PASSWORD_TEXTS } from './changePassword.texts'
import { useChangePassword } from './useChangePassword'

const props = defineProps<{
  admin: Admin
  /** Not events: by the time the answer comes, this may be gone from the screen. */
  whenDone: (text: string) => void
  whenSignedOut: (why: string) => void
}>()
const emit = defineEmits<{ cancel: [] }>()

const { current, next, busy, failure, problemAt, change, forgetFailure } = useChangePassword(
  props.admin,
  props.whenDone,
  props.whenSignedOut,
)
</script>

<template>
  <DialogForm
    :confirm-label="CHANGE_PASSWORD_TEXTS.confirm"
    :busy="busy"
    :failure="failure"
    :fields="['current', 'next']"
    @submit="change"
    @cancel="emit('cancel')"
    @typing="forgetFailure"
  >
    <BaseField
      id="admin-current"
      v-slot="{ control }"
      :label="CHANGE_PASSWORD_TEXTS.current"
      :error="problemAt('current')"
    >
      <TextInput v-model="current" v-bind="control" type="password" autocomplete="current-password" maxlength="72" />
    </BaseField>
    <!-- In plain sight: a slip in a hidden password would lock the administrator out. -->
    <BaseField id="admin-next" v-slot="{ control }" :label="CHANGE_PASSWORD_TEXTS.next" :error="problemAt('next')">
      <TextInput
        v-model="next"
        v-bind="control"
        autocomplete="new-password"
        autocapitalize="off"
        spellcheck="false"
        maxlength="72"
      />
    </BaseField>
  </DialogForm>
</template>
