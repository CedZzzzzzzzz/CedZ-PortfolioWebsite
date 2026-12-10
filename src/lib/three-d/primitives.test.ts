import { describe, expect, it } from 'vitest'
import type { Geometry, Rgba } from '../../types/model'
import { createGeometry } from './geometry'
import { bar, box, cylinder, extrude, lathe, loft, panel } from './primitives'

const RED: Rgba = [1, 0, 0, 0.5]
const vertexCount = (g: Geometry) => g.positions.length / 3

const expectUnitNormals = (g: Geometry) => {
  for (let i = 0; i < g.normals.length; i += 3) {
    expect(
      Math.hypot(g.normals[i], g.normals[i + 1], g.normals[i + 2]),
    ).toBeCloseTo(1, 5)
  }
}

describe('box', () => {
  it('emits 12 triangles, 12 edges and one colour per vertex', () => {
    const g = createGeometry()
    box(g, [0, 0, 0], [2, 4, 6], RED)
    expect(vertexCount(g)).toBe(36)
    expect(g.lines.length / 6).toBe(12)
    expect(g.colors.length).toBe(36 * 4)
    expectUnitNormals(g)
    const xs = g.positions.filter((_, i) => i % 3 === 0)
    expect(Math.max(...xs)).toBe(1)
    expect(Math.min(...xs)).toBe(-1)
  })

  it('skips edges when asked', () => {
    const g = createGeometry()
    box(g, [0, 0, 0], [1, 1, 1], RED, { edges: false })
    expect(g.lines).toHaveLength(0)
  })
})

describe('cylinder', () => {
  it('builds a solid and a hollow cylinder with unit normals', () => {
    const solid = createGeometry()
    cylinder(solid, [0, 0, 0], 'y', 1, 0, 2, 16, RED)
    expect(vertexCount(solid)).toBe(16 * 12)
    expectUnitNormals(solid)
    const ring = createGeometry()
    cylinder(ring, [0, 0, 0], 'z', 2, 1, 1, 6, RED)
    expect(vertexCount(ring)).toBe(6 * 24)
    expectUnitNormals(ring)
  })
})

describe('lathe', () => {
  it('revolves around y when asked, keeping heights on y', () => {
    const g = createGeometry()
    lathe(
      g,
      [
        [1, 0, RED],
        [0.001, 2, RED],
      ],
      8,
      [5, 0, 0],
      'y',
    )
    const ys = g.positions.filter((_, i) => i % 3 === 1)
    expect(Math.max(...ys)).toBeCloseTo(2)
    expect(Math.min(...ys)).toBeCloseTo(0)
  })
})

describe('extrude and panel', () => {
  it('extrudes a square into a closed prism', () => {
    const g = createGeometry()
    extrude(
      g,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      0,
      1,
      RED,
    )
    // 2 caps × 2 triangles + 4 sides × 2 triangles.
    expect(vertexCount(g)).toBe(36)
    expectUnitNormals(g)
  })

  it('centres a panel on its z and gives it the asked depth', () => {
    const g = createGeometry()
    panel(g, 0, 0, 3, 2, 2, 0.5, 0.2, RED)
    const zs = g.positions.filter((_, i) => i % 3 === 2)
    expect(Math.min(...zs)).toBeCloseTo(2.75)
    expect(Math.max(...zs)).toBeCloseTo(3.25)
  })
})

describe('loft', () => {
  const stations = [
    { x: 0, w: 2, h: 2, y: 0 },
    { x: 4, w: 4, h: 2, y: 1 },
    { x: 8, w: 2, h: 1, y: 1 },
  ]

  it('skins every gap between sections and caps both ends', () => {
    const g = createGeometry()
    loft(g, stations, RED)
    // 28 quads per gap (6 vertices each) plus a 28-triangle fan per cap.
    expect(vertexCount(g)).toBe(2 * 28 * 6 + 2 * 28 * 3)
    expectUnitNormals(g)
  })

  it('stays inside each section and moves sideways with z', () => {
    const g = createGeometry()
    loft(g, stations, RED, { z: 10 })
    const zs = g.positions.filter((_, i) => i % 3 === 2)
    expect(Math.max(...zs)).toBeCloseTo(12)
    expect(Math.min(...zs)).toBeCloseTo(8)
    const ys = g.positions.filter((_, i) => i % 3 === 1)
    expect(Math.min(...ys)).toBeCloseTo(0)
    expect(Math.max(...ys)).toBeCloseTo(3)
  })
})

describe('bar', () => {
  it('wraps a slanted segment in a tube of the given radius', () => {
    const g = createGeometry()
    bar(g, [0, 0, 0], [3, 4, 0], 0.5, RED)
    expect(vertexCount(g)).toBe(8 * 6)
    expect(g.lines.length / 6).toBe(1)
    expectUnitNormals(g)
    // Every vertex sits 0.5 from the axis through the two end points.
    for (let i = 0; i < g.positions.length; i += 3) {
      const [x, y, z] = g.positions.slice(i, i + 3)
      const along = (x * 3 + y * 4) / 5
      expect(
        Math.hypot(x - (along * 3) / 5, y - (along * 4) / 5, z),
      ).toBeCloseTo(0.5)
    }
  })
})
