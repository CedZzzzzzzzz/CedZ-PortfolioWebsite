import { useEffect, useRef, useState } from 'react'
import type { RenderMode } from '../../types/model'

const MODES: [RenderMode, string][] = [
  ['studio', 'lit, true colours'],
  ['blueprint', 'line drawing'],
  ['halftone', 'print dots'],
  ['ascii', 'terminal glyphs'],
]

interface RenderModeMenuProps {
  mode: RenderMode
  onChange(mode: RenderMode): void
}

/** A small listbox that opens upward from the toolbar. */
export function RenderModeMenu({ mode, onChange }: RenderModeMenuProps) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  return (
    <div
      ref={root}
      className="model-mode"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return
        event.stopPropagation()
        setOpen(false)
      }}
    >
      <button
        type="button"
        className="model-button model-mode-button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="model-mode-label">mode</span>
        {mode}
        <svg
          className="model-caret"
          width="10"
          height="10"
          viewBox="0 0 10 10"
          aria-hidden="true"
        >
          <path
            d="M2 6.5 5 3.5 8 6.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open && (
        <div
          className="model-mode-menu"
          role="listbox"
          aria-label="Render mode"
        >
          {MODES.map(([value, description]) => (
            <button
              key={value}
              type="button"
              role="option"
              aria-selected={value === mode}
              className="model-mode-option"
              onClick={() => {
                onChange(value)
                setOpen(false)
              }}
            >
              <span className="model-mode-name">{value}</span>
              <span className="model-mode-description">{description}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
