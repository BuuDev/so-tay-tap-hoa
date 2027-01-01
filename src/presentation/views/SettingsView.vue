<script setup lang="ts">
import {
  PhBellRinging,
  PhDeviceMobile,
  PhDotsThree,
  PhDownloadSimple,
  PhExport,
  PhFloppyDisk,
  PhGear,
  PhPaperPlaneTilt,
  PhShieldCheck,
  PhStorefront,
  PhTextAa,
  PhWarningCircle,
} from '@phosphor-icons/vue'
import { computed, reactive, ref, watch } from 'vue'
import AccountCard from '../components/AccountCard.vue'
import AmountInput from '../components/AmountInput.vue'
import { displayDate } from '../../domain/revenue'
import { DEFAULT_REMINDER_TIME, REMINDER_TIMES, reminderFile, type ReminderTime } from '../../domain/reminder/reminder'
import { deliverFile, isInstalled } from '../../composition/device'
import type { FontScale } from '../../domain/settings/settings'
import { DEFAULT_RULES } from '../../domain/tax'
import { backupJson, entries, notify, restoreBackup, settings, today, updateSettings } from '../../composition/store'
import { sync } from '../../composition/sync'
import { holdWhile } from '../unfinished'

const shop = reactive({
  shopName: settings.shopName,
  ownerName: settings.ownerName,
  taxCode: settings.taxCode,
  address: settings.address,
})

// The shop's details can arrive from another device of the same account while this screen is open.
watch(
  () => [settings.shopName, settings.ownerName, settings.taxCode, settings.address],
  ([shopName, ownerName, taxCode, address]) => Object.assign(shop, { shopName, ownerName, taxCode, address }),
)

holdWhile(() =>
  (['shopName', 'ownerName', 'taxCode', 'address'] as const).some((key) => shop[key].trim() !== settings[key]),
)

/** The book is being kept on an account right now (signed in), not only on this device. */
const onAccount = computed(() => sync !== null && sync.account.value !== null && sync.status.value !== 'signed-out')
/** The book belongs to an account, but this device is signed out of it. */
const signedOut = computed(() => sync?.status.value === 'signed-out')
const locked = computed(() => sync?.status.value === 'locked')

function saveShop() {
  updateSettings(
    {
      shopName: shop.shopName.trim(),
      ownerName: shop.ownerName.trim(),
      taxCode: shop.taxCode.trim(),
      address: shop.address.trim(),
    },
    'Đã lưu thông tin cửa hàng.',
  )
}

const reminderTime = ref<ReminderTime>(DEFAULT_REMINDER_TIME)
const reminderLabel = (time: ReminderTime) => time.replace(':', ' giờ ').replace(' giờ 00', ' giờ')

const SCALES: { value: FontScale; label: string }[] = [
  { value: 'normal', label: 'Vừa' },
  { value: 'large', label: 'To' },
  { value: 'xlarge', label: 'Rất to' },
]

async function sendBook() {
  const result = await deliverFile(
    `so-doanh-thu-${today.value}.json`,
    backupJson(),
    'application/json',
    'Sổ doanh thu cửa hàng',
  )
  if (result === 'cancelled') return
  if (result === 'failed') {
    notify('error', 'Chưa gửi được. Sổ vẫn còn trong máy. Hãy bấm Gửi sổ cho con lần nữa.')
    return
  }
  updateSettings(
    { lastBackup: today.value },
    result === 'shared' ? 'Đã gửi sổ đi.' : 'Đã tải sổ về máy. Hãy cất tệp này ở nơi an toàn.',
  )
}

async function receiveBook(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  try {
    restoreBackup(await file.text())
  } catch (error) {
    console.error(error)
    const reason = error instanceof SyntaxError ? 'Tệp không đúng loại.' : (error as Error).message
    notify('error', `Không nhận được sổ. ${reason}`)
  }
}

const threshold = ref(settings.threshold)
const vatRate = ref(String(settings.vatRate))
const pitRate = ref(String(settings.pitRate))

function parseRate(text: string): number | null {
  const value = Number(text.replace(',', '.'))
  return text.trim() !== '' && Number.isFinite(value) && value >= 0 && value <= 100 ? value : null
}

function saveRules() {
  const vat = parseRate(vatRate.value)
  const pit = parseRate(pitRate.value)
  if (threshold.value <= 0 || vat === null || pit === null) {
    notify('error', 'Mức doanh thu phải lớn hơn 0 và tỷ lệ thuế phải là số từ 0 đến 100.')
    return
  }
  updateSettings({ threshold: threshold.value, vatRate: vat, pitRate: pit }, 'Đã lưu mức thuế.')
}

function resetRules() {
  threshold.value = DEFAULT_RULES.threshold
  vatRate.value = String(DEFAULT_RULES.vatRate)
  pitRate.value = String(DEFAULT_RULES.pitRate)
  saveRules()
}
</script>

<template>
  <div class="page">
    <div class="cols">
      <div class="stack">
        <section class="card">
          <h3 class="card-title">
            <PhTextAa weight="duotone" />
            Cỡ chữ
          </h3>
          <div class="seg">
            <button
              v-for="scale in SCALES"
              :key="scale.value"
              type="button"
              class="seg-btn"
              :aria-pressed="settings.fontScale === scale.value"
              @click="updateSettings({ fontScale: scale.value })"
            >
              {{ scale.label }}
            </button>
          </div>
        </section>

        <section class="card">
          <h3 class="card-title">
            <PhBellRinging weight="duotone" />
            Nhắc ghi sổ mỗi ngày
          </h3>
          <p class="muted small">
            Điện thoại sẽ tự hiện lời nhắc "Ghi tiền bán hàng hôm nay" vào giờ đã chọn, ngày nào cũng nhắc. Chỉ cần
            đặt một lần.
          </p>
          <label class="field" for="reminder-time">
            Nhắc vào lúc
            <select id="reminder-time" v-model="reminderTime" class="input">
              <option v-for="time in REMINDER_TIMES" :key="time" :value="time">{{ reminderLabel(time) }}</option>
            </select>
          </label>
          <a class="btn btn-primary btn-lg" :href="`./${reminderFile(reminderTime)}`">
            <PhBellRinging weight="duotone" />
            Đặt nhắc lúc {{ reminderLabel(reminderTime) }}
          </a>
          <ul class="plain small">
            <li>Bấm nút trên, điện thoại mở phần Lịch và hỏi có thêm không: bấm "Thêm" (hoặc "Thêm tất cả").</li>
            <li>Muốn đổi giờ: mở ứng dụng Lịch, xoá lời nhắc cũ (chọn "Xoá tất cả sự kiện tương lai"), rồi đặt lại ở đây.</li>
            <li>Muốn tắt: xoá lời nhắc đó trong ứng dụng Lịch.</li>
          </ul>
        </section>

        <section class="card">
          <h3 class="card-title">
            <PhPaperPlaneTilt weight="duotone" />
            Gửi sổ đi cất
          </h3>
          <p v-if="locked" class="muted small">
            Tài khoản đang bị khoá nên sổ chưa được cất lên mạng. Nên gửi một bản cho con giữ, qua Zalo hoặc AirDrop.
          </p>
          <p v-else-if="onAccount" class="muted small">
            Sổ được cất lên mạng. Vẫn nên gửi thêm một bản cho con giữ, qua Zalo hoặc AirDrop.
          </p>
          <p v-else-if="signedOut" class="muted small">
            Máy này đã đăng xuất nên sổ chưa được cất lên mạng. Hãy đăng nhập lại, hoặc gửi một bản cho con giữ.
          </p>
          <p v-else class="muted small">
            Sổ chỉ nằm trong máy này, không gửi lên mạng. Mỗi tháng nên gửi một bản cho con giữ, qua Zalo hoặc
            AirDrop, để lỡ hỏng máy hay xoá nhầm ứng dụng thì không mất.
          </p>
          <p class="small">
            <span v-if="settings.lastBackup">Lần gửi gần nhất: {{ displayDate(settings.lastBackup) }}.</span>
            <span v-else>Chưa gửi lần nào.</span>
            Sổ đang có {{ entries.length }} khoản.
          </p>
          <button type="button" class="btn btn-primary btn-lg" :disabled="entries.length === 0" @click="sendBook">
            <PhPaperPlaneTilt weight="duotone" />
            Gửi sổ cho con
          </button>
          <label class="btn">
            <PhDownloadSimple weight="duotone" />
            Nhận sổ từ tệp đã gửi
            <input type="file" accept="application/json,.json" hidden @change="receiveBook" />
          </label>
          <p class="muted small">
            Nhận sổ là cộng thêm vào sổ đang có, không xoá gì. Dùng khi đổi máy, hoặc khi con mở sổ của mẹ trên
            máy tính.
          </p>
        </section>

        <section v-if="!isInstalled()" id="install-guide" class="card">
          <h3 class="card-title">
            <PhDeviceMobile weight="duotone" />
            Đưa sổ ra màn hình chính
          </h3>
          <div v-if="entries.length > 0" class="guide-part">
            <strong>Làm trước: giữ lại sổ đã ghi ở đây.</strong>
            <p v-if="sync">
              Có tài khoản thì đăng nhập ở phần Tài khoản, đợi hiện "Sổ đã được cất lên mạng".
            </p>
            <p>Không có tài khoản thì bấm "Gửi sổ cho con", rồi chọn "Lưu vào Tệp".</p>
          </div>
          <div class="guide-part">
            <strong>Trên iPhone, iPad</strong>
            <ol class="plain">
              <li>Mở trang này bằng Safari (biểu tượng la bàn xanh).</li>
              <li>
                Bấm nút Chia sẻ <PhExport class="inline-icon" aria-hidden="true" />: hình vuông có mũi tên chỉ lên.
                Không thấy thì bấm nút có ba chấm <PhDotsThree class="inline-icon" weight="bold" aria-hidden="true" />
                trước.
              </li>
              <li>Kéo bảng lên, chọn "Thêm vào Màn hình chính".</li>
              <li>Nếu có dòng "Mở dưới dạng ứng dụng web" thì để bật. Bấm "Thêm".</li>
              <li>Từ nay luôn mở sổ bằng biểu tượng mới ở màn hình chính.</li>
            </ol>
          </div>
          <div v-if="entries.length > 0" class="guide-part">
            <strong>Mở sổ mới thấy trống?</strong>
            <p>
              Sổ cũ vẫn còn trong Safari. Vào Cài đặt<template v-if="sync">: đăng nhập cùng tài khoản, hoặc</template
              ><template v-else>,</template> bấm "Nhận sổ từ tệp đã gửi" rồi chọn tệp vừa lưu.
            </p>
          </div>
          <p><strong>Trên máy Mac:</strong> trong Safari chọn Tệp, rồi "Thêm vào Dock".</p>
        </section>
      </div>

      <div class="stack">
        <AccountCard v-if="sync" />

        <form class="card" @submit.prevent="saveShop">
          <h3 class="card-title">
            <PhStorefront weight="duotone" />
            Thông tin cửa hàng
          </h3>
          <p class="muted small">Các dòng này được in lên đầu sổ doanh thu.</p>
          <label class="field" for="shop-name">
            Tên hộ kinh doanh
            <input id="shop-name" v-model="shop.shopName" class="input" type="text" maxlength="120" />
          </label>
          <label class="field" for="owner-name">
            Họ tên chủ hộ
            <input id="owner-name" v-model="shop.ownerName" class="input" type="text" maxlength="120" />
          </label>
          <label class="field" for="tax-code">
            Mã số thuế
            <input
              id="tax-code"
              v-model="shop.taxCode"
              class="input"
              type="text"
              inputmode="numeric"
              maxlength="20"
              autocomplete="off"
            />
          </label>
          <label class="field" for="address">
            Địa chỉ cửa hàng
            <input id="address" v-model="shop.address" class="input" type="text" maxlength="200" />
          </label>
          <button type="submit" class="btn btn-primary">
            <PhFloppyDisk weight="duotone" />
            Lưu thông tin
          </button>
        </form>

        <details class="card">
          <summary class="card-title">
            <PhGear weight="duotone" />
            Mức thuế (chỉ sửa khi luật đổi)
          </summary>
          <form class="stack" @submit.prevent="saveRules">
            <p class="muted small">
              Đang đặt theo Nghị định 141/2026: cả năm bán từ 1 tỷ đồng trở xuống không phải nộp thuế. Bán hàng
              hoá: thuế giá trị gia tăng 1%, thuế thu nhập cá nhân 0,5%.
            </p>
            <AmountInput id="threshold" v-model="threshold" label="Mức doanh thu một năm không phải nộp thuế" />
            <label class="field" for="vat-rate">
              Thuế giá trị gia tăng (%)
              <input id="vat-rate" v-model="vatRate" class="input" type="text" inputmode="decimal" />
            </label>
            <label class="field" for="pit-rate">
              Thuế thu nhập cá nhân (%)
              <input id="pit-rate" v-model="pitRate" class="input" type="text" inputmode="decimal" />
            </label>
            <div class="row wrap">
              <button type="submit" class="btn btn-primary grow">Lưu mức thuế</button>
              <button type="button" class="btn grow" @click="resetRules">Đặt lại như luật hiện nay</button>
            </div>
          </form>
        </details>

        <div :class="['notice', { ok: !signedOut }]">
          <component :is="signedOut ? PhWarningCircle : PhShieldCheck" weight="duotone" />
          <div v-if="onAccount" class="small">
            Sổ nằm trong máy này và được cất lên tài khoản của cửa hàng. Chỉ ai có số điện thoại và mật khẩu mới xem được.
          </div>
          <div v-else-if="signedOut" class="small">
            Sổ thuộc một tài khoản nhưng máy này đã đăng xuất. Đăng nhập lại để sổ tiếp tục được cất lên mạng.
          </div>
          <div v-else-if="sync" class="small">Không đăng nhập vẫn ghi sổ được. Sổ khi đó chỉ nằm trong máy này.</div>
          <div v-else class="small">
            Ứng dụng không cần đăng nhập và không gửi số liệu đi đâu. Mọi thứ nằm trong máy này.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
#install-guide {
  /* Clears the bar at the top when the Today screen sends the person here. */
  scroll-margin-top: calc(5rem + env(safe-area-inset-top));
}
.guide-part {
  display: grid;
  gap: 0.45rem;
}
.inline-icon {
  width: 1.35em;
  height: 1.35em;
  vertical-align: -0.3em;
}
.plain {
  display: grid;
  gap: 0.45rem;
  margin: 0;
  padding-left: 1.3rem;
}
details > summary {
  cursor: pointer;
}
details[open] > summary {
  margin-bottom: 0.6rem;
}
</style>
