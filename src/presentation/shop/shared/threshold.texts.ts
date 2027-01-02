import { formatVnd } from '../../../domain/revenue'
import { shortVnd } from '../../../domain/shared/words'
import type { ThresholdStatus } from '../../../domain/tax'

export const THRESHOLD = {
  title: 'Mức phải nộp thuế',
  amount: (threshold: number): string => `Trên ${shortVnd(threshold)} đồng một năm`,
}

/** Where the year stands against that amount: the part to read first, if any, and the rest. */
export function thresholdLine(
  status: ThresholdStatus,
  { total, threshold, year }: { total: number; threshold: number; year: number },
): { first?: string; rest: string } {
  if (status.exceeded) {
    return {
      first: `Năm ${year} đã vượt mức phải nộp thuế.`,
      rest: `Vượt ${formatVnd(total - threshold)}. Cách làm có ở màn Kê khai.`,
    }
  }
  return status.near
    ? {
        first: 'Sắp tới mức phải nộp thuế.',
        rest: `Còn ${formatVnd(status.remaining)} nữa là vượt (đã được ${status.percent}%).`,
      }
    : { rest: `Còn ${formatVnd(status.remaining)} nữa mới tới mức phải nộp thuế (đã được ${status.percent}%).` }
}
