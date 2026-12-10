import { describe, expect, it } from 'vitest'
import { projectModels } from '../../content/models'
import { projects } from '../../content/projects'
import {
  createMaterials,
  hexToRgb,
  mixHex,
  type SceneTokens,
} from './materials'
import { modelBuilders } from './models'

const DARK: SceneTokens = {
  bg: '#000000',
  fg: '#e8e8e8',
  mut: '#797979',
  ac: '#f2f2f2',
  ac2: '#9a9a9a',
  card: '#0b0b0b',
  ok: '#8be28b',
  warn: '#f5c542',
}
const LIGHT: SceneTokens = {
  bg: '#f8fafc',
  fg: '#111827',
  mut: '#4b5563',
  ac: '#111827',
  ac2: '#374151',
  card: '#ffffff',
  ok: '#15803d',
  warn: '#b45309',
}

describe('materials', () => {
  it('parses and mixes hex colours', () => {
    expect(hexToRgb('#ff0080')).toEqual([1, 0, 128 / 255])
    expect(mixHex('#000000', '#ffffff', 0.5)).toEqual([0.5, 0.5, 0.5])
    expect(hexToRgb('#0f8')).toEqual([0, 1, 136 / 255])
    expect(() => hexToRgb('red')).toThrow('Expected #rgb or #rrggbb')
  })

  it('follows the theme for site surfaces but not for real-world ones', () => {
    const dark = createMaterials(DARK)
    const light = createMaterials(LIGHT)
    expect(dark.shell).not.toEqual(light.shell)
    expect(dark.metal).toEqual(light.metal)
  })
})

describe('project models', () => {
  it('has exactly one model and one builder per project', () => {
    const ids = projects.map((p) => p.id).sort()
    expect(projectModels.map((m) => m.projectId).sort()).toEqual(ids)
    expect(Object.keys(modelBuilders).sort()).toEqual(ids)
  })

  for (const model of projectModels) {
    describe(model.projectId, () => {
      for (const [theme, tokens] of [
        ['dark', DARK],
        ['light', LIGHT],
      ] as const) {
        it(`builds finite geometry in the ${theme} theme`, () => {
          const mesh = modelBuilders[model.projectId](createMaterials(tokens))
          expect(mesh.radius).toBeGreaterThan(0)
          for (const part of mesh.parts) {
            expect(part.positions.length, part.id).toBeGreaterThan(0)
            expect(part.positions.length % 9, part.id).toBe(0)
            expect(part.normals.length).toBe(part.positions.length)
            expect(part.colors.length / 4).toBe(part.positions.length / 3)
            expect(part.lines.length % 6).toBe(0)
            for (const list of [
              part.positions,
              part.normals,
              part.colors,
              part.lines,
            ]) {
              expect(list.every(Number.isFinite), part.id).toBe(true)
            }
          }
        })
      }

      it('names every part it builds, and builds every part it names', () => {
        const mesh = modelBuilders[model.projectId](createMaterials(DARK))
        expect(mesh.parts.map((p) => p.id).sort()).toEqual(
          model.parts.map((p) => p.id).sort(),
        )
      })

      it('lists only real kit parts', () => {
        const ids = new Set(model.parts.map((p) => p.id))
        for (const id of model.kit?.partIds ?? [])
          expect(ids.has(id)).toBe(true)
      })
    })
  }

  it.each(['ecobench', 'quantis-f1'])(
    'marks the embedded parts of %s as its kit',
    (projectId) => {
      const mesh = modelBuilders[projectId](createMaterials(DARK))
      const kit = mesh.parts.filter((p) => p.kit)
      const model = projectModels.find((p) => p.projectId === projectId)
      expect(kit.length).toBeGreaterThan(0)
      expect(kit.map((p) => p.id).sort()).toEqual(
        model?.kit?.partIds.slice().sort(),
      )
    },
  )
})
