import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { prefersLightScheme } from '../../../hooks/useFollowSystemScheme'
import { useThemeTransition } from '../../../hooks/useThemeTransition'
import { accentNames, accents, themeFor } from '../../../theme/appearance'
import type { Accent } from '../../../types/navigation'
import { useWorkspaceState } from '../../../state/useWorkspaceState'
import { useWorkspaceDispatch } from '../../../state/useWorkspaceDispatch'
import { DesktopIcon } from './DesktopIcon'

type Scheme = 'light' | 'dark'

const schemes: readonly Scheme[] = ['light', 'dark']
const schemeNames: Record<Scheme, string> = { light: 'Light', dark: 'Dark' }

/** Thumbnail colors (background, top bar, text line), from the .dp palettes. */
const lightPreviews: Record<Accent, readonly [string, string, string]> = {
  graphite: ['#f5f6f8', '#ffffff', '#1f2937'],
  blue: ['#f5f6f8', '#ffffff', '#0f2a5c'],
  tokyo: ['#f5f6f8', '#ffffff', '#3a0f1c'],
  fire: ['#f5f6f8', '#ffffff', '#3d1f05'],
  scar: ['#f5f6f8', '#ffffff', '#3a0a12'],
}
const darkPreviews: Record<Accent, readonly [string, string, string]> = {
  graphite: ['#000000', '#111111', '#e8e8e8'],
  blue: ['#070d1f', '#0b1430', '#d4e4ff'],
  tokyo: ['#09090d', '#150c10', '#ece3e3'],
  fire: ['#110500', '#1b0902', '#ffead2'],
  scar: ['#0d0608', '#1e0c0e', '#f5f2f0'],
}

/** Accent pairs (--ac, --ac2) per scheme, for thumbnails and swatches. */
const swatches: Record<Scheme, Record<Accent, readonly [string, string]>> = {
  light: {
    graphite: ['#111827', '#6b7280'],
    blue: ['#0a63c9', '#1f6fd6'],
    tokyo: ['#c8102e', '#d0405a'],
    fire: ['#a84300', '#b85c00'],
    scar: ['#b8002a', '#8f0020'],
  },
  dark: {
    graphite: ['#f2f2f2', '#9a9a9a'],
    blue: ['#4da3ff', '#7ee0ff'],
    tokyo: ['#ff2e4d', '#ff7a8a'],
    fire: ['#ff6a00', '#ffc400'],
    scar: ['#ff3158', '#d00028'],
  },
}

/** Radio-group arrow keys: the index to move to, or null for other keys. */
function stepIndex(key: string, index: number, length: number) {
  if (key === 'ArrowDown' || key === 'ArrowRight') return (index + 1) % length
  if (key === 'ArrowUp' || key === 'ArrowLeft')
    return (index + length - 1) % length
  if (key === 'Home') return 0
  if (key === 'End') return length - 1
  return null
}

export function ThemeMenu() {
  const { theme, accent, followSystem } = useWorkspaceState()
  const dispatch = useWorkspaceDispatch()
  const transition = useThemeTransition()
  const [open, setOpen] = useState(false)
  const [hovered, setHovered] = useState<Accent | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const modeButtons = useRef<Array<HTMLButtonElement | null>>([])
  const accentButtons = useRef<Array<HTMLButtonElement | null>>([])
  const menuId = useId()
  const titleId = useId()
  const systemId = useId()
  const accentId = useId()
  const scheme: Scheme = theme === 'light' ? 'light' : 'dark'
  const summary = `${schemeNames[scheme]}, ${accentNames[accent]}`

  useEffect(() => {
    if (!open) return
    modeButtons.current
      .find((button) => button?.getAttribute('aria-checked') === 'true')
      ?.focus()
    function closeOutside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  function close() {
    setOpen(false)
    trigger.current?.focus()
  }

  function pickScheme(next: Scheme, origin: Element) {
    transition(origin, () =>
      dispatch({
        type: 'set-theme',
        theme: themeFor(next === 'light', accent),
      }),
    )
  }

  function pickAccent(next: Accent, origin: Element) {
    transition(origin, () => dispatch({ type: 'set-accent', accent: next }))
  }

  function onModeKey(event: KeyboardEvent, index: number) {
    const next = stepIndex(event.key, index, schemes.length)
    if (next === null) return
    event.preventDefault()
    const button = modeButtons.current[next]
    if (!button) return
    button.focus()
    pickScheme(schemes[next], button)
  }

  function onAccentKey(event: KeyboardEvent, index: number) {
    const next = stepIndex(event.key, index, accents.length)
    if (next === null) return
    event.preventDefault()
    const button = accentButtons.current[next]
    if (!button) return
    button.focus()
    pickAccent(accents[next], button)
  }

  return (
    <div
      ref={root}
      className="dp-theme"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.stopPropagation()
          close()
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="dp-theme-btn"
        aria-label={`Appearance: ${summary}`}
        title={`Appearance: ${summary}`}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        <DesktopIcon name="palette" size={19} strokeWidth={1.8} />
        <span className="dp-theme-dot" aria-hidden="true" />
      </button>
      {open && (
        <div
          id={menuId}
          className="dp-theme-menu"
          role="dialog"
          aria-labelledby={titleId}
        >
          <p className="dp-theme-label" id={titleId}>
            Appearance
          </p>
          <div
            className="dp-theme-modes"
            role="radiogroup"
            aria-labelledby={titleId}
          >
            {schemes.map((id, index) => {
              const [bg, bar, line] = (
                id === 'light' ? lightPreviews : darkPreviews
              )[accent]
              const checked = id === scheme
              return (
                <button
                  key={id}
                  ref={(element) => {
                    modeButtons.current[index] = element
                  }}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  tabIndex={checked ? 0 : -1}
                  className="dp-theme-mode"
                  onClick={(event) => pickScheme(id, event.currentTarget)}
                  onKeyDown={(event) => onModeKey(event, index)}
                >
                  <span
                    className="dp-theme-thumb"
                    aria-hidden="true"
                    style={{ background: bg }}
                  >
                    <span style={{ background: bar }} />
                    <span style={{ background: line }} />
                    <span style={{ background: swatches[id][accent][0] }} />
                  </span>
                  {schemeNames[id]}
                </button>
              )
            })}
          </div>
          <div className="dp-theme-system">
            <span id={systemId}>
              Match system
              <small>Light or Dark, following your device</small>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={followSystem}
              aria-labelledby={systemId}
              className="dp-switch"
              onClick={(event) =>
                transition(event.currentTarget, () =>
                  dispatch({
                    type: 'set-follow-system',
                    enabled: !followSystem,
                    prefersLight: prefersLightScheme(),
                  }),
                )
              }
            >
              <span />
            </button>
          </div>
          <div className="dp-theme-sep" aria-hidden="true" />
          <p className="dp-theme-label" id={accentId}>
            Accent color
          </p>
          <div className="dp-theme-accents">
            <div
              className="dp-theme-dots"
              role="radiogroup"
              aria-labelledby={accentId}
              onMouseLeave={() => setHovered(null)}
            >
              {accents.map((id, index) => {
                const [ac, ac2] = swatches[scheme][id]
                const checked = id === accent
                return (
                  <button
                    key={id}
                    ref={(element) => {
                      accentButtons.current[index] = element
                    }}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    aria-label={accentNames[id]}
                    tabIndex={checked ? 0 : -1}
                    className="dp-theme-swatch"
                    onClick={(event) => pickAccent(id, event.currentTarget)}
                    onKeyDown={(event) => onAccentKey(event, index)}
                    onMouseEnter={() => setHovered(id)}
                    onFocus={() => setHovered(id)}
                    onBlur={() => setHovered(null)}
                  >
                    <span
                      style={{
                        background: `linear-gradient(135deg, ${ac} 0 50%, ${ac2} 50% 100%)`,
                      }}
                    />
                  </button>
                )
              })}
            </div>
            <span className="dp-theme-accent-name" aria-hidden="true">
              {accentNames[hovered ?? accent]}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
