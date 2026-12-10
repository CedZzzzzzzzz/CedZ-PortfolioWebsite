const names = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

/** 'YYYY-MM' split into year and short month name. */
export function parseMonth(value: string): { year: string; month: string } {
  const [year, month] = value.split('-')
  return { year, month: names[Number(month) - 1] }
}

/** Months from start to end, counting both. */
export function monthsBetween(start: string, end: string): number {
  const [startYear, startMonth] = start.split('-').map(Number)
  const [endYear, endMonth] = end.split('-').map(Number)
  return (endYear - startYear) * 12 + (endMonth - startMonth) + 1
}
