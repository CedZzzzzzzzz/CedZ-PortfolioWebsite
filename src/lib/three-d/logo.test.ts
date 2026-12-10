import { describe, expect, it } from 'vitest'
import type { Rgba } from '../../types/model'
import { createGeometry } from './geometry'
import { LOGO_PIECES, logoDecal, logoOnTop } from './logo'
import { triangulate } from './polygon'

const WHITE: Rgba = [1, 1, 1, 0.5]

describe('logo', () => {
  it('traces three simple pieces that triangulate fully', () => {
    expect(LOGO_PIECES).toHaveLength(3)
    for (const piece of LOGO_PIECES)
      expect(triangulate(piece)).toHaveLength(piece.length - 2)
  })

  it('is one unit wide and centred', () => {
    const xs = LOGO_PIECES.flat().map(([x]) => x)
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(1, 1)
    expect((Math.max(...xs) + Math.min(...xs)) / 2).toBeCloseTo(0, 1)
  })

  it.each([1, -1] as const)(
    'sits just outside a face pointing %i along z',
    (outward) => {
      const g = createGeometry()
      logoDecal(g, [0, 0], 100, outward * 50, outward, WHITE)
      const zs = g.positions
        .filter((_, i) => i % 3 === 2)
        .map((z) => z * outward)
      expect(Math.min(...zs)).toBeCloseTo(50)
      expect(Math.max(...zs)).toBeCloseTo(56)
    },
  )

  it('mirrors on the far side so it still reads left to right', () => {
    const near = createGeometry()
    const far = createGeometry()
    logoDecal(near, [0, 0], 100, 10, 1, WHITE)
    logoDecal(far, [0, 0], 100, -10, -1, WHITE)
    expect(near.positions.length).toBe(far.positions.length)
    expect(
      Math.max(...near.positions.filter((_, i) => i % 3 === 0)),
    ).toBeCloseTo(-Math.min(...far.positions.filter((_, i) => i % 3 === 0)))
  })
})

describe('logoOnTop', () => {
  it('follows the slope and faces up and back along it', () => {
    const g = createGeometry()
    logoOnTop(g, [100, 0], 50, 20, -0.5, WHITE)
    for (let i = 0; i < g.positions.length; i += 3) {
      const [x, y] = g.positions.slice(i, i + 2)
      expect(y).toBeCloseTo(20 - 0.5 * (x - 100))
    }
    expect(g.normals[0]).toBeGreaterThan(0)
    expect(Math.hypot(...g.normals.slice(0, 3))).toBeCloseTo(1)
  })
})
