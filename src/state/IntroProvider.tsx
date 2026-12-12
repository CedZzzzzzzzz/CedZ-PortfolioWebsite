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
      window.localStorage,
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
    writeStoredJson(window.localStorage, introStorageKey, true)
  } catch {
    // Storage blocked: the intro can play again next visit.
  }
}

/** Runs the first-visit boot intro and shares its phase with the nav and hero. */
export function IntroProvider({ children }: { children: ReactNode }) {
  const { plainView } = useWorkspaceState()
  // Decided once, on load: switching views later never starts the intro.
  const [plays] = useState(() =>
    shouldPlayIntro({
      seen: seenBefore(),
      reducedMotion: matches('(prefers-reduced-motion: reduce)'),
      desktop: matches('(min-width: 769px)'),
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
    const timers = introTimeline.map(([next, at]) =>
      window.setTimeout(
        () => setPhase((current) => (current === 'done' ? current : next)),
        at,
      ),
    )
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [plays])

  const playing = phase !== 'done'
  useEffect(() => {
    if (!playing) return
    const skip = () => setPhase('done')
    window.addEventListener('keydown', skip)
    window.addEventListener('pointerdown', skip)
    return () => {
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
    }
  }, [playing])

  const value = useMemo(
    () => ({ phase, skip: () => setPhase('done'), navLogoRef }),
    [phase],
  )
  return <IntroContext.Provider value={value}>{children}</IntroContext.Provider>
}
