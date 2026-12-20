import { useCallback } from 'react'
import { flushSync } from 'react-dom'
import { useReducedMotion } from './useReducedMotion'

/**
 * Runs a theme change inside a view transition, so the new colors sweep out
 * in a circle from the control that made the change. Browsers without the
 * View Transitions API, and reduced-motion users, get the change at once.
 */
export function useThemeTransition() {
  const reduced = useReducedMotion()
  return useCallback(
    (origin: Element, change: () => void) => {
      if (reduced || !document.startViewTransition) {
        change()
        return
      }
      const rect = origin.getBoundingClientRect()
      const root = document.documentElement.style
      root.setProperty('--vt-x', `${rect.left + rect.width / 2}px`)
      root.setProperty('--vt-y', `${rect.top + rect.height / 2}px`)
      document.startViewTransition(() => flushSync(change))
    },
    [reduced],
  )
}
