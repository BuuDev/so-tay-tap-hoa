<script setup lang="ts">
import { onMounted, useTemplateRef } from 'vue'
import type { ShopLimits, ShopSummary } from '../../../../domain/account/shops'
import { BaseButton, NoticeBar } from '../../../shared/components'
import type { Failure } from '../../shared/problems'
import { ACTION_TEXTS, COLUMN_TEXTS, linesUsed, notesUsed, SHOPS_TEXTS } from '../shops.texts'
import type { ShopAction } from '../shopTask'
import UsageMeter from '../UsageMeter.vue'
import ShopIdentity from './ShopIdentity.vue'

defineProps<{ shop: ShopSummary; limits: ShopLimits | null; failure: Failure | null; busy: boolean }>()
const emit = defineEmits<{ act: [action: ShopAction, shop: ShopSummary] }>()

const first = useTemplateRef<InstanceType<typeof BaseButton>>('first')
onMounted(() => first.value?.focus())
</script>

<template>
  <ShopIdentity :shop="shop" />
  <NoticeBar v-if="shop.mismatch" tone="warning" :title="SHOPS_TEXTS.mismatch">
    {{ SHOPS_TEXTS.mismatchHint }}
  </NoticeBar>
  <div class="room">
    <p class="muted">{{ COLUMN_TEXTS.room }}</p>
    <template v-if="limits && shop.lineCount !== null && shop.noteBytes !== null">
      <UsageMeter :used="shop.lineCount" :limit="limits.lines" :text="linesUsed(shop.lineCount, limits.lines)" />
      <UsageMeter
        :used="shop.noteBytes"
        :limit="limits.noteBytes"
        :text="notesUsed(shop.noteBytes, limits.noteBytes)"
      />
    </template>
    <p v-else>{{ SHOPS_TEXTS.unknown }}</p>
  </div>
  <NoticeBar v-if="failure" tone="error" live>{{ failure.text }}</NoticeBar>
  <div class="choices">
    <BaseButton ref="first" :disabled="busy" @click="emit('act', 'reset', shop)">{{ ACTION_TEXTS.reset }}</BaseButton>
    <BaseButton :disabled="busy" @click="emit('act', 'changePhone', shop)">{{ ACTION_TEXTS.changePhone }}</BaseButton>
    <BaseButton :disabled="busy" @click="emit('act', shop.locked ? 'unlock' : 'lock', shop)">
      {{ shop.locked ? ACTION_TEXTS.unlock : ACTION_TEXTS.lock }}
    </BaseButton>
  </div>
  <!-- Apart from the others: what it does cannot be taken back. -->
  <div class="choices last">
    <BaseButton variant="danger-soft" :disabled="busy" @click="emit('act', 'delete', shop)">
      {{ ACTION_TEXTS.delete }}
    </BaseButton>
  </div>
</template>

<style scoped>
.room,
.choices {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-3);
}
.last {
  padding-top: var(--space-5);
  border-top: var(--border-thin) solid var(--line);
}
</style>
