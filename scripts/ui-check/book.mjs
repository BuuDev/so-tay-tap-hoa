// A made-up book that is hard to lay out: long figures, long notes, a month with a sum of its own, a year over the
// threshold. The keys and shapes are those of src/infrastructure/localStorage/.

/** The day the app believes it is. */
export const NOW = '2027-09-28T12:00:00+07:00'
const TODAY = NOW.slice(0, 10)

export const SHOP_NAME = 'Tạp hoá Cô Ba - chợ Bình Tây, quận 6'
const LONG_NOTE = 'Bán sỉ cho quán cà phê cô Hương đầu hẻm, còn thiếu hai thùng nước ngọt giao chiều mai'
const ONE_LONG_WORD = 'MaGiaoDich:FT27020123456789012345678901234567890'

const two = (number) => String(number).padStart(2, '0')

function createEntries() {
  let count = 0
  const entry = (date, amount, method, more = {}) => ({ id: `mau-${count++}`, date, amount, method, note: '', ...more })
  const september = (day, cash, transfer) => [
    entry(`2027-09-${two(day)}`, cash, 'cash'),
    entry(`2027-09-${two(day)}`, transfer, 'transfer'),
  ]
  /** One sum for a whole month, dated on its last day. */
  const wholeMonth = (month, cash, transfer) => {
    const date = `2027-${two(month)}-${new Date(2027, month, 0).getDate()}`
    return [entry(date, cash, 'cash', { scope: 'month' }), entry(date, transfer, 'transfer', { scope: 'month' })]
  }

  return [
    entry(TODAY, 123_456_000, 'cash', { note: LONG_NOTE }),
    entry(TODAY, 123_456_000, 'transfer', { note: ONE_LONG_WORD }),
    entry(TODAY, 85_000, 'cash'),
    entry(TODAY, 1_250_000, 'transfer', { note: 'Chị Lan trả nợ' }),
    ...september(1, 12_345_000, 12_345_000),
    // Several figures in one box of the notebook.
    ...september(2, 500_000, 850_000),
    ...september(2, 300_000, 1_200_000),
    ...september(7, 12_345_000, 12_345_000),
    ...september(7, 2_345_000, 1_100_000),
    ...[8, 9, 10, 11, 13, 14, 15, 16, 20, 21, 22].flatMap((day) => september(day, day * 137_000, day * 41_000)),
    ...wholeMonth(9, 52_000_000, 1_000_000),
    ...wholeMonth(1, 64_350_000, 23_450_000),
    ...wholeMonth(2, 112_345_000, 45_678_000),
    ...wholeMonth(3, 98_765_000, 34_567_000),
    ...wholeMonth(5, 323_456_000, 167_890_000),
    ...wholeMonth(6, 88_000_000, 12_345_000),
    ...wholeMonth(8, 145_000_000, 120_000_000),
  ]
}

const SETTINGS = {
  shopName: SHOP_NAME,
  ownerName: 'Nguyễn Thị Ba',
  taxCode: '1818001740',
  address: '12 Lê Lợi, phường 3',
  daysOff: ['2027-09-05', '2027-09-12'],
  notebookTotals: { '2027-09': 200_000_000, '2027-02': 158_023_000, '2027-05': 503_691_000 },
}

/** What the browser already holds when the app opens. */
export function storedBook({ scale, unit, empty }) {
  return {
    'so-doanh-thu:entries:v1': JSON.stringify(empty ? [] : createEntries()),
    'so-doanh-thu:settings:v1': JSON.stringify({ ...SETTINGS, fontScale: scale, typingUnit: unit }),
  }
}
