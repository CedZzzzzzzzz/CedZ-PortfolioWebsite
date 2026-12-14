import type { Experience } from '../../types/content'
import { monthsBetween, parseMonth } from './months'

export interface RoleFacts {
  period: string
  length: string
  status: string
  open: boolean
}

/** The short labels the role panel shows beside the description. */
export function roleFacts(role: Experience): RoleFacts {
  const start = parseMonth(role.start)
  if (!role.end) {
    return {
      period: `${start.month} ${start.year} to now`,
      length: 'ongoing',
      status: 'open, at HEAD',
      open: true,
    }
  }
  const end = parseMonth(role.end)
  const months = monthsBetween(role.start, role.end)
  return {
    period:
      start.year === end.year
        ? `${start.month} to ${end.month} ${end.year}`
        : `${start.month} ${start.year} to ${end.month} ${end.year}`,
    length: months === 1 ? '1 month' : `${months} months`,
    status: `merged ${end.month} ${end.year}`,
    open: false,
  }
}
