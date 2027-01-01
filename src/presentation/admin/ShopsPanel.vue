<script setup lang="ts">
import { PhArrowsClockwise, PhCopy, PhDiceFive, PhStorefront, PhUserPlus } from '@phosphor-icons/vue'
import { ref, watch } from 'vue'
import { newPassword, type Admin } from '../../composition/admin'
import { copyText } from '../../composition/device'
import type { ShopSummary } from '../../domain/account/shops'
import BaseSheet from '../components/BaseSheet.vue'
import { explain } from './problems'

const props = defineProps<{
  admin: Admin
  /** The visit ended while working here; the login form takes over and shows why. Not an event: this is gone by then. */
  whenSignedOut: (why: string) => void
}>()

const { shops, incomplete, statsFailed, reloadProblem } = props.admin
const busy = ref(false)
const problem = ref('')
const said = ref('')

function fail(error: unknown): string {
  const why = explain(error)
  if (props.admin.email.value === null) props.whenSignedOut(why)
  return why
}

/**
 * Runs one action and returns the words for what went wrong, or '' when it worked. A change that went
 * through but left an old list on the screen did work; the list says so itself.
 */
async function attempt(work: () => Promise<void>): Promise<string> {
  if (busy.value) return ''
  busy.value = true
  problem.value = ''
  said.value = ''
  createProblem.value = ''
  try {
    await work()
    if (reloadProblem.value !== null) {
      problem.value = `Đã làm xong, nhưng chưa tải lại được danh sách. ${fail(reloadProblem.value)}`
    }
    return ''
  } catch (error) {
    return fail(error)
  } finally {
    busy.value = false
  }
}

async function refresh() {
  const why = await attempt(props.admin.refresh)
  if (why) problem.value = why
}

// ----- What to hand to the shop's owner -----

const handout = ref<{ phone: string; password: string; what: string } | null>(null)
const copied = ref('')

function show(phone: string, password: string, what: string) {
  handout.value = { phone, password, what }
  copied.value = ''
}

async function copyHandout() {
  if (!handout.value) return
  const { phone, password } = handout.value
  const ok = await copyText(`Số điện thoại: ${phone}\nMật khẩu: ${password}`)
  copied.value = ok ? 'Đã chép.' : 'Máy không cho chép. Hãy bôi đen rồi chép tay.'
}

// ----- Creating an account -----

const phone = ref('')
const password = ref('')
const createProblem = ref('')
watch([phone, password], () => (createProblem.value = ''))

async function create() {
  createProblem.value = await attempt(async () => {
    const made = await props.admin.createShop(phone.value, password.value)
    show(made, password.value, 'Đã tạo tài khoản')
    phone.value = ''
    password.value = ''
  })
}

// ----- One shop: a new password, locking, unlocking -----

const asked = ref<{ what: 'reset' | 'lock'; shop: ShopSummary } | null>(null)
const resetTo = ref('')
const askProblem = ref('')

/** What to call a shop: its number, never the name alone, which the shop picks for itself. */
const numberOf = (shop: ShopSummary) => shop.phone || `chưa rõ số (mã ${shop.id.slice(0, 8)})`

function ask(what: 'reset' | 'lock', shop: ShopSummary) {
  asked.value = { what, shop }
  resetTo.value = what === 'reset' ? newPassword() : ''
  askProblem.value = ''
  createProblem.value = ''
}

async function confirm() {
  if (!asked.value) return
  const { what, shop } = asked.value
  askProblem.value = await attempt(async () => {
    if (what === 'reset') {
      await props.admin.resetPassword(shop.id, resetTo.value)
      show(numberOf(shop), resetTo.value, 'Đã đặt lại mật khẩu')
    } else {
      await props.admin.setLocked(shop.id, true)
      said.value = `Đã khoá tài khoản ${numberOf(shop)}.`
    }
    asked.value = null
  })
}

async function unlock(shop: ShopSummary) {
  const why = await attempt(async () => {
    await props.admin.setLocked(shop.id, false)
    said.value = `Đã mở khoá tài khoản ${numberOf(shop)}.`
  })
  if (why) problem.value = why
}

const format = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
const time = (at: string | null) => (at ? format.format(new Date(at)) : 'Chưa có')
</script>

<template>
  <div v-if="handout" class="notice ok" role="status">
    <div class="handout">
      <strong>{{ handout.what }}. Chép lại để đưa cho chủ tiệm, đóng khung này là không xem lại được.</strong>
      <p>
        Số điện thoại: <code>{{ handout.phone }}</code>
      </p>
      <p>
        Mật khẩu: <code>{{ handout.password }}</code>
      </p>
      <div class="row wrap">
        <button type="button" class="btn btn-sm" @click="copyHandout">
          <PhCopy weight="duotone" />
          Chép
        </button>
        <button type="button" class="btn btn-sm" @click="handout = null">Đã chép xong, đóng</button>
        <span v-if="copied" class="small">{{ copied }}</span>
      </div>
    </div>
  </div>

  <form class="card" @submit.prevent="create">
    <h2 class="card-title">
      <PhUserPlus weight="duotone" />
      Tạo tài khoản cho tiệm
    </h2>
    <div class="row wrap create">
      <label class="field grow" for="new-phone">
        Số điện thoại
        <input
          id="new-phone"
          v-model="phone"
          class="input"
          type="tel"
          maxlength="20"
          autocomplete="off"
          placeholder="0912 345 678"
        />
      </label>
      <label class="field grow" for="new-password">
        Mật khẩu ban đầu
        <input
          id="new-password"
          v-model="password"
          class="input"
          type="text"
          maxlength="72"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
        />
      </label>
      <button type="button" class="btn" @click="password = newPassword()">
        <PhDiceFive weight="duotone" />
        Sinh mật khẩu
      </button>
      <button type="submit" class="btn btn-primary" :disabled="busy">Tạo tài khoản</button>
    </div>
    <p v-if="createProblem" class="notice danger" role="alert">{{ createProblem }}</p>
  </form>

  <section class="card">
    <div class="row between wrap">
      <h2 class="card-title">
        <PhStorefront weight="duotone" />
        Các tiệm ({{ shops.length }})
      </h2>
      <button type="button" class="btn btn-sm" :disabled="busy" @click="refresh">
        <PhArrowsClockwise weight="duotone" />
        Làm mới
      </button>
    </div>
    <p v-if="problem" class="notice danger" role="alert">{{ problem }}</p>
    <p v-else-if="said" class="notice ok" role="status">{{ said }}</p>
    <p v-if="incomplete" class="notice" role="status">Danh sách chưa tải đủ, còn thiếu một số tiệm. Hãy bấm Làm mới.</p>
    <p v-if="statsFailed" class="notice" role="status">
      Chưa tải được tên tiệm, số khoản và lần cất gần nhất. Các việc khác vẫn làm được.
    </p>
    <p v-if="shops.length === 0" class="muted">Chưa có tiệm nào.</p>
    <div v-else class="scroll">
      <table>
        <thead>
          <tr>
            <th scope="col">Số điện thoại</th>
            <th scope="col">Tên tiệm</th>
            <th scope="col">Ngày tạo</th>
            <th scope="col">Đăng nhập gần nhất</th>
            <th scope="col" class="number">Số khoản đã cất</th>
            <th scope="col">Cất gần nhất</th>
            <th scope="col">Việc</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="shop in shops" :key="shop.id">
            <td>
              <template v-if="shop.phone">{{ shop.phone }}</template>
              <span v-else class="muted">{{ numberOf(shop) }}</span>
              <span v-if="shop.mismatch" class="badge warn">Email tài khoản đã bị đổi</span>
              <span v-if="shop.locked" class="badge warn">Đang khoá</span>
            </td>
            <td>
              <template v-if="shop.shopName">{{ shop.shopName }}</template>
              <span v-else class="muted">{{ statsFailed ? 'Chưa rõ' : 'Chưa đặt tên' }}</span>
            </td>
            <td>{{ time(shop.createdAt) }}</td>
            <td>{{ time(shop.lastSignInAt) }}</td>
            <td class="number">{{ shop.entryCount ?? 'Chưa rõ' }}</td>
            <td>{{ statsFailed ? 'Chưa rõ' : time(shop.lastSyncedAt) }}</td>
            <td>
              <div class="row">
                <button type="button" class="btn btn-sm" :disabled="busy" @click="ask('reset', shop)">
                  Đặt lại mật khẩu
                </button>
                <button v-if="shop.locked" type="button" class="btn btn-sm" :disabled="busy" @click="unlock(shop)">
                  Mở khoá
                </button>
                <button v-else type="button" class="btn btn-sm btn-danger" :disabled="busy" @click="ask('lock', shop)">
                  Khoá
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <BaseSheet
    :open="asked !== null"
    :title="asked?.what === 'lock' ? 'Khoá tài khoản này?' : 'Đặt lại mật khẩu'"
    @close="asked = null"
  >
    <form v-if="asked" class="stack" @submit.prevent="confirm">
      <div>
        <p>
          Số điện thoại: <strong>{{ numberOf(asked.shop) }}</strong>
        </p>
        <p v-if="asked.shop.shopName" class="muted small shop-name">Tên do tiệm tự đặt: {{ asked.shop.shopName }}</p>
      </div>
      <p v-if="asked.what === 'lock'">
        Tài khoản này sẽ không đăng nhập và không cất sổ lên mạng được nữa, cho tới khi mở khoá. Sổ đã cất vẫn còn
        nguyên.
      </p>
      <template v-else>
        <p>Mật khẩu cũ của tài khoản này sẽ không dùng được nữa.</p>
        <label class="field" for="reset-password">
          Mật khẩu mới
          <input
            id="reset-password"
            v-model="resetTo"
            class="input"
            type="text"
            maxlength="72"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
          />
        </label>
        <button type="button" class="btn" @click="resetTo = newPassword()">
          <PhDiceFive weight="duotone" />
          Sinh mật khẩu khác
        </button>
      </template>
      <p v-if="askProblem" class="notice danger" role="alert">{{ askProblem }}</p>
      <div class="row">
        <button type="button" class="btn grow" @click="asked = null">Không</button>
        <button
          type="submit"
          :class="['btn grow', asked.what === 'lock' ? 'btn-danger-solid' : 'btn-primary']"
          :disabled="busy"
        >
          {{ asked.what === 'lock' ? 'Khoá' : 'Đặt lại' }}
        </button>
      </div>
    </form>
  </BaseSheet>
</template>

<style scoped>
.handout {
  display: grid;
  gap: 0.4rem;
}
.handout code {
  font-size: 1.2rem;
  font-weight: 700;
  user-select: all;
}
.shop-name {
  overflow-wrap: anywhere;
}
.create {
  align-items: end;
}
.create .field {
  min-width: 14rem;
}
.scroll {
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;
}
th,
td {
  padding: 0.6rem 0.7rem;
  border-top: 1px solid var(--line);
  text-align: left;
  white-space: nowrap;
}
td:nth-child(2) {
  white-space: normal;
  overflow-wrap: anywhere;
}
/* On a narrow window the titles and the "locked" badge wrap, so the buttons at the end stay in view. */
th,
td:first-child {
  white-space: normal;
}
thead th {
  border-top: 0;
  color: var(--muted);
  font-weight: 600;
}
.number {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
</style>
