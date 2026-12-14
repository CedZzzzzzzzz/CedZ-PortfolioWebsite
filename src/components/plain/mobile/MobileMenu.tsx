import { useEffect, useRef, type CSSProperties } from 'react'
import { profile } from '../../../content/profile'
import { socials } from '../../../content/socials'
import { themeNames, themes } from '../../../theme/themes'
import { useWorkspaceDispatch } from '../../../state/useWorkspaceDispatch'
import { useWorkspaceState } from '../../../state/useWorkspaceState'
import { socialIcons } from '../socialIcons'
import { mobileSections } from './mobileSections'

interface MobileMenuProps {
  id: string
  open: boolean
  active: string
  onPick: (sectionId: string) => void
}

/** Full-screen menu that grows out of the island: layered panels, then the sections stagger in. */
export function MobileMenu({ id, open, active, onPick }: MobileMenuProps) {
  const { theme, resumeUrl } = useWorkspaceState()
  const dispatch = useWorkspaceDispatch()
  const firstItemRef = useRef<HTMLButtonElement>(null)
  const nextTheme = themes[(themes.indexOf(theme) + 1) % themes.length]
  const resume = resumeUrl || profile.resume

  useEffect(() => {
    if (open) firstItemRef.current?.focus({ preventScroll: true })
  }, [open])

  return (
    <div className={`m-menu${open ? ' open' : ''}`} id={id}>
      <div className="m-menu-layer" />
      <div className="m-menu-layer" />
      <nav className="m-menu-layer m-menu-panel" aria-label="Sections">
        <ul className="m-menu-list">
          {mobileSections.map((section, i) => (
            <li key={section.id}>
              <button
                ref={i === 0 ? firstItemRef : undefined}
                type="button"
                className={`m-menu-item${section.id === active ? ' active' : ''}`}
                style={{ '--i': i } as CSSProperties}
                aria-current={section.id === active ? 'location' : undefined}
                onClick={() => onPick(section.id)}
              >
                <span className="m-menu-text">{section.label}</span>
                {section.count !== undefined && <sup>{section.count}</sup>}
              </button>
            </li>
          ))}
        </ul>

        <div className="m-menu-foot">
          <p>Socials</p>
          <div className="m-menu-socials">
            {socials
              .filter((social) => social.url.trim())
              .map((social) => (
                <a
                  key={social.label}
                  className={`m-social-${social.label.toLowerCase()}`}
                  href={social.url}
                  aria-label={social.label}
                  {...(social.url.startsWith('http') && {
                    target: '_blank',
                    rel: 'noopener noreferrer',
                  })}
                >
                  <i
                    className={socialIcons[social.label] || 'fas fa-link'}
                    aria-hidden="true"
                  />
                </a>
              ))}
          </div>
          <div className="m-menu-actions">
            <a
              className="m-menu-pill primary"
              href={resume}
              target="_blank"
              rel="noopener noreferrer"
            >
              Résumé
            </a>
            <button
              type="button"
              className="m-menu-pill"
              aria-label={`Theme ${themeNames[theme]}, switch to ${themeNames[nextTheme]}`}
              onClick={() => dispatch({ type: 'set-theme', theme: nextTheme })}
            >
              {themeNames[theme]}
            </button>
            <button
              type="button"
              className="m-menu-pill"
              onClick={() =>
                dispatch({ type: 'set-plain-view', enabled: false })
              }
            >
              Terminal
            </button>
          </div>
        </div>
      </nav>
    </div>
  )
}
