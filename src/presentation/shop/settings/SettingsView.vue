<script setup lang="ts">
import { PARTS } from '../shared/openPart'
import AccountCard from './account/AccountCard.vue'
import BackupCard from './backup/BackupCard.vue'
import FontScaleCard from './FontScaleCard.vue'
import InstallGuide from './InstallGuide.vue'
import ReminderCard from './ReminderCard.vue'
import ShopInfoForm from './ShopInfoForm.vue'
import TaxRulesForm from './TaxRulesForm.vue'
import { useSettingsView } from './useSettingsView'

const { settings, hasAccounts, installed, keptByAccount, carry, chooseFontScale, saveShop, saveRules } =
  useSettingsView()
</script>

<template>
  <div class="page">
    <div class="cols">
      <div class="stack">
        <AccountCard v-if="hasAccounts" />
        <FontScaleCard :scale="settings.fontScale" @choose="chooseFontScale" />
        <ReminderCard />
        <BackupCard v-if="!keptByAccount" :folded="false" />
      </div>

      <div class="stack">
        <ShopInfoForm :id="PARTS.shopDetails" class="part" :saved="settings" @save="saveShop" />
        <InstallGuide v-if="!installed" :id="PARTS.installGuide" class="part" :carry="carry" />
        <TaxRulesForm :saved="settings" @save="saveRules" />
        <BackupCard v-if="keptByAccount" folded />
      </div>
    </div>
  </div>
</template>
