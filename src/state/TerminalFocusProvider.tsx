import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { TerminalFocusContext } from './terminalFocusContext'

export function TerminalFocusProvider({ children }: { children: ReactNode }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [terminalOpen, setTerminalOpen] = useState(true)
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
    [terminalOpen],
  )
  return (
    <TerminalFocusContext.Provider value={value}>
      {children}
    </TerminalFocusContext.Provider>
  )
}
