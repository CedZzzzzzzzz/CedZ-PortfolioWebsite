import { createContext, type RefObject } from 'react'

export const TerminalFocusContext = createContext<{
  inputRef: RefObject<HTMLInputElement>
  /** Opens the terminal column if it is hidden, then focuses its input. */
  focusTerminal: () => void
  terminalOpen: boolean
  setTerminalOpen: (open: boolean) => void
} | null>(null)
