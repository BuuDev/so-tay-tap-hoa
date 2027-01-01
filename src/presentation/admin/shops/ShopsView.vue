<script setup lang="ts">
import { PhArrowsClockwise, PhStorefront } from '@phosphor-icons/vue'
import { useTemplateRef } from 'vue'
import { copyText, newPassword, type Admin } from '../../../composition/admin'
import { BaseButton, BaseCard, EmptyState, NoticeBar } from '../../shared/components'
import AdminNotice from '../shared/AdminNotice.vue'
import CreateShopCard from './CreateShopCard.vue'
import ShopDialogs from './dialogs/ShopDialogs.vue'
import ShopFinder from './ShopFinder.vue'
import ShopSort from './ShopSort.vue'
import { listTitle, sharedRoomUsed, SHOPS_TEXTS } from './shops.texts'
import ShopTable from './ShopTable.vue'
import UsageMeter from './UsageMeter.vue'
import { useKeptFocus } from './useKeptFocus'
import { useShopsView } from './useShopsView'

const props = defineProps<{
  admin: Admin
  /** The visit ended while working here; the login form shows why. Not an event: this is gone by then. */
  whenSignedOut: (why: string) => void
}>()

const { shops, limits, usage, incomplete, statsFailed } = props.admin
const { busy, notice, refresh, list, creating, tasks } = useShopsView(props.admin, props.whenSignedOut)
const { query, onlyLocked, sort, visible, sortBy, pickSort, turnSort } = list
const { phone, password, failure: createFailure } = creating
const { task, failure } = tasks

const listBox = useTemplateRef<HTMLElement>('listBox')
useKeptFocus(busy, () => task.value !== null, listBox)
</script>

<template>
  <CreateShopCard
    v-model:phone="phone"
    v-model:password="password"
    :busy="busy"
    :failure="createFailure"
    :make-password="newPassword"
    @submit="creating.create"
    @typing="creating.forgetFailure"
  />

  <div ref="listBox" class="list" tabindex="-1">
    <BaseCard :title="listTitle(shops.length)" :heading-level="2">
      <template #icon><PhStorefront weight="duotone" aria-hidden="true" /></template>
      <template #actions>
        <BaseButton size="sm" :disabled="busy" @click="refresh">
          <template #icon><PhArrowsClockwise weight="duotone" aria-hidden="true" /></template>
          {{ SHOPS_TEXTS.refresh }}
        </BaseButton>
      </template>

      <AdminNotice v-if="notice" :notice="notice" @close="notice = null" />
      <NoticeBar v-if="incomplete" tone="warning" live>{{ SHOPS_TEXTS.incomplete }}</NoticeBar>
      <NoticeBar v-if="statsFailed" tone="warning" live>{{ SHOPS_TEXTS.statsFailed }}</NoticeBar>
      <UsageMeter
        v-if="usage"
        class="shared-room"
        :used="usage.bytes"
        :limit="usage.limitBytes"
        :text="sharedRoomUsed(usage.bytes, usage.limitBytes)"
      />

      <EmptyState v-if="shops.length === 0" :text="SHOPS_TEXTS.none" />
      <template v-else>
        <ShopFinder
          v-model:query="query"
          v-model:only-locked="onlyLocked"
          :shown="visible.length"
          :total="shops.length"
        />
        <ShopSort :sort="sort" @pick="pickSort" @turn="turnSort" />
        <EmptyState v-if="visible.length === 0" :text="SHOPS_TEXTS.noMatch" />
        <ShopTable
          v-else
          :shops="visible"
          :limits="limits"
          :sort="sort"
          :stats-failed="statsFailed"
          :busy="busy"
          @sort="sortBy"
          @manage="tasks.manage"
        />
      </template>
    </BaseCard>
  </div>

  <ShopDialogs
    :task="task"
    :limits="limits"
    :failure="failure"
    :busy="busy"
    :tasks="tasks"
    :copy="copyText"
    :make-password="newPassword"
  />
</template>

<style scoped>
.list:focus {
  outline: none;
}
.shared-room {
  max-width: 24rem;
}
</style>
