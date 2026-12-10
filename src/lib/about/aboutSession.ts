import type { Profile } from '../../types/content'
import type { about as aboutContent } from '../../content/about'

export type AboutOutput =
  | { kind: 'text'; text: string; tone: 'strong' | 'muted' }
  | { kind: 'heading'; text: string }
  | { kind: 'pair'; key: string; text: string }
  | { kind: 'link'; text: string; href: string }

export interface AboutStep {
  command: string
  output: AboutOutput[]
}

/** The about page as a terminal session, one command per fact. */
export function buildAboutSession(
  about: typeof aboutContent,
  profile: Profile,
): AboutStep[] {
  return [
    {
      command: 'whoami',
      output: [
        { kind: 'text', text: profile.name.toLowerCase(), tone: 'strong' },
      ],
    },
    {
      command: 'cat about.md',
      output: [
        { kind: 'heading', text: '# hi, i build things end to end.' },
        { kind: 'text', text: about.intro, tone: 'muted' },
      ],
    },
    {
      command: 'about --focus',
      output: [{ kind: 'pair', key: 'focus', text: about.focus }],
    },
    {
      command: 'about --enjoys',
      output: [{ kind: 'pair', key: 'enjoys', text: about.enjoy }],
    },
    {
      command: 'about --goal',
      output: [{ kind: 'pair', key: 'goal', text: about.goal }],
    },
    {
      command: 'about --featured',
      output: [
        {
          kind: 'pair',
          key: 'featured',
          text: `${about.featuredProjectName}, ${about.featuredProject.charAt(0).toLowerCase()}${about.featuredProject.slice(1)}`,
        },
        {
          kind: 'link',
          text: new URL(about.featuredProjectUrl).host,
          href: about.featuredProjectUrl,
        },
      ],
    },
  ]
}

export interface SessionTiming {
  /** Delay before the first command. */
  startMs: number
  charMs: number
  /** Gap between a typed command and its first output line. */
  pauseMs: number
  /** Gap between output lines of one command. */
  lineMs: number
  /** Gap between the last output line and the next command. */
  nextMs: number
}

export const sessionTiming: SessionTiming = {
  startMs: 300,
  charMs: 38,
  pauseMs: 260,
  lineMs: 240,
  nextMs: 420,
}

export interface SessionLine {
  key: string
  kind: 'command' | 'output'
  command?: { text: string; typing: boolean }
  output?: AboutOutput
}

export interface SessionFrame {
  lines: SessionLine[]
  done: boolean
}

/** Milliseconds until the whole session has printed. */
export function sessionLength(steps: AboutStep[], timing: SessionTiming) {
  return steps.reduce(
    (t, step) =>
      t +
      step.command.length * timing.charMs +
      timing.pauseMs +
      (step.output.length - 1) * timing.lineMs +
      timing.nextMs,
    timing.startMs,
  )
}

/** What the session shows `elapsed` ms after it starts. */
export function sessionAt(
  steps: AboutStep[],
  timing: SessionTiming,
  elapsed: number,
): SessionFrame {
  const lines: SessionLine[] = []
  let t = timing.startMs
  steps.forEach((step, index) => {
    if (elapsed < t) {
      t = Infinity
      return
    }
    const typedAt = t + step.command.length * timing.charMs
    const firstOutput = typedAt + timing.pauseMs
    const chars = Math.min(
      step.command.length,
      Math.floor((elapsed - t) / timing.charMs),
    )
    lines.push({
      key: `command-${index}`,
      kind: 'command',
      command: {
        text: step.command.slice(0, chars),
        typing: elapsed < firstOutput,
      },
    })
    step.output.forEach((output, i) => {
      if (elapsed >= firstOutput + i * timing.lineMs)
        lines.push({ key: `output-${index}-${i}`, kind: 'output', output })
    })
    t = firstOutput + (step.output.length - 1) * timing.lineMs + timing.nextMs
  })
  return { lines, done: elapsed >= sessionLength(steps, timing) }
}
