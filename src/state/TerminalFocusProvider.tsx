import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useStoredState } from '../hooks/useStoredState'
import { TerminalFocusContext } from './terminalFocusContext'

export function TerminalFocusProvider({ children }: { children: ReactNode }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [terminalOpen, setTerminalOpen] = useStoredState(
    'cedz-terminal-open',
    true,
    (value): value is boolean => typeof value === 'boolean',
  )
  const focusAfterOpen = useRef(false)
  // A hidden input cannot take focus, so wait for the column to show.
  useEffect(() => {
    if (terminalOpen && focusAfterOpen.current) {
      focusAfterOpen.current = false
      inputRef.current?.focus()
    }
  }, [terminalOpen])
  const value = useMemo(
    () => ({
      inputRef,
      terminalOpen,
      setTerminalOpen,
      focusTerminal: () => {
        if (terminalOpen) {
          inputRef.current?.focus()
          return
        }
        focusAfterOpen.current = true
        setTerminalOpen(true)
      },
    }),
    [terminalOpen, setTerminalOpen],
  )
  return (
    <TerminalFocusContext.Provider value={value}>
      {children}
    </TerminalFocusContext.Provider>
  )
}
