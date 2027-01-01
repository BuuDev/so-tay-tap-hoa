<script setup lang="ts">
import { computed } from 'vue'
import type { ShopLimits } from '../../../../domain/account/shops'
import { BaseSheet } from '../../../shared/components'
import { ADMIN_TEXTS } from '../../shared/admin.texts'
import type { Failure } from '../../shared/problems'
import { ACTION_TEXTS, TASK_TEXTS } from '../shops.texts'
import type { ShopTask } from '../shopTask'
import type { ShopTasksModel } from '../useShopTasks'
import ChangePhoneForm from './ChangePhoneForm.vue'
import DeleteShopForm from './DeleteShopForm.vue'
import LockShopForm from './LockShopForm.vue'
import PasswordHandout from './PasswordHandout.vue'
import PhoneChanged from './PhoneChanged.vue'
import ResetPasswordForm from './ResetPasswordForm.vue'
import ShopActions from './ShopActions.vue'

const props = defineProps<{
  task: ShopTask | null
  /** The most a shop may keep; null while the list is not there. */
  limits: ShopLimits | null
  failure: Failure | null
  busy: boolean
  tasks: ShopTasksModel
  copy: (text: string) => Promise<boolean>
  makePassword: () => string
}>()

const TITLES: Record<Exclude<ShopTask['kind'], 'handout'>, string> = {
  actions: ACTION_TEXTS.open,
  changePhone: TASK_TEXTS.phoneTitle,
  phoneChanged: TASK_TEXTS.phoneTitle,
  reset: TASK_TEXTS.resetTitle,
  lock: TASK_TEXTS.lockTitle,
  delete: TASK_TEXTS.deleteTitle,
}
const title = computed(() => {
  if (!props.task) return ''
  return props.task.kind === 'handout' ? props.task.title : TITLES[props.task.kind]
})
const shared = computed(() => ({
  failure: props.failure,
  busy: props.busy,
  onCancel: props.tasks.close,
  onTyping: props.tasks.forgetFailure,
}))
</script>

<template>
  <!-- One dialog for every step, so going from one to the next does not close and open it. -->
  <BaseSheet :open="task !== null" :title="title" :close-label="ADMIN_TEXTS.close" @close="tasks.close">
    <template v-if="task">
      <PasswordHandout
        v-if="task.kind === 'handout'"
        :phone="task.phone"
        :password="task.password"
        :copy="copy"
        @done="tasks.close"
      />
      <PhoneChanged
        v-else-if="task.kind === 'phoneChanged'"
        :phone="task.shop.phone"
        @reset="tasks.open({ kind: 'reset', shop: task.shop })"
        @done="tasks.close"
      />
      <ShopActions
        v-else-if="task.kind === 'actions'"
        :shop="task.shop"
        :limits="limits"
        :failure="failure"
        :busy="busy"
        @act="tasks.ask"
      />
      <LockShopForm v-else-if="task.kind === 'lock'" v-bind="shared" :shop="task.shop" @submit="tasks.lock" />
      <ResetPasswordForm
        v-else-if="task.kind === 'reset'"
        v-bind="shared"
        :shop="task.shop"
        :make-password="makePassword"
        @submit="tasks.reset"
      />
      <ChangePhoneForm
        v-else-if="task.kind === 'changePhone'"
        v-bind="shared"
        :shop="task.shop"
        @submit="tasks.changePhone"
      />
      <DeleteShopForm v-else v-bind="shared" :shop="task.shop" @submit="tasks.remove" />
    </template>
  </BaseSheet>
</template>
