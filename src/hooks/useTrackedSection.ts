import { useEffect, useState } from 'react'
import { useActiveSection } from './useActiveSection'

/**
 * The section in view, plus a setter for a tapped section. While a tapped
 * section scrolls into view it stays current, instead of stopping at every
 * section the page passes. `ids` must be stable.
 */
export function useTrackedSection(ids: readonly string[]) {
  const active = useActiveSection(ids)
  const [target, setTarget] = useState<string | null>(null)

  useEffect(() => {
    if (target === null) return
    const release = () => setTarget(null)
    window.addEventListener('scrollend', release)
    window.addEventListener('touchstart', release, { passive: true })
    window.addEventListener('wheel', release, { passive: true })
    return () => {
      window.removeEventListener('scrollend', release)
      window.removeEventListener('touchstart', release)
      window.removeEventListener('wheel', release)
    }
  }, [target])

  return [target ?? active, setTarget] as const
}
