import { describe, expect, it } from 'vitest'
import {
  glideTransform,
  introTimeline,
  reached,
  shouldPlayIntro,
  type IntroConditions,
} from './intro'

const firstVisit: IntroConditions = {
  seen: false,
  reducedMotion: false,
  desktop: true,
  plainView: true,
  deepLink: false,
}

describe('shouldPlayIntro', () => {
  it('plays on a first desktop visit to the portfolio view', () => {
    expect(shouldPlayIntro(firstVisit)).toBe(true)
  })
  it.each([
    ['a returning visitor', { seen: true }],
    ['reduced motion', { reducedMotion: true }],
    ['a phone', { desktop: false }],
    ['the terminal view', { plainView: false }],
    ['a #section link', { deepLink: true }],
  ])('skips for %s', (_, change) => {
    expect(shouldPlayIntro({ ...firstVisit, ...change })).toBe(false)
  })
})

describe('reached', () => {
  it('compares phases in timeline order', () => {
    expect(reached('collapsed', 'glide')).toBe(true)
    expect(reached('glide', 'glide')).toBe(true)
    expect(reached('glide', 'expand')).toBe(false)
    expect(reached('done', 'reveal')).toBe(true)
  })
  it('lists the timeline in order and ends on done', () => {
    const times = introTimeline.map(([, at]) => at)
    expect(times).toEqual([...times].sort((a, b) => a - b))
    expect(introTimeline.at(-1)?.[0]).toBe('done')
  })
})

describe('glideTransform', () => {
  it('centres the SVG on the PNG and matches the size of the C', () => {
    const svg = { left: 490, top: 230, width: 300, height: 219 }
    const png = { left: 38, top: 18, width: 54, height: 54 }
    const move = glideTransform(svg, png)
    expect(move.x).toBe(65 - 640)
    expect(move.y).toBeCloseTo(45 - 339.5)
    // the C: 300px * 565/590 in the SVG, 54px * 565/1254 in the PNG
    expect(300 * (565 / 590) * move.scale).toBeCloseTo(54 * (565 / 1254))
  })
})
