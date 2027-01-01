<script setup lang="ts">
import { computed } from 'vue'
import { displayDate, formatNumber, ledgerRows } from '../../domain/revenue'
import { readVnd } from '../../domain/shared/words'
import { entries, settings, viewYear } from '../../composition/store'

const rows = computed(() => ledgerRows(entries.value, viewYear.value))
const total = computed(() => rows.value.reduce((sum, row) => sum + row.amount, 0))
const dots = '.'.repeat(40)
</script>

<template>
  <div class="print-only ledger">
    <div class="ledger-top">
      <div>
        <p>HỘ, CÁ NHÂN KINH DOANH: {{ settings.shopName || settings.ownerName || dots }}</p>
        <p>Địa chỉ: {{ settings.address || dots }}</p>
        <p>Mã số thuế: {{ settings.taxCode || dots }}</p>
      </div>
      <div class="form-no">
        <p><strong>Mẫu số S1a-HKD</strong></p>
        <p>
          (Kèm theo Thông tư số 152/2025/TT-BTC ngày 31 tháng 12 năm 2025 của Bộ trưởng Bộ Tài chính)
        </p>
      </div>
    </div>

    <h1>SỔ DOANH THU BÁN HÀNG HÓA, DỊCH VỤ</h1>
    <p class="center">Địa điểm kinh doanh: {{ settings.address || dots }}</p>
    <p class="center">Kỳ kê khai: Năm {{ viewYear }}</p>
    <p class="unit">Đơn vị tính: đồng</p>

    <table>
      <thead>
        <tr>
          <th>Ngày tháng</th>
          <th>Diễn giải</th>
          <th>Số tiền</th>
        </tr>
        <tr>
          <th>A</th>
          <th>B</th>
          <th>1</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in rows" :key="index">
          <td class="date">{{ displayDate(row.date) }}</td>
          <td>{{ row.description }}</td>
          <td class="num">{{ formatNumber(row.amount) }}</td>
        </tr>
        <tr v-if="rows.length === 0">
          <td colspan="3" class="center">Chưa có khoản nào trong năm {{ viewYear }}.</td>
        </tr>
        <tr class="sum">
          <td></td>
          <td>Tổng cộng</td>
          <td class="num">{{ formatNumber(total) }}</td>
        </tr>
      </tbody>
    </table>
    <p v-if="total > 0" class="words">Bằng chữ: {{ readVnd(total) }}.</p>

    <div class="sign">
      <p>Ngày ...... tháng ...... năm ............</p>
      <p><strong>NGƯỜI ĐẠI DIỆN HỘ KINH DOANH/ CÁ NHÂN KINH DOANH</strong></p>
      <p><em>(Ký, ghi rõ họ tên, đóng dấu (nếu có))</em></p>
      <p class="name">{{ settings.ownerName }}</p>
    </div>
  </div>
</template>

<style scoped>
.ledger {
  font-family: 'Times New Roman', Times, serif;
  color: #000;
  line-height: 1.4;
}
.ledger-top {
  display: flex;
  justify-content: space-between;
  gap: 10mm;
}
.form-no {
  max-width: 70mm;
  text-align: center;
  font-size: 10pt;
}
h1 {
  margin: 8mm 0 2mm;
  font-size: 15pt;
  text-align: center;
}
.center {
  text-align: center;
}
.unit {
  text-align: right;
  font-style: italic;
  margin: 3mm 0 1mm;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th,
td {
  border: 1px solid #000;
  padding: 1.2mm 2mm;
}
thead {
  display: table-header-group;
}
tr {
  break-inside: avoid;
}
.date {
  width: 28mm;
  text-align: center;
}
.num {
  width: 38mm;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.sum td {
  font-weight: bold;
}
.words {
  margin-top: 2mm;
  font-style: italic;
}
.sign {
  width: 85mm;
  margin: 10mm 0 0 auto;
  text-align: center;
  break-inside: avoid;
}
.sign .name {
  margin-top: 25mm;
  font-weight: bold;
}
</style>
