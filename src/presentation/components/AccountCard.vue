<script setup lang="ts">
import { PhArrowsClockwise, PhCloudCheck, PhCloudSlash, PhSignIn, PhSignOut, PhUserCircle } from '@phosphor-icons/vue'
import { computed, ref } from 'vue'
import { isPhone } from '../../domain/account/account'
import { ask, notify } from '../../composition/store'
import { AuthError, sync, type EnterResult } from '../../composition/sync'

// Shown only when the app was built with an account service; `sync` is not null in here.
const account = computed(() => sync?.account.value ?? null)
const status = computed(() => sync?.status.value ?? 'none')
const waiting = computed(() => sync?.pendingCount.value ?? 0)
const signedIn = computed(() => account.value !== null && status.value !== 'signed-out')

const phone = ref(account.value?.phone ?? '')
const password = ref('')
const showPassword = ref(false)
const busy = ref(false)
const problem = ref('')

function clearForm() {
  password.value = ''
  showPassword.value = false
  problem.value = ''
}

const PROBLEMS = {
  wrong: 'Số điện thoại hoặc mật khẩu chưa đúng. Hãy gõ lại.',
  locked: 'Tài khoản này đang bị khoá. Hãy hỏi người cài ứng dụng. Sổ trên máy vẫn còn và vẫn ghi được.',
  network: 'Chưa vào được mạng. Hãy xem lại Wi-Fi hoặc 4G rồi bấm lại.',
  other:
    'Chưa làm được. Đợi vài phút rồi bấm lại. Nếu vẫn không được, nhờ người cài ứng dụng xem giúp. Sổ trên máy không mất.',
} as const

/** What to tell the person when signing in went through but this device did not take the account's book. */
const NOT_ENTERED: Record<Exclude<EnterResult, 'ok' | 'unsent'>, string> = {
  declined: 'Sổ trên máy vẫn giữ nguyên. Khi muốn cất lên mạng, bấm Đăng nhập.',
  unreachable: 'Chưa lấy được sổ từ mạng. Hãy xem lại Wi-Fi hoặc 4G rồi bấm Đăng nhập.',
  unsaved: 'Máy không lưu được sổ, có thể bộ nhớ đã đầy. Hãy xoá bớt ảnh hoặc video rồi bấm Đăng nhập.',
}

async function submit() {
  if (!sync || busy.value) return
  problem.value = ''
  if (!isPhone(phone.value)) {
    problem.value = 'Số điện thoại cần đủ 10 số, bắt đầu bằng số 0. Hãy xem lại và gõ cho đủ.'
    return
  }
  if (password.value === '') {
    problem.value = 'Hãy gõ mật khẩu.'
    return
  }
  busy.value = true
  try {
    let result = await sync.signIn(phone.value, password.value)
    if (result === 'unsent') {
      const old = account.value?.phone ?? ''
      const go = await ask({
        title: 'Sổ cũ còn chỗ chưa cất lên mạng',
        text: `Máy này còn ${waiting.value} chỗ mới ghi của số điện thoại ${old} chưa cất lên mạng. Tốt nhất là bấm Không, đăng nhập lại số ${old} để cất xong rồi mới đổi. Nếu đã quên mật khẩu của số ${old}, hãy bấm Không rồi dùng nút "Gửi sổ cho con" trước. Đổi ngay bây giờ thì những chỗ chưa cất sẽ mất hẳn.`,
        yes: 'Vẫn đổi, chịu mất',
        danger: true,
      })
      if (!go) {
        problem.value = `Chưa đổi sổ. Hãy đăng nhập lại số điện thoại ${old} để cất xong sổ cũ.`
        phone.value = old
        password.value = ''
        return
      }
      result = await sync.signIn(phone.value, password.value, true)
    }
    if (result === 'ok') {
      notify('ok', 'Đã đăng nhập. Sổ sẽ tự cất lên mạng.')
      clearForm()
      return
    }
    showPassword.value = false
    problem.value = NOT_ENTERED[result === 'unsent' ? 'declined' : result]
  } catch (error) {
    console.error(error)
    // 'taken' belongs to creating an account, which this screen does not do.
    problem.value = PROBLEMS[error instanceof AuthError && error.problem !== 'taken' ? error.problem : 'other']
  } finally {
    busy.value = false
  }
}

async function sendNow() {
  if (!sync) return
  await sync.run()
  if (sync.status.value === 'synced') notify('ok', 'Đã cất lên mạng.')
  else if (sync.status.value === 'waiting') {
    notify('error', 'Chưa cất được. Sổ vẫn nằm trên máy, có mạng máy sẽ tự cất.')
  } else if (sync.status.value === 'locked') notify('error', PROBLEMS.locked)
}

async function signOut() {
  if (!sync || busy.value) return
  const yes = await ask(
    waiting.value > 0
      ? {
          title: 'Còn chỗ chưa cất lên mạng',
          text: `Còn ${waiting.value} chỗ mới ghi chưa cất lên mạng. Đăng xuất thì chúng vẫn nằm trên máy, đăng nhập lại mới được cất. Muốn đăng nhập lại phải nhớ mật khẩu.`,
          yes: 'Vẫn đăng xuất',
          danger: true,
        }
      : {
          title: 'Đăng xuất khỏi máy này?',
          text: 'Sổ vẫn nằm trên máy này, nhưng những gì ghi thêm sẽ không được cất lên mạng cho tới khi đăng nhập lại. Muốn đăng nhập lại phải nhớ mật khẩu.',
          yes: 'Đăng xuất',
        },
  )
  if (!yes) return
  busy.value = true
  try {
    await sync.signOut()
    phone.value = account.value?.phone ?? ''
    clearForm()
    notify('ok', 'Đã đăng xuất. Sổ vẫn nằm trên máy này.')
  } catch (error) {
    console.error(error)
    notify('error', 'Chưa đăng xuất được. Hãy thử lại.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="card">
    <h3 class="card-title">
      <PhUserCircle weight="duotone" />
      Tài khoản
    </h3>

    <template v-if="signedIn && account">
      <p>
        Đang dùng số điện thoại <strong>{{ account.phone }}</strong>
      </p>
      <p v-if="status === 'synced'" class="badge ok state" role="status">
        <PhCloudCheck weight="duotone" />
        Sổ đã được cất lên mạng
      </p>
      <p v-else-if="status === 'syncing'" class="badge state" role="status">
        <PhArrowsClockwise weight="duotone" />
        Đang cất sổ lên mạng…
      </p>
      <template v-else>
        <p class="badge warn state" role="status">
          <PhCloudSlash weight="duotone" />
          {{ waiting > 0 ? `Còn ${waiting} chỗ mới ghi chưa cất lên mạng` : 'Chưa cất lên mạng được' }}
        </p>
        <p v-if="status === 'locked'">{{ PROBLEMS.locked }}</p>
        <p v-else class="muted small">Sổ vẫn nằm an toàn trên máy này. Khi có mạng, máy sẽ tự cất lên.</p>
      </template>
      <p class="muted small">Trên máy khác, đăng nhập bằng số điện thoại và mật khẩu này để xem cùng một sổ.</p>
      <button type="button" class="btn" :disabled="status === 'syncing'" @click="sendNow">
        <PhArrowsClockwise weight="duotone" />
        Cất lên mạng ngay
      </button>
      <button type="button" class="btn" :disabled="busy" @click="signOut">
        <PhSignOut weight="duotone" />
        Đăng xuất
      </button>
    </template>

    <form v-else @submit.prevent="submit">
      <p v-if="account" class="muted small">
        Sổ trên máy này là của số điện thoại {{ account.phone }}. Hãy đăng nhập lại để sổ tiếp tục được cất lên mạng.
      </p>
      <p v-else class="muted small">
        Có tài khoản thì sổ được cất lên mạng: mất máy hay đổi máy vẫn còn sổ, và xem được trên cả điện thoại lẫn máy
        tính. Không có tài khoản vẫn ghi sổ như thường.
      </p>
      <label class="field" for="account-phone">
        Số điện thoại
        <input
          id="account-phone"
          v-model="phone"
          class="input"
          type="tel"
          inputmode="tel"
          maxlength="20"
          autocomplete="username"
        />
      </label>
      <label class="field" for="account-password">
        Mật khẩu
        <input
          id="account-password"
          v-model="password"
          class="input"
          :type="showPassword ? 'text' : 'password'"
          maxlength="72"
          autocapitalize="off"
          autocorrect="off"
          spellcheck="false"
          autocomplete="current-password"
        />
      </label>
      <label class="check">
        <input v-model="showPassword" type="checkbox" />
        Hiện mật khẩu đang gõ
      </label>
      <p class="muted small">
        Quên mật khẩu? Nhờ người cài ứng dụng đặt lại. Trong lúc đó vẫn ghi sổ như thường.
      </p>
      <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
      <button type="submit" class="btn btn-primary btn-lg" :disabled="busy">
        <PhSignIn weight="duotone" />
        {{ busy ? 'Đang làm…' : 'Đăng nhập' }}
      </button>
      <p v-if="!account" class="muted small">Chưa có tài khoản? Nhờ người cài ứng dụng tạo giúp.</p>
    </form>
  </section>
</template>

<style scoped>
form {
  display: grid;
  gap: 0.75rem;
}

.check {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 44px;
}

.check input {
  width: 1.4rem;
  height: 1.4rem;
}

.state {
  white-space: normal;
}

.problem {
  color: var(--danger, #b42318);
  font-weight: 600;
}
</style>
