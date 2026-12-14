import { forwardRef } from 'react'
import { profile } from '../../../content/profile'
import { useIntro } from '../../../hooks/useIntro'

// Circumference of the progress ring (r = 7).
const RING = 2 * Math.PI * 7
const shortName = profile.name.split(' ').slice(0, 2).join(' ')

interface MobileIslandProps {
  open: boolean
  label: string
  progress: number
  menuId: string
  onToggle: () => void
}

/** Black pill at the top: the current section and scroll progress, and the menu toggle. */
export const MobileIsland = forwardRef<HTMLButtonElement, MobileIslandProps>(
  function MobileIsland({ open, label, progress, menuId, onToggle }, ref) {
    const { navLogoRef } = useIntro()

    return (
      <button
        ref={ref}
        type="button"
        className={`m-island${open ? ' open' : ''}`}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? 'Close menu' : `Menu, current section ${label}`}
        onClick={onToggle}
      >
        {/* The boot intro's logo glides onto this image. */}
        <span className="m-island-logo">
          <img
            ref={navLogoRef}
            src="/Logo/Logo.png"
            alt=""
            width="52"
            height="52"
          />
        </span>
        <span className="m-island-label" aria-hidden="true">
          <span>{label}</span>
          <span>{shortName}</span>
        </span>
        <span className="m-island-icon" aria-hidden="true">
          <svg className="m-island-ring" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="7" />
            <circle
              cx="12"
              cy="12"
              r="7"
              strokeDasharray={RING}
              strokeDashoffset={RING * (1 - progress)}
            />
          </svg>
          <svg className="m-island-close" viewBox="0 0 24 24">
            <path d="M7 7l10 10M17 7L7 17" />
          </svg>
        </span>
      </button>
    )
  },
)
