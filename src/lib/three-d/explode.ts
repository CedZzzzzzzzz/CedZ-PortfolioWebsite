import type { ModelMesh, ModelPart, Vec3 } from '../../types/model'

export interface PartTransform {
  scale: number
  offset: Vec3
}

/**
 * Where a part sits at a given explode amount (0 = assembled, 1 = fully apart).
 * Kit parts scale up from inside their parent, rise above it, then spread.
 */
export function partTransform(
  part: ModelPart,
  axis: 1 | 2,
  explode: number,
): PartTransform {
  if (part.kit) {
    const { base, fromScale, toScale, raise, subLift, spread } = part.kit
    const scale = fromScale + (toScale - fromScale) * explode
    const along = subLift * scale * explode
    return {
      scale,
      offset: [
        base[0],
        base[1] + raise * explode + (spread === 1 ? along : 0),
        base[2] + (spread === 2 ? along : 0),
      ],
    }
  }
  const lift = part.lift * explode
  return { scale: 1, offset: axis === 1 ? [0, lift, 0] : [0, 0, lift] }
}

/** World position of a model-space point on a part. */
export function transformPoint(point: Vec3, t: PartTransform): Vec3 {
  return [
    point[0] * t.scale + t.offset[0],
    point[1] * t.scale + t.offset[1],
    point[2] * t.scale + t.offset[2],
  ]
}

/** How far the floor drops when parts explode below it (only up-axis models drop). */
export function floorAt(mesh: ModelMesh, explode: number): number {
  if (mesh.axis !== 1) return mesh.floor
  const lowest = Math.min(
    0,
    ...mesh.parts.filter((part) => !part.kit).map((part) => part.lift),
  )
  return mesh.floor + lowest * explode
}

/** Centre of a part's bounding box, in model space. */
export function partCenter(part: ModelPart): Vec3 {
  const lo = [Infinity, Infinity, Infinity]
  const hi = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < part.positions.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      lo[k] = Math.min(lo[k], part.positions[i + k])
      hi[k] = Math.max(hi[k], part.positions[i + k])
    }
  }
  return [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2]
}
