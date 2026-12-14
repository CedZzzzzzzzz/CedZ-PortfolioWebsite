import { useMemo, useState } from 'react'
import { portfolioExperience } from '../../../content/portfolioExperience'
import { buildGitLog, type CommitRow } from '../../../lib/experience/gitLog'
import { useStepper } from '../../../hooks/useStepper'
import { useTypewriter } from '../../../hooks/useTypewriter'
import { useMotionEnabled } from '../../motion/useMotionEnabled'
import { GitLogLine } from './experience/GitLogLine'
import { RoleDetail } from './experience/RoleDetail'
import { RoleEmpty } from './experience/RoleEmpty'
import './experience/experience.css'

const command = 'git log --graph --oneline experience'
const lineMs = 80
/** Branch colours from the theme, newest role first. */
const lanes = ['var(--ac2)', 'var(--ok)', 'var(--warn)']

export function ExperienceView() {
  const animate = useMotionEnabled()
  const rows = useMemo(() => buildGitLog(portfolioExperience), [])
  const [selected, setSelected] = useState<string | null>(null)
  const typed = useTypewriter(command, true, !animate)
  const shown = useStepper(typed.complete ? rows.length : 0, lineMs, animate)
  const printing = animate && shown < rows.length

  const laneOf = (role: number | null) =>
    role === null ? 'var(--fg)' : lanes[role % lanes.length]
  const commits = rows.filter((row): row is CommitRow => row.kind === 'commit')
  const current = commits.find((row) => row.hash === selected)
  const role = current?.role ?? null

  return (
    <article className="content-view experience-log">
      <header className="content-view-header">
        <h3>experience</h3>
        <span>~/cedz-portfolio/experience.md</span>
      </header>
      <p className="experience-log-command">
        <span className="experience-log-prompt" aria-hidden="true">
          ❯
        </span>{' '}
        <span aria-label={command}>{typed.text}</span>
        {printing && (
          <span className="experience-log-caret" aria-hidden="true" />
        )}
      </p>
      <div className="experience-log-layout">
        <ol className="git-log" aria-label="Experience as a git log">
          {rows.map((row, index) => (
            <GitLogLine
              key={row.kind === 'year' ? `year-${row.year}` : row.hash}
              row={row}
              branch={
                row.kind === 'commit' && row.role !== null
                  ? portfolioExperience[row.role].branch
                  : null
              }
              lane={laneOf(row.kind === 'commit' ? row.role : null)}
              shown={index < shown}
              landing={printing && index === shown - 1}
              selected={row.kind === 'commit' && row.hash === selected}
              onSelect={() =>
                row.kind === 'commit' &&
                setSelected(row.hash === selected ? null : row.hash)
              }
            />
          ))}
        </ol>
        <section
          className="experience-log-detail"
          aria-live="polite"
          aria-label="Selected role"
        >
          {role === null || !current ? (
            <RoleEmpty />
          ) : (
            <RoleDetail
              role={portfolioExperience[role]}
              lane={laneOf(role)}
              commits={commits.filter(
                (row) => row.role === role && row.lane === 'branch',
              )}
              selectedHash={current.hash}
              onSelect={setSelected}
            />
          )}
        </section>
      </div>
    </article>
  )
}
