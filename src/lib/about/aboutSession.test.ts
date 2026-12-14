import { describe, expect, it } from 'vitest'
import { about } from '../../content/about'
import { profile } from '../../content/profile'
import {
  buildAboutSession,
  sessionAt,
  sessionLength,
  type SessionTiming,
} from './aboutSession'

const timing: SessionTiming = {
  startMs: 100,
  charMs: 10,
  pauseMs: 50,
  lineMs: 20,
  nextMs: 30,
}
const steps = buildAboutSession(about, profile)

describe('buildAboutSession', () => {
  it('turns the about content into commands', () => {
    expect(steps.map(({ command }) => command)).toEqual([
      'whoami',
      'cat about.md',
      'about --focus',
      'about --enjoys',
      'about --goal',
      'about --featured',
    ])
    expect(steps[0].output[0]).toMatchObject({
      text: 'marcus cedric s. pedrosa',
    })
    expect(steps.at(-1)?.output.at(-1)).toEqual({
      kind: 'link',
      text: 'quantis-f1.tech',
      href: about.featuredProjectUrl,
    })
  })
})

describe('sessionAt', () => {
  it('shows nothing before the first command', () => {
    expect(sessionAt(steps, timing, 50)).toEqual({ lines: [], done: false })
  })

  it('types a command, then prints its output line by line', () => {
    const typing = sessionAt(steps, timing, 130).lines
    expect(typing).toEqual([
      {
        key: 'command-0',
        kind: 'command',
        command: { text: 'who', typing: true },
      },
    ])
    // whoami typed at 160, output at 210.
    const printed = sessionAt(steps, timing, 210).lines
    expect(printed.map(({ kind }) => kind)).toEqual(['command', 'output'])
    expect(printed[0].command).toEqual({ text: 'whoami', typing: false })
  })

  it('is complete, with every line, once the session length has passed', () => {
    const end = sessionLength(steps, timing)
    expect(sessionAt(steps, timing, end - 1).done).toBe(false)
    const frame = sessionAt(steps, timing, end)
    expect(frame.done).toBe(true)
    expect(frame.lines).toHaveLength(
      steps.reduce((n, step) => n + 1 + step.output.length, 0),
    )
    expect(sessionAt(steps, timing, Infinity)).toEqual(frame)
  })
})
