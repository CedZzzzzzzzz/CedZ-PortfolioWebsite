import { useState, type CSSProperties, type MouseEvent } from 'react'
import { profile } from '../../../content/profile'
import { useIntro } from '../../../hooks/useIntro'
import { useNavigation } from '../../../hooks/useNavigation'
import { reached } from '../../../lib/intro'
import { useWorkspaceDispatch } from '../../../state/useWorkspaceDispatch'
import { useWorkspaceState } from '../../../state/useWorkspaceState'
import { DesktopIcon } from './DesktopIcon'
import { desktopSections } from './desktopSections'
import { ThemeMenu } from './ThemeMenu'

const navSections = desktopSections.filter((section) => section.icon)

interface DesktopNavBarProps {
  active: string
}

export function DesktopNavBar({ active }: DesktopNavBarProps) {
  const [expanded, setExpanded] = useState(true)
  const { phase, navLogoRef } = useIntro()
  // The intro holds the bar collapsed until its expand step, then opens it slowly.
  const open = expanded && reached(phase, 'expand')
  const barClass = [
    'dp-bar',
    open ? '' : 'collapsed',
    reached(phase, 'collapsed') ? '' : 'dp-bar-await',
    phase === 'collapsed' ? 'dp-bar-typing' : '',
    phase === 'expand' || phase === 'reveal' ? 'dp-bar-intro' : '',
  ]
    .filter(Boolean)
    .join(' ')
  const { resumeUrl } = useWorkspaceState()
  const dispatch = useWorkspaceDispatch()
  const nav = useNavigation()
  const file =
    desktopSections.find((section) => section.id === active)?.file ?? ''

  function go(event: MouseEvent<HTMLAnchorElement>, id: string) {
    event.preventDefault()
    nav.openFile(id)
  }

  return (
    <div className="dp-bar-slot">
      <header className="dp-bar-wrap">
        <div className={barClass}>
          <div className="dp-bar-start">
            <button
              type="button"
              className="dp-logo"
              aria-label={open ? 'Collapse navigation' : 'Open navigation'}
              aria-expanded={open}
              onClick={() => setExpanded((value) => !value)}
            >
              <img
                ref={navLogoRef}
                src="/Logo/Logo.png"
                alt=""
                width="54"
                height="54"
              />
            </button>
            {!open && (
              <span className="dp-path mono dp-pop">
                <span className="dp-accent">❯</span> ~/cedz-portfolio/{file}
              </span>
            )}
          </div>
          {open && (
            <>
              <nav className="dp-nav dp-pop" aria-label="Sections">
                {navSections.map((section, index) => {
                  const current = section.id === active
                  return (
                    <a
                      key={section.id}
                      className="dp-nav-a"
                      href={`#${section.id}`}
                      aria-label={section.label}
                      aria-current={current ? 'location' : undefined}
                      style={{ '--i': index } as CSSProperties}
                      onClick={(event) => go(event, section.id)}
                    >
                      {section.icon && <DesktopIcon name={section.icon} />}
                      <span className="dp-lbl" aria-hidden="true">
                        {section.label}
                      </span>
                    </a>
                  )
                })}
              </nav>
              <div className="dp-bar-end dp-pop dp-pop2">
                <a
                  className="dp-cv"
                  href={resumeUrl || profile.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="CV (opens in a new tab)"
                >
                  <DesktopIcon name="cv" size={18} />
                  CV
                </a>
                <ThemeMenu />
                <button
                  type="button"
                  className="dp-term mono"
                  aria-label="Terminal view"
                  onClick={() =>
                    dispatch({ type: 'set-plain-view', enabled: false })
                  }
                >
                  <span className="dp-term-glyph" aria-hidden="true">
                    &gt;_
                  </span>
                  <span aria-hidden="true">Terminal</span>
                </button>
              </div>
            </>
          )}
        </div>
      </header>
    </div>
  )
}
