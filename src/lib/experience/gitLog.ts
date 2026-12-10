import type { Experience } from '../../types/content'
import { commitHash } from './commitHash'
import { parseMonth } from './months'

/** Line pieces of one graph cell: main runs in the left lane, a role's branch in the right. */
export type GraphPiece =
  'mainUp' | 'mainDown' | 'branchUp' | 'branchDown' | 'fork' | 'join'

export interface YearRow {
  kind: 'year'
  year: string
  pieces: GraphPiece[]
}

export interface CommitRow {
  kind: 'commit'
  hash: string
  message: string
  /** Short month shown at the end of the line, or '' for none. */
  date: string
  lane: 'main' | 'branch'
  /** Index into the experience list, or null for the root commit. */
  role: number | null
  merge: boolean
  /** Newest commit of a role that is still open. */
  head: boolean
  /** Newest commit on main. */
  mainTip: boolean
  pieces: GraphPiece[]
}

export type GitLogRow = YearRow | CommitRow

interface Draft {
  row: CommitRow
  /** 'YYYY-MM' that dates the row, used for year markers. */
  when?: string
}

/**
 * Lays the roles out as `git log --graph`, newest first: each role is a branch
 * off main that merges back when it ends; an ongoing role stays open at HEAD.
 * Roles must not overlap in time.
 */
export function buildGitLog(roles: Experience[]): GitLogRow[] {
  const order = roles
    .map((role, index) => ({ role, index }))
    .sort((a, b) => b.role.start.localeCompare(a.role.start))
  const drafts: Draft[] = []
  let mainAbove = false
  let tipped = false

  for (const { role, index } of order) {
    if (role.end) {
      drafts.push({
        when: role.end,
        row: {
          kind: 'commit',
          hash: commitHash(`merge ${role.branch}`),
          message: `Merge branch '${role.branch}'`,
          date: parseMonth(role.end).month,
          lane: 'main',
          role: index,
          merge: true,
          head: false,
          mainTip: !tipped,
          pieces: [
            ...(mainAbove ? ['mainUp' as const] : []),
            'mainDown',
            'join',
          ],
        },
      })
      mainAbove = true
      tipped = true
    }
    const newestFirst = [...role.commits].reverse()
    newestFirst.forEach((message, i) => {
      const first = i === 0
      const last = i === newestFirst.length - 1
      const head = first && !role.end
      const pieces: GraphPiece[] = mainAbove ? ['mainUp', 'mainDown'] : []
      if (!head) pieces.push('branchUp')
      pieces.push(last ? 'fork' : 'branchDown')
      drafts.push({
        when: last || head ? role.start : undefined,
        row: {
          kind: 'commit',
          hash: commitHash(`${role.branch} ${message}`),
          message,
          date: head ? 'now' : last ? parseMonth(role.start).month : '',
          lane: 'branch',
          role: index,
          merge: false,
          head,
          mainTip: false,
          pieces,
        },
      })
    })
    mainAbove = true
  }

  const rows: GitLogRow[] = []
  let year = ''
  for (const draft of drafts) {
    const next = draft.when ? parseMonth(draft.when).year : year
    if (next !== year) {
      const above = rows.at(-1)
      const pieces: GraphPiece[] = []
      if (above?.kind === 'commit') {
        if (above.pieces.includes('mainDown') || above.pieces.includes('fork'))
          pieces.push('mainUp', 'mainDown')
        if (above.pieces.includes('branchDown'))
          pieces.push('branchUp', 'branchDown')
      }
      rows.push({ kind: 'year', year: next, pieces })
      year = next
    }
    rows.push(draft.row)
  }
  rows.push({
    kind: 'commit',
    hash: commitHash('init: career'),
    message: 'init: career',
    date: '',
    lane: 'main',
    role: null,
    merge: false,
    head: false,
    mainTip: !tipped,
    pieces: ['mainUp'],
  })
  return rows
}
