const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín']
const UNITS = ['', 'nghìn', 'triệu']

/** Reads 0..999. `full` forces the hundreds ("không trăm lẻ năm") for a group that is not the first. */
function readGroup(value: number, full: boolean): string {
  const hundreds = Math.floor(value / 100)
  const tens = Math.floor((value % 100) / 10)
  const ones = value % 10
  const words: string[] = []

  if (hundreds > 0 || full) words.push(DIGITS[hundreds]!, 'trăm')

  if (tens === 0) {
    if (ones > 0) {
      if (words.length > 0) words.push('lẻ')
      words.push(DIGITS[ones]!)
    }
    return words.join(' ')
  }

  words.push(tens === 1 ? 'mười' : `${DIGITS[tens]} mươi`)
  if (ones === 1) words.push(tens === 1 ? 'một' : 'mốt')
  else if (ones === 5) words.push('lăm')
  else if (ones > 0) words.push(DIGITS[ones]!)
  return words.join(' ')
}

/** Reads 0..999.999.999. */
function readBelowBillion(value: number, full: boolean): string {
  const groups = [value % 1000, Math.floor(value / 1000) % 1000, Math.floor(value / 1_000_000)]
  const words: string[] = []
  for (let i = 2; i >= 0; i--) {
    const group = groups[i]!
    if (group === 0) continue
    const text = readGroup(group, full || words.length > 0)
    words.push(UNITS[i] ? `${text} ${UNITS[i]}` : text)
  }
  return words.join(' ')
}

/** A whole number in Vietnamese words, lower case: 1250000 -> "một triệu hai trăm năm mươi nghìn". */
export function readNumber(value: number): string {
  if (!Number.isSafeInteger(value) || value < 0) return ''
  if (value === 0) return DIGITS[0]!
  const billions = Math.floor(value / 1_000_000_000)
  const rest = value % 1_000_000_000
  const words: string[] = []
  if (billions > 0) words.push(`${readNumber(billions)} tỷ`)
  if (rest > 0) words.push(readBelowBillion(rest, billions > 0))
  return words.join(' ')
}

/** An amount of money as a sentence: 1250000 -> "Một triệu hai trăm năm mươi nghìn đồng". */
export function readVnd(amount: number): string {
  const text = readNumber(amount)
  if (text === '') return ''
  return `${text.charAt(0).toUpperCase()}${text.slice(1)} đồng`
}

/** A short amount for tight places: 1250000 -> "1,25 triệu", 950000 -> "950 nghìn", 1200000000 -> "1,2 tỷ". */
export function shortVnd(amount: number): string {
  const format = (value: number) =>
    value.toLocaleString('vi-VN', { maximumFractionDigits: value < 10 ? 2 : 1 })
  if (amount >= 1_000_000_000) return `${format(amount / 1_000_000_000)} tỷ`
  if (amount >= 1_000_000) return `${format(amount / 1_000_000)} triệu`
  if (amount >= 1_000) return `${format(amount / 1_000)} nghìn`
  return `${amount} đ`
}
