import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  introStorageKey,
  introTimeline,
  shouldPlayIntro,
  type IntroPhase,
} from '../lib/intro'
import { readStoredJson, writeStoredJson } from '../lib/storage'
import { IntroContext } from './introContext'
import { useWorkspaceState } from './useWorkspaceState'

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean'
}

function matches(query: string) {
  return window.matchMedia?.(query).matches ?? false
}

function seenBefore() {
  try {
    return readStoredJson(
      window.sessionStorage,
      introStorageKey,
      false,
      isBoolean,
    )
  } catch {
    // No storage means no way to remember the visit, so never play.
    return true
  }
}

function rememberSeen() {
  try {
    writeStoredJson(window.sessionStorage, introStorageKey, true)
  } catch {
    // Storage blocked: a refresh can replay the intro.
  }
}

/**
 * Runs the boot intro on the first load of the portfolio view in a tab and
 * shares its phase with the nav and hero. Session storage keeps a refresh from
 * replaying it, while a new tab or window plays it again.
 */
export function IntroProvider({ children }: { children: ReactNode }) {
  const { plainView } = useWorkspaceState()
  // Decided once, on load: switching views later never starts the intro.
  const [plays] = useState(() =>
    shouldPlayIntro({
      seen: seenBefore(),
      reducedMotion: matches('(prefers-reduced-motion: reduce)'),
      plainView,
      deepLink: window.location.hash.length > 1,
    }),
  )
  const [phase, setPhase] = useState<IntroPhase>(plays ? 'boot' : 'done')
  const navLogoRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    if (!plays) return
    // Saved at the start, so a reload mid-intro does not replay it.
    rememberSeen()
    // Runs to the end: no key, tap or scroll cuts it short.
    const timers = introTimeline.map(([next, at]) =>
      window.setTimeout(() => setPhase(next), at),
    )
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [plays])

  const value = useMemo(() => ({ phase, navLogoRef }), [phase])
  return <IntroContext.Provider value={value}>{children}</IntroContext.Provider>
}
