import { describe, expect, it } from 'vitest'
import {
  clampPitch,
  clampZoom,
  multiply,
  orbitCamera,
  projectToScreen,
} from './camera'

const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]

describe('camera', () => {
  it('multiplies by the identity without change', () => {
    const m = Array.from({ length: 16 }, (_, i) => i + 1)
    expect(multiply(IDENTITY, m)).toEqual(m)
    expect(multiply(m, IDENTITY)).toEqual(m)
  })

  it('looks at the target from the orbit angle, at a distance set by zoom', () => {
    const near = orbitCamera(
      { yaw: 0, pitch: 0, zoom: 2, target: [0, 0, 0] },
      1,
      1,
    )
    const far = orbitCamera(
      { yaw: 0, pitch: 0, zoom: 1, target: [0, 0, 0] },
      1,
      1,
    )
    expect(near.eye[0]).toBeCloseTo(0)
    expect(near.eye[1]).toBeCloseTo(0)
    expect(far.eye[2]).toBeCloseTo(near.eye[2] * 2)
  })

  it('projects the target to screen centre, shifted left for the parts panel', () => {
    const { viewProjection } = orbitCamera(
      { yaw: 0.7, pitch: 0.4, zoom: 1, target: [3, 2, 1] },
      5,
      16 / 9,
    )
    const [x, y] = projectToScreen(viewProjection, [3, 2, 1], 1600, 900)
    expect(y).toBeCloseTo(450)
    expect(x).toBeLessThan(800)
    expect(x).toBeGreaterThan(600)
  })

  it('clamps zoom and pitch', () => {
    expect(clampZoom(100)).toBe(6)
    expect(clampZoom(0)).toBe(0.5)
    expect(clampPitch(3)).toBe(1.45)
    expect(clampPitch(-3)).toBe(-0.2)
  })
})
