<script setup lang="ts">
import { PhSignIn, PhSignOut, PhWarningCircle } from '@phosphor-icons/vue'
import { onMounted, ref } from 'vue'
import { admin } from '../../composition/admin'
import { explain } from './problems'
import ShopsPanel from './ShopsPanel.vue'

const signedInAs = admin?.email ?? ref<string | null>(null)
const email = ref('')
const password = ref('')
const busy = ref(admin !== null)
const starting = ref(admin !== null)
const problem = ref('')

async function attempt(work: () => Promise<void>) {
  busy.value = true
  problem.value = ''
  try {
    await work()
  } catch (error) {
    problem.value = explain(error)
  } finally {
    busy.value = false
  }
}

onMounted(async () => {
  if (admin) await attempt(admin.start)
  starting.value = false
})

async function signIn() {
  if (!admin || busy.value) return
  await attempt(() => admin!.signIn(email.value, password.value))
  if (signedInAs.value !== null) password.value = ''
}

async function signOut() {
  if (!admin || busy.value) return
  await attempt(admin.signOut)
}
</script>

<template>
  <div class="admin">
    <header class="row between wrap">
      <h1 class="page-title">Quản trị sổ doanh thu</h1>
      <div v-if="signedInAs !== null" class="row">
        <span class="muted small">{{ signedInAs }}</span>
        <button type="button" class="btn btn-sm" :disabled="busy" @click="signOut">
          <PhSignOut weight="duotone" />
          Đăng xuất
        </button>
      </div>
    </header>

    <div v-if="!admin" class="notice">
      <PhWarningCircle weight="duotone" />
      <div>
        Trang này chưa được cấu hình: bản build thiếu <code>VITE_SUPABASE_URL</code> hoặc
        <code>VITE_SUPABASE_ANON_KEY</code>.
      </div>
    </div>

    <p v-else-if="starting" class="muted" role="status">Đang mở…</p>

    <template v-else-if="signedInAs !== null">
      <p v-if="problem" class="notice danger" role="alert">{{ problem }}</p>
      <ShopsPanel :admin="admin" :when-signed-out="(why) => (problem = why)" />
    </template>

    <form v-else class="card login" @submit.prevent="signIn">
      <h2 class="card-title">Đăng nhập</h2>
      <label class="field" for="admin-email">
        Email
        <input id="admin-email" v-model="email" class="input" type="email" autocomplete="username" required />
      </label>
      <label class="field" for="admin-password">
        Mật khẩu
        <input
          id="admin-password"
          v-model="password"
          class="input"
          type="password"
          autocomplete="current-password"
          required
        />
      </label>
      <p v-if="problem" class="notice danger" role="alert">{{ problem }}</p>
      <button type="submit" class="btn btn-primary" :disabled="busy">
        <PhSignIn weight="duotone" />
        {{ busy ? 'Đang làm…' : 'Đăng nhập' }}
      </button>
    </form>
  </div>
</template>

<style>
/* Made for a computer, so smaller than the shop's app; "html" makes it win over style.css. */
html:root {
  font-size: 16px;
}
</style>

<style scoped>
.admin {
  display: grid;
  gap: 1.2rem;
  max-width: 80rem;
  margin: 0 auto;
  padding: 1.5rem;
}
.login {
  width: min(26rem, 100%);
}
</style>
