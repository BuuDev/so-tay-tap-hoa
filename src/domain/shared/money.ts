/** Keeps only the digits, so "1.250.000 đ" reads as 1250000. Returns 0 when there are none. */
export function parseAmount(text: string): number {
  const digits = text.replace(/\D/g, '')
  if (digits === '') return 0
  const amount = Number(digits)
  return Number.isSafeInteger(amount) ? amount : 0
}

export function formatNumber(amount: number): string {
  return amount.toLocaleString('vi-VN')
}

export function formatVnd(amount: number): string {
  return `${formatNumber(amount)} đ`
}
