import type { Command, Line } from '../../types/command'

const MODEL_PREFIX = 'model-'

/** Opens a project's 3D model in an editor tab. */
export const runCommand: Command = {
  name: 'run',
  description: "Open a project's 3D model",
  run(args, ctx) {
    const models = ctx.content.files.filter(({ kind }) => kind === 'model')
    const projectId = args.join(' ').toLowerCase().replace(/\.3d$/, '')
    const file = models.find(({ id }) => id === MODEL_PREFIX + projectId)
    if (!file) {
      const usage: Line = [
        {
          text: projectId ? `no model for ${projectId}, try: ` : 'usage: run ',
          tone: projectId ? 'error' : 'muted',
        },
        ...models.flatMap(({ id }, index) => [
          ...(index ? [{ text: ' · ', tone: 'muted' as const }] : []),
          {
            text: id.slice(MODEL_PREFIX.length),
            command: `run ${id.slice(MODEL_PREFIX.length)}`,
          },
        ]),
      ]
      return { lines: [usage] }
    }
    return {
      lines: [
        [{ text: '  ▸ loading  ', tone: 'muted' }, { text: file.name }],
        [
          { text: '  ▸ shaders  ', tone: 'muted' },
          { text: 'studio, blueprint, halftone, ascii' },
        ],
        [
          { text: '[ ok ] ', tone: 'ok' },
          { text: `opened ${file.name}`, fileId: file.id, tone: 'accent' },
        ],
      ],
      effects: [{ kind: 'open', fileId: file.id }],
    }
  },
}
