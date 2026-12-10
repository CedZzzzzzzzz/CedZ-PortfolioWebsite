import { describe, expect, it } from 'vitest'
import { commandRegistry } from './registry'
import { commandContent } from '../terminal/commandContent'
import { themes } from '../../theme/themes'
import { createAskCommand } from './ask'

const context = {
  content: commandContent,
  themes,
  activeFileId: 'about',
  github: null,
  commands: commandRegistry.commands,
}
describe('remaining commands', () => {
  it.each(['about', 'experience', 'skills', 'projects', 'resume', 'contact'])(
    '%s opens its page synchronously',
    (name) => {
      const result = commandRegistry.execute(name, context)
      expect(result).not.toBeInstanceOf(Promise)
      expect(result).toMatchObject({
        effects: [{ kind: 'open', fileId: name }],
      })
    },
  )
  it.each([
    'open about.md',
    'CAT about',
    'code ABOUT.MD',
    'open projects/ecobench.md',
    'open projects/',
  ])('resolves %s', async (input) => {
    expect(
      (await commandRegistry.execute(input, context)).effects?.[0].kind,
    ).toBe('open')
  })
  it.each([
    'open',
    'open nonexistent',
    'theme purple',
    'theme dark extra',
    'ask',
  ])('reports invalid arguments: %s', async (input) => {
    expect(
      (await commandRegistry.execute(input, context)).lines[0][0].tone,
    ).toBe('error')
  })
  it('returns state, pet, and browser effects', async () => {
    for (const [input, effect] of [
      ['theme BLUE', { kind: 'theme', theme: 'blue' }],
      ['plain', { kind: 'plain', enabled: true }],
      ['byte', { kind: 'byte', open: true }],
      ['feed', { kind: 'pet', action: 'feed' }],
      ['play', { kind: 'pet', action: 'play' }],
    ] as const)
      expect((await commandRegistry.execute(input, context)).effects).toEqual([
        effect,
      ])
  })
  it('provides a random example IP, portfolio counts, shortcut help, and sudo feedback', async () => {
    for (const input of ['ip', 'fastfetch', 'neofetch', 'keys', 'sudo'])
      expect(
        (await commandRegistry.execute(input, context)).lines.length,
      ).toBeGreaterThan(0)
    expect(
      JSON.stringify(await commandRegistry.execute('ip', context)),
    ).toMatch(
      /(?:10\.\d+\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+|192\.168\.\d+\.\d+)/,
    )
    expect(await commandRegistry.execute('neofetch', context)).toEqual(
      await commandRegistry.execute('fastfetch', context),
    )
  })
  it('converts backend cards and every reply effect without putting services on ctx', async () => {
    const command = createAskCommand({
      reply: async (query, ctx) => {
        expect(query).toBe('this page')
        expect(ctx.activeFileId).toBe('about')
        return {
          text: 'reply',
          cards: [
            { fileId: 'ecobench', title: 'ECOBENCH', description: 'energy' },
          ],
          openFile: 'projects',
          switchToPlain: true,
          petAction: 'feed',
        }
      },
    })
    const result = await command.run(['this', 'page'], context)
    expect(result.lines[1][0]).toMatchObject({ fileId: 'ecobench' })
    expect(result.effects).toEqual([
      { kind: 'open', fileId: 'projects' },
      { kind: 'plain', enabled: true },
      { kind: 'pet', action: 'feed' },
    ])
  })
})

describe('run', () => {
  it('opens a project model tab', () => {
    const result = commandRegistry.execute('run ecobench', context)
    expect(result).toMatchObject({
      effects: [{ kind: 'open', fileId: 'model-ecobench' }],
    })
  })

  it('accepts the .3d file name', () => {
    expect(commandRegistry.execute('run ecobench.3d', context)).toMatchObject({
      effects: [{ kind: 'open', fileId: 'model-ecobench' }],
    })
  })

  it('lists runnable projects for an unknown name', () => {
    const result = commandRegistry.execute('run nope', context)
    expect(result).not.toHaveProperty('effects')
    if (result instanceof Promise) throw new Error('run must be synchronous')
    expect(result.lines[0][0].tone).toBe('error')
    expect(result.lines[0].some((s) => s.command === 'run ecobench')).toBe(true)
  })

  it('projects links every project to its model', () => {
    const result = commandRegistry.execute('projects', context)
    if (result instanceof Promise)
      throw new Error('projects must be synchronous')
    const runs = result.lines
      .flat()
      .filter((s) => s.command?.startsWith('run '))
    expect(runs).toHaveLength(commandContent.projects.length)
  })
})
