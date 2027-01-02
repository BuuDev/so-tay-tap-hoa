<script setup lang="ts">
import { nextTick } from 'vue'
import { entries, openSignIn, today, todayDraft } from '../../../composition/shop'
import { formatVnd, type Entry } from '../../../domain/revenue'
import { BaseCard, StatRow } from '../../shared/components'
import { scrollMotion } from '../../shared/scrollMotion'
import { bookPlace, hasNoPhone, stuckChanges } from '../shared/bookPlace'
import { openPart } from '../shared/openPart'
import { leaveScreen } from '../shared/unfinished'
import SignedOutNotice from './SignedOutNotice.vue'
import TaxDueNotice from './TaxDueNotice.vue'
import { TODAY } from './today.texts'
import TodayEntries from './TodayEntries.vue'
import TodayForm from './TodayForm.vue'
import TodayHero from './TodayHero.vue'
import TodayNotices from './TodayNotices.vue'
import { useTodayNotices } from './useTodayNotices'
import { useTodayView } from './useTodayView'

const { date, editing, dayEntries, dayTotal, month, year, summary, monthTotal, pickDay } = useTodayView()
const { taxDue, backupDue, hasAccounts, suggestInstall, hideInstallHint, openTax } = useTodayNotices()

const signIn = () => leaveScreen(openSignIn)

async function startEdit(entry: Entry) {
  editing.value = entry
  // Safari gives up a smooth scroll when the page changes under it, as the form does.
  await nextTick()
  const form = document.getElementById('today-form')
  form?.scrollIntoView({ behavior: scrollMotion(form), block: 'start' })
}
</script>

<template>
  <div class="page">
    <TodayHero :today="today" />

    <div class="cols">
      <div class="stack">
        <TodayForm
          :date="date"
          :day="todayDraft.day"
          :editing="editing"
          :draft="todayDraft"
          @pick-day="pickDay"
          @done="editing = null"
        />
        <!-- Close to the amount box, not above it: writing the money down still comes first. -->
        <SignedOutNotice
          v-if="bookPlace === 'signed-out'"
          :no-phone="hasNoPhone"
          @sign-in="signIn"
          @open-backup="openPart('settings', 'backup')"
        />
      </div>
      <TaxDueNotice v-if="taxDue" class="tax-due" :due="taxDue" @open="openTax" />

      <div class="stack">
        <TodayEntries :day="todayDraft.day" :items="dayEntries" :total="dayTotal" @edit="startEdit" />
        <BaseCard class="sums">
          <StatRow :label="TODAY.month(month)" :value="formatVnd(monthTotal)" />
          <StatRow :label="TODAY.year(year)" :value="formatVnd(summary.total)" />
        </BaseCard>
        <TodayNotices
          :place="bookPlace"
          :no-phone="hasNoPhone"
          :suggest-install="suggestInstall"
          :has-entries="entries.length > 0"
          :stuck="stuckChanges"
          :backup-due="backupDue"
          :has-accounts="hasAccounts"
          @open="openPart('settings', $event)"
          @sign-in="signIn"
          @hide-install="hideInstallHint"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.sums {
  gap: var(--space-2);
}
/* After the amount box on a phone: all January long it would push the button that writes out of view. */
@media (min-width: 621px) {
  .tax-due {
    grid-column: 1 / -1;
    order: -1;
  }
}
</style>
