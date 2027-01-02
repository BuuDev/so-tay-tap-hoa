<script setup lang="ts">
import { PhFloppyDisk, PhStorefront } from '@phosphor-icons/vue'
import { BaseButton, BaseCard, BaseField, LongTextInput, TextInput } from '../../shared/components'
import { SHOP_TEXTS } from './settings.texts'
import { useShopInfo, type ShopInfo } from './useShopInfo'

const props = defineProps<{ saved: ShopInfo }>()
const emit = defineEmits<{ save: [info: ShopInfo] }>()

const { draft, trimmed } = useShopInfo(() => props.saved)
</script>

<template>
  <BaseCard as="form" :title="SHOP_TEXTS.title" @submit.prevent="emit('save', trimmed())">
    <template #icon><PhStorefront weight="duotone" aria-hidden="true" /></template>
    <p class="muted small">{{ SHOP_TEXTS.hint }}</p>
    <BaseField id="shop-name" v-slot="{ control }" :label="SHOP_TEXTS.shopName" :hint="SHOP_TEXTS.shopNameHint">
      <LongTextInput v-model="draft.shopName" v-bind="control" maxlength="120" />
    </BaseField>
    <BaseField id="owner-name" v-slot="{ control }" :label="SHOP_TEXTS.ownerName">
      <TextInput v-model="draft.ownerName" v-bind="control" maxlength="120" />
    </BaseField>
    <BaseField id="tax-code" v-slot="{ control }" :label="SHOP_TEXTS.taxCode">
      <TextInput v-model="draft.taxCode" v-bind="control" inputmode="numeric" maxlength="20" autocomplete="off" />
    </BaseField>
    <BaseField id="address" v-slot="{ control }" :label="SHOP_TEXTS.address">
      <LongTextInput v-model="draft.address" v-bind="control" maxlength="200" />
    </BaseField>
    <BaseButton type="submit" variant="primary">
      <template #icon><PhFloppyDisk weight="duotone" aria-hidden="true" /></template>
      {{ SHOP_TEXTS.save }}
    </BaseButton>
  </BaseCard>
</template>
