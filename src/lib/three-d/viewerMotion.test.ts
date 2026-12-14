import { describe, expect, it } from 'vitest'
import {
  createMotion,
  focusOn,
  resetFocus,
  rotateBy,
  stepMotion,
  zoomBy,
} from './viewerMotion'

const still = { spin: false, reduced: false }

describe('viewer motion', () => {
  it('eases explode towards its goal and settles', () => {
    const m = createMotion({ yaw: 0, pitch: 0.3 }, [0, 0, 0])
    m.explodeGoal = 1
    expect(stepMotion(m, 16, still)).toBe(true)
    expect(m.explode).toBeGreaterThan(0)
    expect(m.explode).toBeLessThan(1)
    for (let i = 0; i < 200; i++) stepMotion(m, 16, still)
    expect(m.explode).toBe(1)
    expect(stepMotion(m, 16, still)).toBe(false)
  })

  it('jumps straight to goals and never spins with reduced motion', () => {
    const m = createMotion({ yaw: 0, pitch: 0.3 }, [0, 0, 0], 1)
    zoomBy(m, 2)
    stepMotion(m, 16, { spin: true, reduced: true })
    expect(m.explode).toBe(0)
    expect(m.zoom).toBe(2)
    expect(m.yaw).toBe(0)
  })

  it('spins only when asked', () => {
    const m = createMotion({ yaw: 0, pitch: 0.3 }, [0, 0, 0])
    expect(stepMotion(m, 100, { spin: true, reduced: false })).toBe(true)
    expect(m.yaw).toBeGreaterThan(0)
  })

  it('clamps zoom and pitch', () => {
    const m = createMotion({ yaw: 0, pitch: 0.3 }, [0, 0, 0])
    zoomBy(m, 100)
    expect(m.zoomGoal).toBe(6)
    rotateBy(m, 1, 10)
    expect(m.pitch).toBe(1.45)
  })

  it('focuses on a point and returns to the model centre', () => {
    const m = createMotion({ yaw: 0, pitch: 0.3 }, [1, 2, 3])
    focusOn(m, [5, 5, 5], true)
    expect(m.targetGoal).toEqual([5, 5, 5])
    expect(m.zoomGoal).toBe(3.2)
    resetFocus(m, [1, 2, 3])
    expect(m.targetGoal).toEqual([1, 2, 3])
    expect(m.zoomGoal).toBe(1)
  })
})
