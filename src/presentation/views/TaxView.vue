<script setup lang="ts">
import {
  PhBookOpenText,
  PhCaretLeft,
  PhCaretRight,
  PhCheckCircle,
  PhClockCountdown,
  PhCopy,
  PhDesktop,
  PhFileXls,
  PhInfo,
  PhListMagnifyingGlass,
  PhListChecks,
  PhPrinter,
  PhSealCheck,
  PhWarning,
} from '@phosphor-icons/vue'
import { computed, onMounted } from 'vue'
import clipboardImage from '../assets/clipboard_3d.png'
import ThresholdCard from '../components/ThresholdCard.vue'
import { displayDate, emptyMonths, formatVnd, summarizeYear, toCsv } from '../../domain/revenue'
import { copyText, deliverFile } from '../../composition/device'
import { crossingQuarter, daysBetween, declarationDeadline, estimateTax, reportingYear } from '../../domain/tax'
import {
  ACTION_LABEL,
  DONE_STEP,
  GLOSSARY,
  formFieldGuide,
  revenueNoticeGuide,
  type GuideValue,
} from '../../domain/tax'
import { shortVnd } from '../../domain/shared/words'
import { entries, notify, settings, today, updateSettings, view, viewYear } from '../../composition/store'

const currentYear = computed(() => Number(today.value.slice(0, 4)))

// In January the year to report is the one that just ended; open on it.
onMounted(() => {
  const target = reportingYear(today.value)
  if (viewYear.value === currentYear.value && target !== currentYear.value) viewYear.value = target
})

const summary = computed(() => summarizeYear(entries.value, viewYear.value))
const over = computed(() => summary.value.total > settings.threshold)
const ended = computed(() => viewYear.value < currentYear.value)
const deadline = computed(() => declarationDeadline(viewYear.value))
const daysLeft = computed(() => daysBetween(today.value, deadline.value))
const estimate = computed(() => estimateTax(summary.value.total, settings))
const crossing = computed(() => crossingQuarter(summary.value, settings.threshold))

const untilMonth = computed(() => (ended.value ? 12 : Number(today.value.slice(5, 7))))
const missing = computed(() => emptyMonths(summary.value, untilMonth.value))
const steps = computed(() =>
  revenueNoticeGuide({
    year: viewYear.value,
    total: summary.value.total,
    taxCode: settings.taxCode,
    emptyMonths: missing.value,
  }),
)
const formSections = computed(() =>
  formFieldGuide({ year: viewYear.value, total: summary.value.total, taxCode: settings.taxCode }),
)

function showFields() {
  document.getElementById('form-fields')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const ticked = computed(() => settings.taxSteps[String(viewYear.value)] ?? [])
const doneCount = computed(() => steps.value.filter((s) => ticked.value.includes(s.id)).length)
const finished = computed(() => ticked.value.includes(DONE_STEP))

function toggle(id: string) {
  const list = ticked.value.includes(id) ? ticked.value.filter((s) => s !== id) : [...ticked.value, id]
  updateSettings({ taxSteps: { ...settings.taxSteps, [String(viewYear.value)]: list } })
}

async function copy(value: GuideValue) {
  if (value.copy === '') {
    view.value = 'settings'
    return
  }
  if (await copyText(value.copy)) notify('ok', `Đã chép ${value.label.toLowerCase()}. Sang ứng dụng thuế rồi dán vào ô.`)
  else notify('error', 'Máy không cho chép. Hãy gõ tay con số này.')
}

function print() {
  window.print()
}

async function exportExcel() {
  const result = await deliverFile(
    `doanh-thu-${viewYear.value}.csv`,
    toCsv(entries.value, viewYear.value),
    'text/csv',
    `Doanh thu năm ${viewYear.value}`,
  )
  if (result === 'downloaded') notify('ok', 'Đã tải tệp Excel về máy.')
  else if (result === 'failed') notify('error', 'Chưa gửi được tệp Excel. Sổ vẫn còn trong máy. Hãy bấm Xuất tệp Excel lần nữa.')
}
</script>

<template>
  <div class="page">
    <div class="switcher">
      <button type="button" class="icon-btn" aria-label="Năm trước" @click="viewYear -= 1">
        <PhCaretLeft weight="bold" />
      </button>
      <strong>Kê khai thuế năm {{ viewYear }}</strong>
      <button
        type="button"
        class="icon-btn"
        aria-label="Năm sau"
        :disabled="viewYear >= currentYear"
        @click="viewYear += 1"
      >
        <PhCaretRight weight="bold" />
      </button>
    </div>

    <div class="cols">
      <div class="stack">
        <section class="card verdict">
          <img :src="clipboardImage" alt="" />
          <div class="stack tight">
            <p class="muted">Doanh thu năm {{ viewYear }}</p>
            <p class="big-money">{{ formatVnd(summary.total) }}</p>
          </div>
        </section>

        <div v-if="finished" class="notice ok">
          <PhSealCheck weight="duotone" />
          <div>
            <strong>Đã báo xong doanh thu năm {{ viewYear }}.</strong>
            <p class="small">Nhớ giữ sổ đã in và ảnh chụp màn hình đã nộp trong 5 năm.</p>
          </div>
        </div>

        <div v-else-if="over" class="notice danger">
          <PhWarning weight="duotone" />
          <div>
            <strong>Năm {{ viewYear }} đã vượt {{ shortVnd(settings.threshold) }} đồng: phải nộp thuế.</strong>
            <p class="small">Xem phần "Khi vượt mức" ở dưới. Nên nhờ con hoặc người làm dịch vụ thuế giúp.</p>
          </div>
        </div>

        <div v-else class="notice ok">
          <PhCheckCircle weight="duotone" />
          <div>
            <strong>Không phải nộp thuế. Chỉ cần báo doanh thu một lần.</strong>
            <p class="small">
              Cả năm bán được từ {{ shortVnd(settings.threshold) }} đồng trở xuống thì không phải nộp thuế giá trị
              gia tăng và thuế thu nhập cá nhân.
            </p>
          </div>
        </div>

        <div v-if="!finished && !over" class="notice" :class="{ info: !ended }">
          <PhClockCountdown weight="duotone" />
          <div>
            <template v-if="!ended">
              <strong>Chưa tới lúc báo.</strong>
              <p class="small">
                Hết năm {{ viewYear }} mới báo, từ ngày 01/01 đến hết ngày {{ displayDate(deadline) }}. Bây giờ cứ
                ghi sổ đều là được.
              </p>
            </template>
            <template v-else-if="daysLeft >= 0">
              <strong>Còn {{ daysLeft }} ngày. Hạn cuối: {{ displayDate(deadline) }}.</strong>
              <p class="small">Làm lần lượt các bước bên dưới, xong bước nào đánh dấu bước đó.</p>
            </template>
            <template v-else>
              <strong>Đã quá hạn {{ displayDate(deadline) }}.</strong>
              <p class="small">Vẫn nên nộp ngay. Làm lần lượt các bước bên dưới.</p>
            </template>
          </div>
        </div>

        <ThresholdCard :total="summary.total" :year="viewYear" />

        <section class="card">
          <h3 class="card-title">
            <PhBookOpenText weight="duotone" />
            Sổ doanh thu năm {{ viewYear }}
          </h3>
          <p class="muted small">
            In ra đúng mẫu S1a-HKD để ký và cất giữ. Tệp Excel dùng khi cần gửi số liệu cho người khác xem.
          </p>
          <button type="button" class="btn btn-primary" @click="print">
            <PhPrinter weight="duotone" />
            In sổ doanh thu
          </button>
          <button type="button" class="btn" @click="exportExcel">
            <PhFileXls weight="duotone" />
            Xuất tệp Excel
          </button>
        </section>

        <section v-if="over" class="card">
          <h3 class="card-title">
            <PhWarning weight="duotone" />
            Khi vượt mức {{ shortVnd(settings.threshold) }} đồng
          </h3>
          <div class="stats">
            <div class="stat">
              <span>Thuế giá trị gia tăng ({{ settings.vatRate.toLocaleString('vi-VN') }}% doanh thu)</span>
              <strong>{{ formatVnd(estimate.vat) }}</strong>
            </div>
            <div class="stat">
              <span>Thuế thu nhập cá nhân ({{ settings.pitRate.toLocaleString('vi-VN') }}% phần vượt)</span>
              <strong>{{ formatVnd(estimate.pit) }}</strong>
            </div>
          </div>
          <p>
            Ước chừng phải nộp <strong class="money">{{ formatVnd(estimate.total) }}</strong> cho cả năm. Đây là số
            tính nhẩm để biết trước, số chính thức do tờ khai tính.
          </p>
          <ul class="plain">
            <li v-if="crossing">Doanh thu vượt mức trong quý {{ crossing }}. Từ quý đó phải khai thuế theo từng quý.</li>
            <li>Tờ khai theo quý là mẫu 01/CNKD, nộp chậm nhất ngày cuối của tháng đầu quý sau.</li>
            <li>Phải dùng hoá đơn điện tử, đăng ký trong 30 ngày kể từ cuối quý vượt mức.</li>
            <li>Sổ phải chuyển sang mẫu S2a-HKD. Ứng dụng này chưa in được mẫu đó.</li>
          </ul>
        </section>
      </div>

      <div class="stack">
        <section class="card">
          <div class="row between wrap">
            <h3 class="card-title">
              <PhListChecks weight="duotone" />
              Các bước báo doanh thu
            </h3>
            <span class="badge ok">Xong {{ doneCount }} trên {{ steps.length }}</span>
          </div>
          <p v-if="over" class="muted small">
            Các bước này dành cho năm không vượt mức. Năm đã vượt mức thì làm theo phần "Khi vượt mức".
          </p>

          <ol class="steps">
            <li v-for="(step, index) in steps" :key="step.id" :class="{ done: ticked.includes(step.id) }">
              <div class="step-head">
                <span class="step-no">{{ index + 1 }}</span>
                <h4>{{ step.title }}</h4>
              </div>
              <p class="muted small">{{ step.why }}</p>
              <ul v-if="step.todo.length > 0" class="plain">
                <li v-for="line in step.todo" :key="line">{{ line }}</li>
              </ul>
              <button
                v-if="step.id === 'book' && missing.length > 0"
                type="button"
                class="btn btn-soft"
                @click="view = 'year'"
              >
                Mở màn Năm để ghi bù
              </button>
              <button v-if="step.id === 'fill'" type="button" class="btn btn-soft" @click="showFields">
                <PhListMagnifyingGlass weight="duotone" />
                Xem từng ô của tờ khai điền gì
              </button>
              <div v-for="value in step.values" :key="value.label" class="value">
                <div class="grow">
                  <div class="small muted">{{ value.label }}</div>
                  <div class="money wrap-any">{{ value.text }}</div>
                </div>
                <button type="button" class="btn btn-sm btn-soft" @click="copy(value)">
                  <PhCopy weight="duotone" />
                  {{ value.copy === '' ? 'Ghi' : 'Chép' }}
                </button>
              </div>
              <button
                type="button"
                :class="['btn', ticked.includes(step.id) ? 'btn-soft' : 'btn-primary']"
                :aria-pressed="ticked.includes(step.id)"
                @click="toggle(step.id)"
              >
                <PhCheckCircle :weight="ticked.includes(step.id) ? 'fill' : 'duotone'" />
                {{ ticked.includes(step.id) ? 'Đã làm xong bước này' : 'Đánh dấu đã làm' }}
              </button>
            </li>
          </ol>
        </section>

        <section id="form-fields" class="card">
          <h3 class="card-title">
            <PhListMagnifyingGlass weight="duotone" />
            Tờ khai 01/TKN-CNKD: từng ô điền gì
          </h3>
          <p class="muted small">
            Bảng này dành cho cửa hàng tạp hoá bán tại một chỗ, cả năm không quá {{ shortVnd(settings.threshold) }}
            đồng. Mỗi ô có một nhãn cho biết phải làm gì.
          </p>
          <div class="legend">
            <span class="tag type">{{ ACTION_LABEL.type }}</span>
            <span class="tag choose">{{ ACTION_LABEL.choose }}</span>
            <span class="tag auto">{{ ACTION_LABEL.auto }}</span>
            <span class="tag skip">{{ ACTION_LABEL.skip }}</span>
          </div>
          <p v-if="over" class="notice danger small">
            Năm này đã vượt mức nên bảng dưới không còn đúng: phải khai thuế theo quý bằng mẫu 01/CNKD.
          </p>
          <template v-for="section in formSections" :key="section.title">
            <h4 class="section-title">{{ section.title }}</h4>
            <p v-if="section.note" class="notice info small">{{ section.note }}</p>
            <ul class="fields">
              <li v-for="field in section.fields" :key="field.code" :class="field.action">
                <div class="field-head">
                  <span class="code">{{ field.code }}</span>
                  <span :class="['tag', field.action]">{{ ACTION_LABEL[field.action] }}</span>
                </div>
                <strong>{{ field.name }}</strong>
                <p class="small">{{ field.what }}</p>
                <div v-if="field.value" class="value">
                  <div class="grow">
                    <div class="small muted">{{ field.value.label }}</div>
                    <div class="money wrap-any">{{ field.value.text }}</div>
                  </div>
                  <button type="button" class="btn btn-sm btn-soft" @click="copy(field.value)">
                    <PhCopy weight="duotone" />
                    Chép
                  </button>
                </div>
              </li>
            </ul>
          </template>
          <p class="small muted">
            Hai ô (3) và (6): quy định không nói rõ cho hộ dưới mức chịu thuế, bảng này làm theo các bài hướng dẫn
            thực hành cuối năm 2026. Nếu màn hình báo lỗi ở hai ô này, hãy hỏi cán bộ thuế phường, xã.
          </p>
        </section>

        <details class="card">
          <summary class="card-title">
            <PhDesktop weight="duotone" />
            Làm trên máy tính thay cho điện thoại
          </summary>
          <ul class="plain">
            <li>Mở trang dichvucong.gdt.gov.vn, bấm «Đăng nhập».</li>
            <li>Chọn «Đăng nhập bằng tài khoản định danh điện tử» (VNeID), rồi chọn «Cá nhân».</li>
            <li>Chọn «Hộ, cá nhân kinh doanh»; ở cột «Chính thức» bấm «Tiếp tục».</li>
            <li>
              Vào «Khai Thuế», chọn «Thông báo doanh thu (Doanh thu năm từ 1 tỷ trở xuống)/Tờ khai năm/Đề nghị
              hoàn».
            </li>
            <li>Chọn «Kê khai trực tuyến», bấm «Tiếp tục». Chọn loại kỳ tính thuế là năm, năm {{ viewYear }}.</li>
            <li>Chọn hoạt động kinh doanh, gõ tổng doanh thu như ở bước 5.</li>
            <li>Bấm «Tiếp tục» qua phần các thuế khác, kiểm tra lại, gõ mã chống máy, rồi gõ mã OTP để nộp.</li>
          </ul>
        </details>

        <details class="card">
          <summary class="card-title">
            <PhInfo weight="duotone" />
            Những việc khác cần biết
          </summary>
          <ul class="plain">
            <li>
              <strong>Tài khoản ngân hàng:</strong> tài khoản hay ví điện tử dùng nhận tiền bán hàng phải báo cho thuế
              (mẫu 01/BK-STK). Mở thêm hoặc đổi tài khoản thì báo lại.
            </li>
            <li><strong>Lệ phí môn bài:</strong> đã bỏ từ năm 2026, không phải nộp.</li>
            <li>
              <strong>Nộp rồi mới thấy sai:</strong> nộp lại tờ khai cho đúng năm đó dưới dạng khai bổ sung, ghi lần bổ
              sung thứ mấy ở ô [03] và sửa con số sai.
            </li>
            <li><strong>Nộp trễ hạn:</strong> có thể bị phạt tiền, nên làm trước ngày 31 tháng 1.</li>
            <li><strong>Hoá đơn điện tử:</strong> không bắt buộc khi cả năm bán từ 1 tỷ đồng trở xuống.</li>
            <li><strong>Giữ sổ:</strong> ít nhất 5 năm, bản giấy hoặc bản trong máy đều được.</li>
          </ul>
        </details>

        <details class="card">
          <summary class="card-title">
            <PhBookOpenText weight="duotone" />
            Giải thích các chữ khó hiểu
          </summary>
          <dl class="glossary">
            <template v-for="item in GLOSSARY" :key="item.term">
              <dt>{{ item.term }}</dt>
              <dd>{{ item.meaning }}</dd>
            </template>
          </dl>
        </details>

        <p class="small muted">
          Hướng dẫn viết theo Nghị định 68/2026 (đã sửa bởi Nghị định 141/2026), Thông tư 152/2025 và Thông tư
          89/2026, cập nhật tháng 1 năm 2027. Ứng dụng thuế có thể đổi tên nút; khi màn hình khác với hướng dẫn
          hoặc quy định thay đổi, hãy hỏi cán bộ thuế phường, xã.
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.verdict {
  grid-template-columns: auto 1fr;
  align-items: center;
}
.verdict img {
  width: clamp(3rem, 14vw, 4.5rem);
  height: auto;
}
.tight {
  gap: 0.2rem;
}
.steps {
  display: grid;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.steps > li {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.6rem;
  padding: 0.8rem;
  border: 2px solid var(--line);
  border-radius: var(--radius);
  background: var(--bg);
}
.steps > li.done {
  border-color: var(--primary);
  background: var(--primary-soft);
}
.step-head {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}
.step-head h4 {
  margin: 0;
  font-size: 1.05rem;
  line-height: 1.3;
}
.step-no {
  display: grid;
  place-items: center;
  flex: none;
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  font-weight: 700;
}
.plain {
  display: grid;
  gap: 0.45rem;
  margin: 0;
  padding-left: 1.3rem;
  list-style: disc;
}
.value {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.7rem 0.8rem;
  border-radius: var(--radius-sm);
  background: var(--surface);
  border: 1px solid var(--line);
}
.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.tag {
  display: inline-block;
  padding: 0.1rem 0.6rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 700;
  white-space: nowrap;
}
.tag.type {
  background: var(--primary);
  color: #fff;
}
.tag.choose {
  background: var(--transfer-soft);
  color: var(--transfer);
}
.tag.auto {
  background: var(--surface-2);
  color: var(--muted);
}
.tag.skip {
  background: #fff;
  color: var(--muted);
  border: 1px dashed #9aa39c;
}
.section-title {
  margin: 0.4rem 0 0;
  font-size: 1.05rem;
}
.fields {
  display: grid;
  gap: 0.6rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.fields > li {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.3rem;
  padding: 0.7rem 0.8rem;
  border: 1px solid var(--line);
  border-left: 5px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--bg);
}
.fields > li.type {
  border-left-color: var(--primary);
  background: var(--primary-soft);
}
.fields > li.choose {
  border-left-color: var(--transfer);
}
.field-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.code {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--muted);
}
.wrap-any {
  white-space: normal;
  overflow-wrap: anywhere;
}
details > summary {
  cursor: pointer;
  list-style-position: outside;
}
details[open] > summary {
  margin-bottom: 0.2rem;
}
.glossary {
  display: grid;
  gap: 0.3rem;
  margin: 0;
}
.glossary dt {
  margin-top: 0.6rem;
  font-weight: 700;
}
.glossary dd {
  margin: 0;
  color: var(--muted);
}
</style>
