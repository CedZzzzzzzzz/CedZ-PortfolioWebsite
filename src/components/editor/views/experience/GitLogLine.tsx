import type { CSSProperties } from 'react'
import type { GitLogRow } from '../../../../lib/experience/gitLog'
import { GitGraphCell } from './GitGraphCell'

interface GitLogLineProps {
  row: GitLogRow
  branch: string | null
  lane: string
  shown: boolean
  landing: boolean
  selected: boolean
  onSelect: () => void
}

export function GitLogLine({
  row,
  branch,
  lane,
  shown,
  landing,
  selected,
  onSelect,
}: GitLogLineProps) {
  const style = { '--lane': lane } as CSSProperties
  const state = `${shown ? '' : ' is-hidden'}${landing ? ' is-landing' : ''}`

  if (row.kind === 'year')
    return (
      <li className={`git-log-year${state}`} style={style} aria-hidden={!shown}>
        <GitGraphCell pieces={row.pieces} />
        <span>{row.year}</span>
      </li>
    )

  const clickable = row.role !== null
  const content = (
    <>
      <GitGraphCell
        pieces={row.pieces}
        dot={{
          lane: row.lane,
          merge: row.merge,
          filled: row.merge || selected,
        }}
      />
      <span className="git-log-hash">{row.hash}</span>
      <span className="git-log-message">
        {row.head && branch && (
          <span className="git-log-ref git-log-ref-head">
            HEAD -&gt; {branch}
          </span>
        )}
        {row.mainTip && (
          <span className="git-log-ref git-log-ref-main">main</span>
        )}
        <span className={row.merge || !clickable ? 'git-log-quiet' : undefined}>
          {row.message}
        </span>
      </span>
      <span className="git-log-date">{row.date}</span>
    </>
  )

  return (
    <li className={`git-log-line${state}`} style={style} aria-hidden={!shown}>
      {clickable ? (
        <button
          type="button"
          className={`git-log-commit${selected ? ' is-selected' : ''}`}
          aria-pressed={selected}
          tabIndex={shown ? undefined : -1}
          onClick={onSelect}
        >
          {content}
        </button>
      ) : (
        <div className="git-log-commit">{content}</div>
      )}
    </li>
  )
}
