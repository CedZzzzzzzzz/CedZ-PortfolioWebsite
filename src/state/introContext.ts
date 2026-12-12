import { createContext, type RefObject } from 'react'
import type { IntroPhase } from '../lib/intro'

export interface IntroControls {
  phase: IntroPhase
  skip: () => void
  /** The nav's logo image: where the intro logo lands. */
  navLogoRef: RefObject<HTMLImageElement>
}

// Without a provider (tests, embeds) the page renders as if the intro already ran.
export const IntroContext = createContext<IntroControls>({
  phase: 'done',
  skip: () => {},
  navLogoRef: { current: null },
})
