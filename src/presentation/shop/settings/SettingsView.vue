<script setup lang="ts">
import { ListGroup, PageHeader } from '../../shared/components'
import { SCREENS } from '../app.texts'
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
    <PageHeader class="large-title" large :title="SCREENS.settings.title" />
    <div class="cols">
      <div class="stack">
        <AccountCard v-if="hasAccounts" />
        <FontScaleCard :scale="settings.fontScale" @choose="chooseFontScale" />
        <ReminderCard />
        <BackupCard v-if="!keptByAccount" :folded="false" />
      </div>

      <div class="stack">
        <ShopInfoForm :id="PARTS.shopDetails" class="part" :saved="settings" @save="saveShop" />
        <ListGroup>
          <InstallGuide v-if="!installed" :id="PARTS.installGuide" class="part" :carry="carry" />
          <TaxRulesForm :saved="settings" @save="saveRules" />
          <BackupCard v-if="keptByAccount" folded />
        </ListGroup>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* With the menu at the side the name of the screen is in view there already. */
@media (min-width: 900px) and (min-height: 501px) {
  .large-title {
    display: none;
  }
}
</style>
