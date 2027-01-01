<script setup lang="ts">
import {
  PhDeviceMobile,
  PhLockKey,
  PhNotePencil,
  PhPaperPlaneTilt,
  PhReceipt,
} from '@phosphor-icons/vue'
import { computed, nextTick, ref, watch } from 'vue'
import cartImage from '../assets/shopping_cart_3d.png'
import storeImage from '../assets/convenience_store_3d.png'
import EntryForm from '../components/EntryForm.vue'
import EntryList from '../components/EntryList.vue'
import { addDays, displayDate, formatVnd, longDate, summarizeYear, type Entry } from '../../domain/revenue'
import { daysBetween, declarationDeadline, reportingYear } from '../../domain/tax'
import { isUninstalledOnIphone } from '../../composition/device'
import {
  entries,
  notify,
  settings,
  today,
  todayDraft,
  updateSettings,
  view,
  viewMonth,
  viewYear,
} from '../../composition/store'
import { sync } from '../../composition/sync'

// Typing survives a look at another screen; with nothing typed, the form opens afresh on today.
if (todayDraft.amount === 0 && todayDraft.note === '') {
  todayDraft.day = 'today'
  todayDraft.method = 'cash'
}
const date = computed(() => (todayDraft.day === 'today' ? today.value : addDays(today.value, -1)))
const editing = ref<Entry | null>(null)
watch(date, () => (editing.value = null))

const dayEntries = computed(() => entries.value.filter((e) => e.date === date.value && e.scope !== 'month'))
const dayTotal = computed(() => dayEntries.value.reduce((sum, e) => sum + e.amount, 0))

const year = computed(() => Number(today.value.slice(0, 4)))
const summary = computed(() => summarizeYear(entries.value, year.value))
const monthTotal = computed(() => summary.value.months[Number(today.value.slice(5, 7)) - 1]?.total ?? 0)

/** In January the revenue of the year just ended is due; remind until it is ticked off in the guide. */
const due = computed(() => {
  const target = reportingYear(today.value)
  if (target === year.value) return null
  const steps = settings.taxSteps[String(target)] ?? []
  if (steps.includes('done')) return null
  return { year: target, days: daysBetween(today.value, declarationDeadline(target)) }
})

// The book belongs to an account but nobody is signed in: it is quietly no longer being put online.
const signedOut = computed(() => sync?.status.value === 'signed-out')
const locked = computed(() => sync?.status.value === 'locked')
const hasAccount = computed(() => sync !== null && sync.account.value !== null)

const backupDue = computed(() => {
  // Signed in or out, most of the book is on the account, so "only on this device" would be untrue.
  if (hasAccount.value) return false
  if (entries.value.length === 0) return false
  return settings.lastBackup === '' || daysBetween(settings.lastBackup, today.value) >= 30
})

const suggestInstall = computed(() => isUninstalledOnIphone() && !settings.installHintHidden)

function hideInstallHint() {
  if (!updateSettings({ installHintHidden: true })) return
  notify('ok', 'Khi cần, vào Cài đặt, xem phần Đưa sổ ra màn hình chính.')
}

async function openInstallGuide() {
  view.value = 'settings'
  await nextTick()
  document.getElementById('install-guide')?.scrollIntoView({ block: 'start' })
}

function openTax() {
  if (due.value) viewYear.value = due.value.year
  view.value = 'tax'
}

function otherDay() {
  viewMonth.value = today.value.slice(0, 7)
  view.value = 'month'
}

function startEdit(entry: Entry) {
  editing.value = entry
  document.getElementById('today-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="page">
    <section class="hero">
      <img :src="storeImage" alt="" />
      <div>
        <p class="hero-date">{{ longDate(today) }}</p>
        <h2 class="page-title">Hôm nay bán được bao nhiêu?</h2>
      </div>
    </section>

    <!-- Kept short on purpose: in January it must not push the amount box under the tab bar. -->
    <div v-if="due" class="notice tax-due">
      <strong v-if="due.days >= 0">Còn {{ due.days }} ngày báo thuế năm {{ due.year }}</strong>
      <strong v-else>Đã quá hạn báo thuế năm {{ due.year }}</strong>
      <span class="small">Hạn {{ displayDate(declarationDeadline(due.year)) }}</span>
      <button type="button" class="btn btn-sm" @click="openTax">Xem cách báo</button>
    </div>

    <div class="cols">
      <section id="today-form" class="card">
        <h3 class="card-title">
          <PhNotePencil weight="duotone" />
          {{ editing ? 'Sửa khoản đã ghi' : 'Ghi tiền bán hàng' }}
        </h3>
        <div class="seg">
          <button
            type="button"
            class="seg-btn"
            :aria-pressed="todayDraft.day === 'yesterday'"
            @click="todayDraft.day = 'yesterday'"
          >
            Hôm qua
          </button>
          <button
            type="button"
            class="seg-btn"
            :aria-pressed="todayDraft.day === 'today'"
            @click="todayDraft.day = 'today'"
          >
            Hôm nay
          </button>
          <button type="button" class="seg-btn" aria-pressed="false" @click="otherDay">
            Ngày khác
          </button>
        </div>
        <p class="muted small">Đang ghi cho {{ longDate(date).toLowerCase() }}.</p>
        <EntryForm
          :date="date"
          :editing="editing"
          id-prefix="today"
          :draft="todayDraft"
          @saved="editing = null"
          @cancel="editing = null"
        />
      </section>

      <div class="stack">
        <section class="card">
          <div class="row between">
            <h3 class="card-title">
              <PhReceipt weight="duotone" />
              {{ todayDraft.day === 'today' ? 'Đã ghi hôm nay' : 'Đã ghi hôm qua' }}
            </h3>
            <span class="money">{{ formatVnd(dayTotal) }}</span>
          </div>
          <EntryList v-if="dayEntries.length > 0" :items="dayEntries" @edit="startEdit" />
          <div v-else class="empty">
            <img :src="cartImage" alt="" />
            <p>Chưa ghi khoản nào cho ngày này.</p>
          </div>
        </section>

        <section class="stats">
          <div class="stat">
            <span>Tháng {{ Number(today.slice(5, 7)) }}</span>
            <strong>{{ formatVnd(monthTotal) }}</strong>
          </div>
          <div class="stat">
            <span>Cả năm {{ year }}</span>
            <strong>{{ formatVnd(summary.total) }}</strong>
          </div>
        </section>

        <div v-if="signedOut" class="notice">
          <PhPaperPlaneTilt weight="duotone" />
          <div>
            <strong>Sổ chưa được cất lên mạng</strong>
            <p class="small">Máy này đã đăng xuất. Vẫn ghi sổ được, nhưng phải đăng nhập lại thì sổ mới được cất.</p>
            <button type="button" class="btn btn-sm" @click="view = 'settings'">Đăng nhập lại</button>
          </div>
        </div>

        <div v-if="locked" class="notice">
          <PhLockKey weight="duotone" />
          <div>Tài khoản đang bị khoá nên sổ chưa được cất lên mạng. Hãy hỏi người cài ứng dụng.</div>
        </div>

        <div v-if="suggestInstall" class="notice info">
          <PhDeviceMobile weight="duotone" />
          <div>
            <p>Thêm sổ ra màn hình chính để lần sau chạm một cái là mở.</p>
            <p v-if="entries.length > 0">
              Sổ đã ghi ở đây không tự sang theo. Hãy xem cách mang sổ sang trước.
            </p>
            <div class="row wrap install-actions">
              <button type="button" class="btn btn-sm" @click="openInstallGuide">Chỉ cách thêm</button>
              <button type="button" class="btn btn-sm" @click="hideInstallHint">Không cần</button>
            </div>
          </div>
        </div>

        <div v-if="backupDue" class="notice info">
          <PhPaperPlaneTilt weight="duotone" />
          <div>
            <strong>Đã lâu chưa gửi sổ đi cất</strong>
            <p class="small">Sổ chỉ nằm trong máy này. Gửi một bản cho con giữ để lỡ hỏng máy không mất.</p>
            <button type="button" class="btn btn-sm" @click="view = 'settings'">Mở phần gửi sổ</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tax-due {
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.2rem 0.5rem;
  padding: 0.5rem 0.7rem;
}
.tax-due strong {
  flex: 1 0 100%;
  font-size: 0.94rem;
}
.tax-due .btn {
  margin-top: 0;
}
.install-actions {
  gap: 0 0.5rem;
}
.install-actions .btn {
  padding-inline: 0.6rem;
}
.hero {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}
.hero img {
  width: clamp(3.4rem, 18vw, 5rem);
  height: auto;
  flex: none;
}
.hero .page-title {
  font-size: clamp(1.15rem, 5.6vw, 1.45rem);
}
.hero-date {
  font-weight: 600;
  color: var(--accent);
}
</style>
