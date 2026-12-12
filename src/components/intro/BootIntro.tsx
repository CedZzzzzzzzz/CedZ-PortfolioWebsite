import { useEffect, useRef } from 'react'
import { projects } from '../../content/projects'
import { useIntro } from '../../hooks/useIntro'
import { glideTransform, reached } from '../../lib/intro'
import { useWorkspaceState } from '../../state/useWorkspaceState'
import { LogoMark } from './LogoMark'
import './intro.css'

/** First-visit overlay: boot lines and a drawn logo that glides into the nav. */
export function BootIntro() {
  const { phase, skip, navLogoRef } = useIntro()
  const { theme } = useWorkspaceState()
  const logoRef = useRef<SVGSVGElement>(null)
  const gliding = reached(phase, 'glide')

  useEffect(() => {
    const logo = logoRef.current
    const target = navLogoRef.current
    // No nav yet (its chunk still loading): the logo just fades out instead.
    if (!gliding || !logo || !target) return
    const { x, y, scale } = glideTransform(
      logo.getBoundingClientRect(),
      target.getBoundingClientRect(),
    )
    const glide = logo.animate(
      [
        { transform: 'none' },
        { transform: `translate(${x}px, ${y}px) scale(${scale})` },
      ],
      {
        duration: 800,
        easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
        fill: 'forwards',
      },
    )
    return () => glide.cancel()
  }, [gliding, navLogoRef])

  if (reached(phase, 'expand')) return null
  return (
    <div className={`boot-intro is-${phase}`}>
      <LogoMark ref={logoRef} className="boot-logo" />
      <div className="boot-lines" aria-hidden="true">
        <p>
          <span className="boot-typed">
            <span className="boot-accent">❯</span> boot cedz.portfolio
          </span>
          <span className="boot-caret">█</span>
        </p>
        <p className="boot-line" style={{ animationDelay: '1700ms' }}>
          <span className="boot-ok">[ ok ]</span> mounted ~/cedz-portfolio
        </p>
        <p className="boot-line" style={{ animationDelay: '2100ms' }}>
          <span className="boot-ok">[ ok ]</span> theme {theme},{' '}
          {projects.length} projects
        </p>
        <p className="boot-line boot-open" style={{ animationDelay: '2500ms' }}>
          <span className="boot-accent">❯</span> open portfolio
        </p>
      </div>
      <button type="button" className="boot-skip" onClick={skip}>
        skip intro ›
      </button>
    </div>
  )
}
