// When to remind: of a backup, and of reporting last year's revenue.
import { describe, expect, it } from 'vitest'
import { DONE_STEP } from '../tax'
import { declarationDue, isBackupDue } from './due'

describe('isBackupDue', () => {
  it.each<[string, number, string, string, boolean]>([
    ['an empty book, never backed up', 0, '', '2026-03-31', false],
    ['an empty book, backed up long ago', 0, '2020-01-01', '2026-03-31', false],
    ['one entry, never backed up', 1, '', '2026-03-31', true],
    ['backed up today', 1, '2026-03-31', '2026-03-31', false],
    ['backed up 29 days ago', 1, '2026-03-02', '2026-03-31', false],
    ['backed up 30 days ago', 1, '2026-03-01', '2026-03-31', true],
    ['backed up 31 days ago', 500, '2026-02-28', '2026-03-31', true],
    ['29 days ago, across a new year', 5, '2026-12-03', '2027-01-01', false],
    ['30 days ago, across a new year', 5, '2026-12-02', '2027-01-01', true],
  ])('%s', (_name, entries, lastBackup, today, due) => {
    expect(isBackupDue(entries, lastBackup, today)).toBe(due)
  })
})

describe('declarationDue', () => {
  it.each([
    ['2027-01-01', 30],
    ['2027-01-30', 1],
    ['2027-01-31', 0],
  ])('on %s the year before is due, with %i days left', (today, days) => {
    expect(declarationDue(today, {})).toEqual({ year: 2026, days })
  })
  it.each(['2026-12-31', '2027-02-01', '2027-06-15'])('nothing is due on %s', (today) => {
    expect(declarationDue(today, {})).toBeNull()
  })
  it('stops once that year is ticked as reported, and only that year', () => {
    expect(declarationDue('2027-01-10', { '2026': ['book', DONE_STEP] })).toBeNull()
    expect(declarationDue('2027-01-10', { '2026': ['book'], '2025': [DONE_STEP] })).toEqual({ year: 2026, days: 21 })
  })
})
