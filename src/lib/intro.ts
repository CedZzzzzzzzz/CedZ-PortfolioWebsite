export const introStorageKey = 'cedz-intro-seen'

export type IntroPhase =
  'boot' | 'glide' | 'collapsed' | 'expand' | 'reveal' | 'done'

const phaseOrder: readonly IntroPhase[] = [
  'boot',
  'glide',
  'collapsed',
  'expand',
  'reveal',
  'done',
]

/** When each phase after boot starts, in ms from the start of the intro. */
export const introTimeline: readonly (readonly [IntroPhase, number])[] = [
  ['glide', 3600],
  ['collapsed', 4400],
  ['expand', 5800],
  ['reveal', 6400],
  ['done', 7800],
]

export function reached(phase: IntroPhase, target: IntroPhase) {
  return phaseOrder.indexOf(phase) >= phaseOrder.indexOf(target)
}

export interface IntroConditions {
  /** Already played in this tab: a refresh or an in-site return skips it. */
  seen: boolean
  reducedMotion: boolean
  plainView: boolean
  /** A #section link means the visitor came for that section, not the intro. */
  deepLink: boolean
}

export function shouldPlayIntro(conditions: IntroConditions) {
  return (
    !conditions.seen &&
    !conditions.reducedMotion &&
    conditions.plainView &&
    !conditions.deepLink
  )
}

/**
 * Where a hero is in the intro: hidden before `start`, animating in from
 * `start` until the intro ends, then left alone.
 */
export function heroStage(phase: IntroPhase, start: IntroPhase) {
  if (phase === 'done') return null
  return reached(phase, start) ? 'reveal' : 'wait'
}

type Box = Pick<DOMRectReadOnly, 'left' | 'top' | 'width' | 'height'>

/**
 * The move that lands the intro's SVG logo on the nav's Logo.png. The C spans
 * 565 of the SVG's 590 viewBox units, and 565 of the PNG's 1254 pixels.
 */
export function glideTransform(from: Box, to: Box) {
  return {
    x: to.left + to.width / 2 - (from.left + from.width / 2),
    y: to.top + to.height / 2 - (from.top + from.height / 2),
    scale: (to.width * 590) / (1254 * from.width),
  }
}
