import { describe, expect, it } from 'vitest'
import type { Vec2 } from '../../types/model'
import { rotate2d, roundedRect, signedArea, triangulate } from './polygon'

const triangleArea = (
  p: readonly Vec2[],
  [a, b, c]: [number, number, number],
) =>
  ((p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) -
    (p[b][1] - p[a][1]) * (p[c][0] - p[a][0])) /
  2

describe('triangulate', () => {
  it('covers a concave outline with n - 2 counter-clockwise triangles', () => {
    // An L shape, clockwise, area 3.
    const ell: Vec2[] = [
      [0, 0],
      [0, 2],
      [1, 2],
      [1, 1],
      [2, 1],
      [2, 0],
    ]
    const triangles = triangulate(ell)
    expect(triangles).toHaveLength(ell.length - 2)
    for (const t of triangles) expect(triangleArea(ell, t)).toBeGreaterThan(0)
    const total = triangles.reduce((sum, t) => sum + triangleArea(ell, t), 0)
    expect(total).toBeCloseTo(Math.abs(signedArea(ell)) / 2)
    expect(total).toBeCloseTo(3)
  })

  it('stops instead of looping on an outline with no ears', () => {
    const bowtie: Vec2[] = [
      [0, 0],
      [1, 1],
      [1, 0],
      [0, 1],
    ]
    expect(() => triangulate(bowtie)).not.toThrow()
  })
})

describe('roundedRect', () => {
  it('keeps every corner point inside the rectangle and clamps the radius', () => {
    const points = roundedRect(1, 2, 4, 2, 5)
    expect(points).toHaveLength(20)
    for (const [x, y] of points) {
      expect(Math.abs(x - 1)).toBeLessThanOrEqual(2 + 1e-9)
      expect(Math.abs(y - 2)).toBeLessThanOrEqual(1 + 1e-9)
    }
  })

  it('returns a plain rectangle when the radius is zero', () => {
    expect(roundedRect(0, 0, 2, 2, 0)).toEqual([
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ])
  })
})

describe('rotate2d', () => {
  it('turns points counter-clockwise about the pivot', () => {
    const [p] = rotate2d([[2, 1]], [1, 1], Math.PI / 2)
    expect(p[0]).toBeCloseTo(1)
    expect(p[1]).toBeCloseTo(2)
  })
})
