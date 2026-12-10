import { describe, expect, it } from 'vitest'
import type { Experience } from '../../types/content'
import { experience } from '../../content/experience'
import { buildGitLog, type CommitRow } from './gitLog'
import { commitHash } from './commitHash'
import { roleFacts } from './roleFacts'

const role = (over: Partial<Experience>): Experience => ({
  k: 'experience',
  t: 'Intern',
  o: 'Org',
  w: '',
  d: '',
  branch: 'intern/x',
  start: '2025-07',
  commits: ['start', 'middle', 'end'],
  ...over,
})

const commits = (rows: ReturnType<typeof buildGitLog>) =>
  rows.filter((row): row is CommitRow => row.kind === 'commit')

describe('buildGitLog', () => {
  it('lays an open role over a merged one, newest first', () => {
    const rows = buildGitLog([
      role({ branch: 'intern/old', start: '2025-07', end: '2025-09' }),
      role({ branch: 'intern/new', start: '2026-09' }),
    ])
    expect(
      rows.map((row) =>
        row.kind === 'year'
          ? `${row.year}`
          : `${row.message} ${row.date}`.trim(),
      ),
    ).toEqual([
      '2026',
      'end now',
      'middle',
      'start Sep',
      '2025',
      "Merge branch 'intern/old' Sep",
      'end',
      'middle',
      'start Jul',
      'init: career',
    ])
    const [head, , fork, merge] = commits(rows)
    expect(head).toMatchObject({ head: true, pieces: ['branchDown'] })
    expect(fork.pieces).toEqual(['branchUp', 'fork'])
    expect(merge).toMatchObject({ merge: true, mainTip: true, lane: 'main' })
    expect(merge.pieces).toEqual(['mainUp', 'mainDown', 'join'])
    // Main runs past the year marker between the fork and the merge.
    expect(rows[4]).toEqual({
      kind: 'year',
      year: '2025',
      pieces: ['mainUp', 'mainDown'],
    })
    expect(commits(rows).at(-1)?.pieces).toEqual(['mainUp'])
  })

  it('keeps main running beside branches below the newest merge', () => {
    const rows = commits(
      buildGitLog([
        role({ branch: 'intern/a', start: '2025-07', end: '2025-09' }),
        role({ branch: 'intern/b', start: '2026-03', end: '2026-05' }),
      ]),
    )
    const older = rows.filter((row) => row.role === 0 && !row.merge)
    for (const row of older)
      expect(row.pieces.slice(0, 2)).toEqual(['mainUp', 'mainDown'])
    expect(rows.filter((row) => row.mainTip)).toHaveLength(1)
  })

  it('gives every commit of the real content a unique hash', () => {
    const hashes = commits(buildGitLog(experience)).map(({ hash }) => hash)
    expect(new Set(hashes).size).toBe(hashes.length)
    expect(hashes.every((hash) => /^[0-9a-f]{7}$/.test(hash))).toBe(true)
  })
})

describe('commitHash', () => {
  it('is stable', () => {
    expect(commitHash('init: career')).toBe(commitHash('init: career'))
    expect(commitHash('a')).not.toBe(commitHash('b'))
  })
})

describe('roleFacts', () => {
  it('describes a merged role', () => {
    expect(roleFacts(role({ start: '2025-07', end: '2025-09' }))).toEqual({
      period: 'Jul to Sep 2025',
      length: '3 months',
      status: 'merged Sep 2025',
      open: false,
    })
    expect(roleFacts(role({ start: '2025-12', end: '2026-01' })).period).toBe(
      'Dec 2025 to Jan 2026',
    )
  })

  it('describes an open role', () => {
    expect(roleFacts(role({ start: '2026-09' }))).toEqual({
      period: 'Sep 2026 to now',
      length: 'ongoing',
      status: 'open, at HEAD',
      open: true,
    })
  })
})
