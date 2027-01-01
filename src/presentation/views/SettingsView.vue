<script setup lang="ts">
import {
  PhBellRinging,
  PhDeviceMobile,
  PhDownloadSimple,
  PhFloppyDisk,
  PhGear,
  PhPaperPlaneTilt,
  PhShieldCheck,
  PhStorefront,
  PhTextAa,
} from '@phosphor-icons/vue'
import { reactive, ref } from 'vue'
import AmountInput from '../components/AmountInput.vue'
import { displayDate } from '../../domain/revenue'
import { DEFAULT_REMINDER_TIME, REMINDER_TIMES, reminderFile, type ReminderTime } from '../../domain/reminder/reminder'
import { deliverFile } from '../../composition/device'
import type { FontScale } from '../../domain/settings/settings'
import { DEFAULT_RULES } from '../../domain/tax'
import { backupJson, entries, notify, restoreBackup, settings, today, updateSettings } from '../../composition/store'

const shop = reactive({
  shopName: settings.shopName,
  ownerName: settings.ownerName,
  taxCode: settings.taxCode,
  address: settings.address,
})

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
          <p class="muted small">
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

        <section class="card">
          <h3 class="card-title">
            <PhDeviceMobile weight="duotone" />
            Đưa ứng dụng ra màn hình chính
          </h3>
          <ul class="plain small">
            <li>
              <strong>iPhone:</strong> mở trang này bằng Safari, bấm nút Chia sẻ ở thanh dưới, chọn "Thêm vào Màn
              hình chính".
            </li>
            <li><strong>Máy Mac:</strong> trong Safari chọn Tệp, rồi "Thêm vào Dock".</li>
            <li>Sau khi thêm, ứng dụng mở được cả khi không có mạng.</li>
            <li>
              Sổ ghi trong ứng dụng ở màn hình chính và sổ ghi trong Safari là hai sổ riêng. Hãy luôn mở từ biểu
              tượng ở màn hình chính.
            </li>
          </ul>
        </section>
      </div>

      <div class="stack">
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

        <div class="notice ok">
          <PhShieldCheck weight="duotone" />
          <div class="small">
            Ứng dụng không cần đăng nhập và không gửi số liệu đi đâu. Mọi thứ nằm trong máy này.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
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
