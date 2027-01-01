<script setup lang="ts">
import type { ShopSummary } from '../../../../domain/account/shops'
import { identityLabel, identityOf, ownName } from '../shops.texts'

defineProps<{ shop: ShopSummary }>()
</script>

<template>
  <div class="identity">
    <p>
      {{ identityLabel(shop) }} <strong>{{ identityOf(shop) }}</strong>
    </p>
    <p v-if="shop.shopName" class="muted small">{{ ownName(shop) }}</p>
  </div>
</template>

<style scoped>
.identity {
  overflow-wrap: anywhere;
}
</style>
