<script setup lang="ts">
import { isNearlyFull } from '../../../domain/account/shopList'
import type { ShopLimits, ShopSummary } from '../../../domain/account/shops'
import { formatNumber } from '../../../domain/shared/money'
import { BaseButton, StatusBadge } from '../../shared/components'
import {
  ACTION_TEXTS,
  actionsFor,
  COLUMN_TEXTS,
  linesUsed,
  moment,
  notesUsed,
  numberOf,
  SHOPS_TEXTS,
} from './shops.texts'
import UsageMeter from './UsageMeter.vue'

defineProps<{ shop: ShopSummary; limits: ShopLimits | null; statsFailed: boolean; busy: boolean }>()
const emit = defineEmits<{ manage: [] }>()
</script>

<template>
  <tr role="row">
    <td role="cell" class="phone" :data-label="COLUMN_TEXTS.phone">
      <span :class="shop.phone ? 'number' : 'muted'">{{ numberOf(shop) }}</span>
    </td>
    <td role="cell" class="name" :data-label="COLUMN_TEXTS.shopName">
      <template v-if="shop.shopName">{{ shop.shopName }}</template>
      <span v-else class="muted">{{ statsFailed ? SHOPS_TEXTS.unknown : SHOPS_TEXTS.unnamed }}</span>
    </td>
    <td role="cell" class="status" :data-label="COLUMN_TEXTS.status">
      <div class="badges">
        <StatusBadge v-if="shop.locked" tone="warning" nowrap>{{ SHOPS_TEXTS.locked }}</StatusBadge>
        <StatusBadge v-if="shop.mismatch" tone="warning">{{ SHOPS_TEXTS.mismatch }}</StatusBadge>
        <StatusBadge v-if="!shop.locked && !shop.mismatch" tone="ok" nowrap>{{ SHOPS_TEXTS.inUse }}</StatusBadge>
      </div>
    </td>
    <td role="cell" :data-label="COLUMN_TEXTS.createdAt">{{ moment(shop.createdAt) }}</td>
    <td role="cell" :data-label="COLUMN_TEXTS.lastSignInAt">{{ moment(shop.lastSignInAt) }}</td>
    <td role="cell" :data-label="COLUMN_TEXTS.lastSyncedAt">
      {{ statsFailed ? SHOPS_TEXTS.unknown : moment(shop.lastSyncedAt) }}
    </td>
    <td role="cell" class="number" :data-label="COLUMN_TEXTS.entryCount">
      {{ shop.entryCount === null ? SHOPS_TEXTS.unknown : formatNumber(shop.entryCount) }}
    </td>
    <td role="cell" class="room" :data-label="COLUMN_TEXTS.room">
      <div v-if="limits && shop.lineCount !== null && shop.noteBytes !== null" class="meters">
        <UsageMeter :used="shop.lineCount" :limit="limits.lines" :text="linesUsed(shop.lineCount, limits.lines)" />
        <!-- Seldom what runs out, so it takes room here only then; the figures are always behind the button. -->
        <UsageMeter
          v-if="isNearlyFull(shop.noteBytes, limits.noteBytes)"
          :used="shop.noteBytes"
          :limit="limits.noteBytes"
          :text="notesUsed(shop.noteBytes, limits.noteBytes)"
        />
      </div>
      <template v-else>{{ SHOPS_TEXTS.unknown }}</template>
    </td>
    <td role="cell" class="actions" :data-label="COLUMN_TEXTS.actions">
      <BaseButton
        class="open"
        size="sm"
        :disabled="busy"
        :aria-label="actionsFor(shop)"
        aria-haspopup="dialog"
        @click="emit('manage')"
      >
        {{ ACTION_TEXTS.open }}
      </BaseButton>
    </td>
  </tr>
</template>

<style scoped src="./shopRow.css"></style>
