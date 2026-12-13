import { useEffect, useRef, useState, type FocusEvent } from 'react'
import { profile } from '../../../content/profile'
import { socials } from '../../../content/socials'
import { useIntro } from '../../../hooks/useIntro'
import { useNavigation } from '../../../hooks/useNavigation'
import { useScrollProgress } from '../../../hooks/useScrollProgress'
import { useTrackedSection } from '../../../hooks/useTrackedSection'
import { reached } from '../../../lib/intro'
import { useWorkspaceState } from '../../../state/useWorkspaceState'
import { socialIcons } from '../socialIcons'
import { MobileIsland } from './MobileIsland'
import { MobileMenu } from './MobileMenu'
import { mobileSectionIds, mobileSections } from './mobileSections'
import './mobile.css'

const nameWords = profile.name.split(' ')
const nameFirstLine = nameWords.slice(0, 2).join(' ')
const nameSecondLine = nameWords.slice(2).join(' ')

export function MobileHero() {
  const { profileImage } = useWorkspaceState()
  const { phase } = useIntro()
  const nav = useNavigation()
  const progress = useScrollProgress()
  const [active, setTarget] = useTrackedSection(mobileSectionIds)
  const [menuOpen, setMenuOpen] = useState(false)
  const islandRef = useRef<HTMLButtonElement>(null)
  const label =
    mobileSections.find((section) => section.id === active)?.label ??
    mobileSections[0].label

  // The menu covers the page, so the page underneath must not scroll.
  useEffect(() => {
    if (!menuOpen) return
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
    }
  }, [menuOpen])

  function closeMenu() {
    setMenuOpen(false)
    islandRef.current?.focus({ preventScroll: true })
  }

  function pick(sectionId: string) {
    setTarget(sectionId)
    setMenuOpen(false)
    nav.openFile(sectionId)
  }

  function closeOnFocusOut(event: FocusEvent<HTMLElement>) {
    const next = event.relatedTarget
    if (menuOpen && next instanceof Node && !event.currentTarget.contains(next))
      setMenuOpen(false)
  }

  return (
    <section className="m-hero" id="plain-top" tabIndex={-1}>
      <div className="m-hero-photo">
        <picture>
          {!profileImage && (
            <source
              type="image/webp"
              srcSet="/Myself_Pics/marcus-pedrosa-portrait-480.webp 480w, /Myself_Pics/marcus-pedrosa-portrait-960.webp 960w"
              sizes="100vw"
            />
          )}
          <img
            src={profileImage || profile.photo}
            alt={profile.name}
            width="960"
            height="1080"
            decoding="async"
            fetchPriority="high"
          />
        </picture>
      </div>

      {/* Hidden until the intro logo lands on the island's logo. */}
      <header
        className={`m-hero-bar${reached(phase, 'collapsed') ? '' : ' m-bar-await'}`}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && menuOpen) closeMenu()
        }}
        onBlur={closeOnFocusOut}
      >
        <MobileMenu id="m-menu" open={menuOpen} active={active} onPick={pick} />
        <MobileIsland
          ref={islandRef}
          open={menuOpen}
          label={label}
          progress={progress}
          menuId="m-menu"
          onToggle={() => setMenuOpen(!menuOpen)}
        />
      </header>

      <div className="m-hero-body">
        <p className="m-eyebrow">Hi, I&apos;m</p>
        <h1 className="m-name">
          {nameFirstLine}
          <br />
          {nameSecondLine}
        </h1>
        <p className="m-role">
          I am a <strong>{profile.role}</strong>
        </p>

        <div className="m-socials">
          <span>Find me on</span>
          <div>
            {socials
              .filter((social) => social.label !== 'Email' && social.url.trim())
              .map((social) => (
                <a
                  key={social.label}
                  href={social.url}
                  aria-label={social.label}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i
                    className={socialIcons[social.label] || 'fas fa-link'}
                    aria-hidden="true"
                  />
                </a>
              ))}
          </div>
        </div>
      </div>
    </section>
  )
}
