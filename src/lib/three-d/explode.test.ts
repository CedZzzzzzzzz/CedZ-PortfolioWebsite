import { describe, expect, it } from 'vitest'
import type { ModelMesh, ModelPart } from '../../types/model'
import { box } from './primitives'
import { createGeometry } from './geometry'
import { floorAt, partCenter, partTransform, transformPoint } from './explode'

const part = (lift: number, extra: Partial<ModelPart> = {}): ModelPart => ({
  id: 'p',
  lift,
  ...createGeometry(),
  ...extra,
})

describe('partTransform', () => {
  it('lifts a part along the model axis in proportion to explode', () => {
    expect(partTransform(part(4), 1, 0.5)).toEqual({
      scale: 1,
      offset: [0, 2, 0],
    })
    expect(partTransform(part(4), 2, 1)).toEqual({
      scale: 1,
      offset: [0, 0, 4],
    })
  })

  it('grows a kit part out of its base, then raises and spreads it', () => {
    const kit = {
      base: [10, 9, 0] as const,
      fromScale: 0.03,
      toScale: 0.17,
      raise: 14,
      subLift: 6,
      spread: 1 as const,
    }
    const shut = partTransform(part(0, { kit }), 1, 0)
    expect(shut.scale).toBeCloseTo(0.03)
    expect(shut.offset).toEqual([10, 9, 0])
    const open = partTransform(part(0, { kit }), 1, 1)
    expect(open.scale).toBeCloseTo(0.17)
    expect(open.offset[1]).toBeCloseTo(9 + 14 + 6 * 0.17)
    expect(transformPoint([1, 1, 1], open)[0]).toBeCloseTo(10.17)
  })

  it('spreads a kit along z when asked, still raising it', () => {
    const kit = {
      base: [0, 5, 2] as const,
      fromScale: 1,
      toScale: 2,
      raise: 10,
      subLift: -3,
      spread: 2 as const,
    }
    expect(partTransform(part(0, { kit }), 1, 1).offset).toEqual([0, 15, -4])
  })
})

describe('floorAt', () => {
  it('drops the floor with the lowest exploding part, ignoring kit parts', () => {
    const mesh: ModelMesh = {
      parts: [
        part(-12),
        part(3),
        part(-40, {
          kit: {
            base: [0, 0, 0],
            fromScale: 1,
            toScale: 1,
            raise: 0,
            subLift: 0,
            spread: 1,
          },
        }),
      ],
      axis: 1,
      center: [0, 0, 0],
      radius: 1,
      floor: -2,
      grid: 1,
      shadow: 1,
    }
    expect(floorAt(mesh, 0.5)).toBe(-8)
    expect(floorAt({ ...mesh, axis: 2 }, 1)).toBe(-2)
  })
})

describe('partCenter', () => {
  it('returns the bounding-box centre', () => {
    const p = part(0)
    box(p, [2, 3, 4], [2, 2, 2], [1, 1, 1, 0])
    expect(partCenter(p)).toEqual([2, 3, 4])
  })
})
