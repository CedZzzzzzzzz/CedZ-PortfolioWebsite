import type { Vec2 } from '../../types/model'

const cross = (a: Vec2, b: Vec2, c: Vec2) =>
  (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

/** Twice the signed area; positive when the points run counter-clockwise. */
export function signedArea(points: readonly Vec2[]): number {
  let area = 0
  for (let i = 0; i < points.length; i++) {
    const a = points[i]
    const b = points[(i + 1) % points.length]
    area += a[0] * b[1] - b[0] * a[1]
  }
  return area
}

/** Ear-clipping triangulation of a simple polygon; returns counter-clockwise index triples. */
export function triangulate(
  points: readonly Vec2[],
): [number, number, number][] {
  const order = points.map((_, i) => i)
  if (signedArea(points) < 0) order.reverse()
  const triangles: [number, number, number][] = []
  while (order.length > 3) {
    let clipped = false
    for (let i = 0; i < order.length; i++) {
      const ia = order[(i + order.length - 1) % order.length]
      const ib = order[i]
      const ic = order[(i + 1) % order.length]
      const a = points[ia]
      const b = points[ib]
      const c = points[ic]
      if (cross(a, b, c) <= 0) continue
      const blocked = order.some(
        (j) =>
          j !== ia &&
          j !== ib &&
          j !== ic &&
          cross(a, b, points[j]) >= 0 &&
          cross(b, c, points[j]) >= 0 &&
          cross(c, a, points[j]) >= 0,
      )
      if (blocked) continue
      triangles.push([ia, ib, ic])
      order.splice(i, 1)
      clipped = true
      break
    }
    // A self-intersecting outline has no ear left; keep what was clipped.
    if (!clipped) break
  }
  if (order.length === 3) triangles.push([order[0], order[1], order[2]])
  return triangles
}

/** Outline of a rectangle centred on (cx, cy) with rounded corners. */
export function roundedRect(
  cx: number,
  cy: number,
  width: number,
  height: number,
  radius: number,
  cornerSegments = 4,
): Vec2[] {
  const r = Math.min(radius, width / 2, height / 2)
  const hw = width / 2
  const hh = height / 2
  if (r <= 0) {
    return [
      [cx + hw, cy + hh],
      [cx - hw, cy + hh],
      [cx - hw, cy - hh],
      [cx + hw, cy - hh],
    ]
  }
  const corners: [number, number, number][] = [
    [hw - r, hh - r, 0],
    [-hw + r, hh - r, Math.PI / 2],
    [-hw + r, -hh + r, Math.PI],
    [hw - r, -hh + r, Math.PI * 1.5],
  ]
  const points: Vec2[] = []
  for (const [x, y, start] of corners) {
    for (let i = 0; i <= cornerSegments; i++) {
      const angle = start + (i / cornerSegments) * (Math.PI / 2)
      points.push([cx + x + r * Math.cos(angle), cy + y + r * Math.sin(angle)])
    }
  }
  return points
}

/** Rotates points about a pivot, counter-clockwise by `angle` radians. */
export function rotate2d(
  points: readonly Vec2[],
  pivot: Vec2,
  angle: number,
): Vec2[] {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return points.map(([x, y]): Vec2 => {
    const dx = x - pivot[0]
    const dy = y - pivot[1]
    return [pivot[0] + dx * c - dy * s, pivot[1] + dx * s + dy * c]
  })
}
