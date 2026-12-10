import type { Geometry, Rgba, Vec2, Vec3 } from '../../types/model'
import { pushLine, pushQuad, pushVertex } from './geometry'
import { rotate2d, roundedRect, triangulate } from './polygon'

export interface EdgeOptions {
  /** Draw outline edges (on by default). */
  edges?: boolean
}

const rotateZ = (p: Vec3, angle: number): Vec3 => {
  if (!angle) return p
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]
}

const BOX_EDGES: readonly (readonly number[])[] = [
  [-1, -1, -1, 1, -1, -1],
  [-1, 1, -1, 1, 1, -1],
  [-1, -1, 1, 1, -1, 1],
  [-1, 1, 1, 1, 1, 1],
  [-1, -1, -1, -1, 1, -1],
  [1, -1, -1, 1, 1, -1],
  [-1, -1, 1, -1, 1, 1],
  [1, -1, 1, 1, 1, 1],
  [-1, -1, -1, -1, -1, 1],
  [1, -1, -1, 1, -1, 1],
  [-1, 1, -1, -1, 1, 1],
  [1, 1, -1, 1, 1, 1],
]

/** Axis-aligned box, optionally rotated about the world z axis through the origin. */
export function box(
  g: Geometry,
  center: Vec3,
  size: Vec3,
  color: Rgba,
  options: EdgeOptions & { rotZ?: number } = {},
): void {
  const rot = options.rotZ ?? 0
  const h = [size[0] / 2, size[1] / 2, size[2] / 2]
  const P = (x: number, y: number, z: number) =>
    rotateZ(
      [center[0] + x * h[0], center[1] + y * h[1], center[2] + z * h[2]],
      rot,
    )
  const N = (x: number, y: number, z: number) => rotateZ([x, y, z], rot)
  pushQuad(
    g,
    P(-1, 1, -1),
    P(-1, 1, 1),
    P(1, 1, 1),
    P(1, 1, -1),
    N(0, 1, 0),
    color,
  )
  pushQuad(
    g,
    P(-1, -1, -1),
    P(1, -1, -1),
    P(1, -1, 1),
    P(-1, -1, 1),
    N(0, -1, 0),
    color,
  )
  pushQuad(
    g,
    P(1, -1, -1),
    P(1, 1, -1),
    P(1, 1, 1),
    P(1, -1, 1),
    N(1, 0, 0),
    color,
  )
  pushQuad(
    g,
    P(-1, -1, -1),
    P(-1, -1, 1),
    P(-1, 1, 1),
    P(-1, 1, -1),
    N(-1, 0, 0),
    color,
  )
  pushQuad(
    g,
    P(-1, -1, 1),
    P(1, -1, 1),
    P(1, 1, 1),
    P(-1, 1, 1),
    N(0, 0, 1),
    color,
  )
  pushQuad(
    g,
    P(-1, -1, -1),
    P(-1, 1, -1),
    P(1, 1, -1),
    P(1, -1, -1),
    N(0, 0, -1),
    color,
  )
  if (options.edges === false) return
  for (const e of BOX_EDGES)
    pushLine(g, P(e[0], e[1], e[2]), P(e[3], e[4], e[5]))
}

type Axis = 'x' | 'y' | 'z'

const AXIS_FRAMES: Record<Axis, readonly [Vec3, Vec3, Vec3]> = {
  x: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  y: [
    [0, 1, 0],
    [1, 0, 0],
    [0, 0, 1],
  ],
  z: [
    [0, 0, 1],
    [1, 0, 0],
    [0, 1, 0],
  ],
}

/**
 * Cylinder or tube along an axis. `inner` > 0 makes a ring; 8 or fewer
 * segments give flat faces (a hex nut), more give smooth shading.
 */
export function cylinder(
  g: Geometry,
  center: Vec3,
  axis: Axis,
  outer: number,
  inner: number,
  height: number,
  segments: number,
  color: Rgba,
  options: EdgeOptions = {},
): void {
  const [k, u, v] = AXIS_FRAMES[axis]
  const flat = segments <= 8
  const offset = flat ? Math.PI / segments : 0
  const at = (radius: number, angle: number, t: number): Vec3 => [
    center[0] +
      radius * (u[0] * Math.cos(angle) + v[0] * Math.sin(angle)) +
      t * k[0],
    center[1] +
      radius * (u[1] * Math.cos(angle) + v[1] * Math.sin(angle)) +
      t * k[1],
    center[2] +
      radius * (u[2] * Math.cos(angle) + v[2] * Math.sin(angle)) +
      t * k[2],
  ]
  const dir = (angle: number): Vec3 => [
    u[0] * Math.cos(angle) + v[0] * Math.sin(angle),
    u[1] * Math.cos(angle) + v[1] * Math.sin(angle),
    u[2] * Math.cos(angle) + v[2] * Math.sin(angle),
  ]
  const neg = (p: Vec3): Vec3 => [-p[0], -p[1], -p[2]]
  const half = height / 2
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2 + offset
    const a1 = ((i + 1) / segments) * Math.PI * 2 + offset
    const p00 = at(outer, a0, -half)
    const p01 = at(outer, a0, half)
    const p10 = at(outer, a1, -half)
    const p11 = at(outer, a1, half)
    if (flat) {
      pushQuad(g, p00, p10, p11, p01, dir((a0 + a1) / 2), color)
    } else {
      const side: [Vec3, number][] = [
        [p00, a0],
        [p10, a1],
        [p11, a1],
        [p00, a0],
        [p11, a1],
        [p01, a0],
      ]
      for (const [p, a] of side) pushVertex(g, p, dir(a), color)
    }
    if (inner > 0) {
      const q00 = at(inner, a0, -half)
      const q01 = at(inner, a0, half)
      const q10 = at(inner, a1, -half)
      const q11 = at(inner, a1, half)
      const bore: [Vec3, number][] = [
        [q00, a0],
        [q11, a1],
        [q10, a1],
        [q00, a0],
        [q01, a0],
        [q11, a1],
      ]
      for (const [p, a] of bore) pushVertex(g, p, neg(dir(a)), color)
      pushQuad(g, q01, p01, p11, q11, k, color)
      pushQuad(g, q00, q10, p10, p00, neg(k), color)
    } else {
      const top = at(0, 0, half)
      const bottom = at(0, 0, -half)
      for (const p of [top, p01, p11]) pushVertex(g, p, k, color)
      for (const p of [bottom, p10, p00]) pushVertex(g, p, neg(k), color)
    }
    if (options.edges !== false) {
      pushLine(g, p00, p10)
      pushLine(g, p01, p11)
      if (inner > 0) {
        pushLine(g, at(inner, a0, -half), at(inner, a1, -half))
        pushLine(g, at(inner, a0, half), at(inner, a1, half))
      }
      if (flat) pushLine(g, p00, p01)
    }
  }
}

/** One profile point: radius, height along the axis, colour of the band starting here, draw a ring edge. */
export type LathePoint = readonly [
  radius: number,
  height: number,
  color: Rgba,
  ring?: boolean,
]

/** Surface of revolution around z (default) or y, centred on `origin`. */
export function lathe(
  g: Geometry,
  profile: readonly LathePoint[],
  segments: number,
  origin: Vec3 = [0, 0, 0],
  axis: 'y' | 'z' = 'z',
): void {
  const up = axis === 'y'
  const sideNormals: Vec2[] = []
  for (let j = 0; j < profile.length - 1; j++) {
    const dr = profile[j + 1][0] - profile[j][0]
    const dz = profile[j + 1][1] - profile[j][1]
    const len = Math.hypot(dr, dz) || 1
    sideNormals.push([dz / len, -dr / len])
  }
  // Average neighbouring band normals so the surface shades smoothly.
  const vertexNormals = profile.map((_, j): Vec2 => {
    const a = sideNormals[Math.max(0, j - 1)]
    const b = sideNormals[Math.min(sideNormals.length - 1, j)]
    const x = a[0] + b[0]
    const y = a[1] + b[1]
    const len = Math.hypot(x, y) || 1
    return [x / len, y / len]
  })
  const P = (j: number, angle: number): Vec3 => {
    const c = profile[j][0] * Math.cos(angle)
    const s = profile[j][0] * Math.sin(angle)
    const h = profile[j][1]
    return up
      ? [origin[0] + c, origin[1] + h, origin[2] + s]
      : [origin[0] + c, origin[1] + s, origin[2] + h]
  }
  const N = (j: number, angle: number): Vec3 => {
    const c = vertexNormals[j][0] * Math.cos(angle)
    const s = vertexNormals[j][0] * Math.sin(angle)
    const h = vertexNormals[j][1]
    return up ? [c, h, s] : [c, s, h]
  }
  for (let j = 0; j < profile.length - 1; j++) {
    const color = profile[j][2]
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2
      const a1 = ((i + 1) / segments) * Math.PI * 2
      const corners: [number, number][] = [
        [j, a0],
        [j + 1, a0],
        [j + 1, a1],
        [j, a0],
        [j + 1, a1],
        [j, a1],
      ]
      for (const [jj, a] of corners) pushVertex(g, P(jj, a), N(jj, a), color)
    }
  }
  profile.forEach((point, j) => {
    if (!point[3]) return
    for (let i = 0; i < segments; i++) {
      pushLine(
        g,
        P(j, (i / segments) * Math.PI * 2),
        P(j, ((i + 1) / segments) * Math.PI * 2),
      )
    }
  })
}

export function sphere(
  g: Geometry,
  center: Vec3,
  radius: number,
  color: Rgba,
): void {
  const profile: LathePoint[] = []
  for (let i = 0; i <= 10; i++) {
    const t = (i / 10) * Math.PI
    // A tiny radius at the poles keeps the band normals defined.
    profile.push([radius * Math.sin(t) + 1e-4, -radius * Math.cos(t), color])
  }
  lathe(g, profile, 20, center)
}

/**
 * Extrudes a 2D outline. Plane 'xz' (default) lays it flat and extrudes up y;
 * 'xy' stands it facing the camera and extrudes towards -z.
 */
export function extrude(
  g: Geometry,
  outline: readonly Vec2[],
  start: number,
  depth: number,
  color: Rgba,
  options: EdgeOptions & { plane?: 'xz' | 'xy' } = {},
): void {
  const xy = options.plane === 'xy'
  const P = (a: number, b: number, d: number): Vec3 =>
    xy ? [a, b, -d] : [a, d, b]
  const N = (na: number, nb: number, nd: number): Vec3 =>
    xy ? [na, nb, -nd] : [na, nd, nb]
  const end = start + depth
  for (const [a, b, c] of triangulate(outline)) {
    for (const i of [a, b, c])
      pushVertex(g, P(outline[i][0], outline[i][1], end), N(0, 0, 1), color)
    for (const i of [a, c, b])
      pushVertex(g, P(outline[i][0], outline[i][1], start), N(0, 0, -1), color)
  }
  for (let i = 0; i < outline.length; i++) {
    const p = outline[i]
    const q = outline[(i + 1) % outline.length]
    const da = q[0] - p[0]
    const db = q[1] - p[1]
    const len = Math.hypot(da, db) || 1
    pushQuad(
      g,
      P(p[0], p[1], start),
      P(q[0], q[1], start),
      P(q[0], q[1], end),
      P(p[0], p[1], end),
      N(db / len, -da / len, 0),
      color,
    )
    if (options.edges !== false)
      pushLine(g, P(p[0], p[1], end), P(q[0], q[1], end))
  }
}

/** Rounded slab facing the camera (xy plane), centred on z = cz. */
export function panel(
  g: Geometry,
  cx: number,
  cy: number,
  cz: number,
  width: number,
  height: number,
  depth: number,
  radius: number,
  color: Rgba,
  options: EdgeOptions & { angle?: number } = {},
): void {
  const outline = roundedRect(cx, cy, width, height, radius)
  const turned = options.angle
    ? rotate2d(outline, [cx, cy], options.angle)
    : outline
  extrude(g, turned, -(cz + depth / 2), depth, color, {
    plane: 'xy',
    edges: options.edges,
  })
}

/** A panel printed on a tilted sheet: rotated about the sheet's pivot, never outlined. */
export function sheetPanel(
  g: Geometry,
  pivot: Vec2,
  angle: number,
  x: number,
  y: number,
  cz: number,
  width: number,
  height: number,
  depth: number,
  radius: number,
  color: Rgba,
): void {
  const outline = rotate2d(
    roundedRect(x, y, width, height, radius),
    pivot,
    angle,
  )
  extrude(g, outline, -(cz + depth / 2), depth, color, {
    plane: 'xy',
    edges: false,
  })
}

/** One cross-section of a loft: full width (z) and height (y), standing on `y`. */
export interface LoftStation {
  x: number
  w: number
  h: number
  y: number
}

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const normalize = (a: Vec3): Vec3 => {
  const length = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / length, a[1] / length, a[2] / length]
}

const LOFT_SEGMENTS = 28

/**
 * Skins squarish cross-sections along x into one smooth, capped body (a car
 * nose, a sidepod). `z` shifts it sideways; a higher `power` squares it off.
 */
export function loft(
  g: Geometry,
  stations: readonly LoftStation[],
  color: Rgba,
  options: { z?: number; power?: number } = {},
): void {
  const z0 = options.z ?? 0
  const power = options.power ?? 3.2
  const N = LOFT_SEGMENTS
  const rings = stations.map((s) =>
    Array.from({ length: N }, (_, i): Vec3 => {
      const t = (i / N) * Math.PI * 2
      // Superellipse: flat sides with rounded corners.
      const c = Math.cos(t)
      const sn = Math.sin(t)
      return [
        s.x,
        s.y + s.h / 2 + Math.sign(sn) * Math.abs(sn) ** (2 / power) * (s.h / 2),
        z0 + Math.sign(c) * Math.abs(c) ** (2 / power) * (s.w / 2),
      ]
    }),
  )
  const last = rings.length - 1
  const normalAt = (j: number, i: number): Vec3 =>
    normalize(
      cross(
        sub(rings[j][(i + 1) % N], rings[j][(i + N - 1) % N]),
        sub(rings[Math.min(j + 1, last)][i], rings[Math.max(j - 1, 0)][i]),
      ),
    )
  for (let j = 0; j < last; j++) {
    for (let i = 0; i < N; i++) {
      const k = (i + 1) % N
      const quad: [number, number][] = [
        [j, i],
        [j + 1, k],
        [j, k],
        [j, i],
        [j + 1, i],
        [j + 1, k],
      ]
      for (const [r, p] of quad)
        pushVertex(g, rings[r][p], normalAt(r, p), color)
    }
  }
  for (const [j, dir] of [
    [0, 1],
    [last, -1],
  ] as const) {
    const s = stations[j]
    const mid: Vec3 = [s.x, s.y + s.h / 2, z0]
    const n: Vec3 = [dir, 0, 0]
    for (let i = 0; i < N; i++) {
      const p = rings[j][i]
      const q = rings[j][(i + 1) % N]
      pushVertex(g, mid, n, color)
      pushVertex(g, dir > 0 ? p : q, n, color)
      pushVertex(g, dir > 0 ? q : p, n, color)
    }
    for (let i = 0; i < N; i++) pushLine(g, rings[j][i], rings[j][(i + 1) % N])
  }
  // Outline the spine and the waist so blueprint mode reads the shape.
  for (const i of [0, N / 4, N / 2])
    for (let j = 0; j < last; j++) pushLine(g, rings[j][i], rings[j + 1][i])
}

const BAR_SIDES = 8

/** A thin round bar between two points: wishbones, the halo, mirror stalks. */
export function bar(
  g: Geometry,
  a: Vec3,
  b: Vec3,
  radius: number,
  color: Rgba,
): void {
  const axis = normalize(sub(b, a))
  const u = normalize(
    cross(axis, Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]),
  )
  const v = cross(axis, u)
  const ring = (k: number): Vec3 => {
    const t = (k / BAR_SIDES) * Math.PI * 2
    const c = Math.cos(t)
    const s = Math.sin(t)
    return [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s]
  }
  const at = (p: Vec3, n: Vec3): Vec3 => [
    p[0] + n[0] * radius,
    p[1] + n[1] * radius,
    p[2] + n[2] * radius,
  ]
  for (let k = 0; k < BAR_SIDES; k++) {
    const n0 = ring(k)
    const n1 = ring(k + 1)
    for (const [p, n] of [
      [a, n0],
      [b, n0],
      [b, n1],
      [a, n0],
      [b, n1],
      [a, n1],
    ] as const)
      pushVertex(g, at(p, n), n, color)
  }
  pushLine(g, a, b)
}
