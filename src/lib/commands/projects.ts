import type { Command, Line } from '../../types/command'

export const projectsCommand: Command = {
  name: 'projects',
  description: 'Open projects',
  run(_args, ctx) {
    const { files } = ctx.content
    const width = Math.max(
      ...files
        .filter(({ kind }) => kind === 'project')
        .map(({ name }) => name.length),
    )
    const rows = files
      .filter(({ kind }) => kind === 'project')
      .map((file): Line => {
        const hasModel = files.some(({ id }) => id === `model-${file.id}`)
        return [
          { text: '  ' },
          { text: file.name, fileId: file.id },
          ...(hasModel
            ? [
                { text: ' '.repeat(width - file.name.length + 3) },
                {
                  text: '◈ 3d',
                  tone: 'ok' as const,
                  command: `run ${file.id}`,
                },
              ]
            : []),
        ]
      })
    return {
      lines: [
        [{ text: 'opened projects', fileId: 'projects', tone: 'accent' }],
        ...rows,
      ],
      effects: [{ kind: 'open', fileId: 'projects' }],
    }
  },
}
