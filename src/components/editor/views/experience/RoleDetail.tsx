import type { CSSProperties } from 'react'
import type { Experience } from '../../../../types/content'
import type { CommitRow } from '../../../../lib/experience/gitLog'
import { roleFacts } from '../../../../lib/experience/roleFacts'

interface RoleDetailProps {
  role: Experience
  lane: string
  commits: CommitRow[]
  selectedHash: string
  onSelect: (hash: string) => void
}

/** `git show` for one role: facts on the left, the story and its commits on the right. */
export function RoleDetail({
  role,
  lane,
  commits,
  selectedHash,
  onSelect,
}: RoleDetailProps) {
  const facts = roleFacts(role)
  return (
    <div className="role-detail" style={{ '--lane': lane } as CSSProperties}>
      <header className="role-detail-head">
        <div className="role-detail-branch">
          <span>{role.branch}</span>
          <span className={`role-detail-status${facts.open ? ' is-open' : ''}`}>
            {facts.status}
          </span>
        </div>
        <h4>{role.t}</h4>
        <p className="view-muted">{role.o}</p>
      </header>
      <div className="role-detail-body">
        <dl className="role-detail-facts">
          <div>
            <dt>period</dt>
            <dd>{facts.period}</dd>
          </div>
          <div>
            <dt>length</dt>
            <dd>{facts.length}</dd>
          </div>
          <div>
            <dt>commits</dt>
            <dd>{commits.length}</dd>
          </div>
        </dl>
        <div className="role-detail-story">
          <p className="experience-description">{role.d}</p>
          <div>
            <p className="role-detail-label">on this branch</p>
            <ol className="role-detail-commits">
              {commits.map((commit, index) => {
                const here = commit.hash === selectedHash
                const up = index > 0 || facts.open
                const down = index < commits.length - 1
                return (
                  <li key={commit.hash}>
                    <button
                      type="button"
                      className={here ? 'is-selected' : undefined}
                      aria-pressed={here}
                      onClick={() => onSelect(commit.hash)}
                    >
                      <span className="role-detail-rail" aria-hidden="true">
                        <span className={up ? 'is-line' : undefined} />
                        <span className="role-detail-dot" />
                        <span className={down ? 'is-line' : undefined} />
                      </span>
                      <span className="git-log-hash">{commit.hash}</span>
                      <span>{commit.message}</span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}
