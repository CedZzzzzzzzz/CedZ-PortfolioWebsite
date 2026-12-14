import type { Vec3 } from '../../types/model'

/** Column-major 4×4 matrix, as WebGL expects. */
export type Mat4 = number[]

export interface Orbit {
  /** Rotation around the up axis, radians. */
  yaw: number
  /** Elevation, radians; clamped by `clampPitch`. */
  pitch: number
  /** 1 = the whole model fits; higher is closer. */
  zoom: number
  target: Vec3
}

const FOV = 0.56
/** Shifts the picture left so the model clears the parts panel on the right. */
const SCREEN_SHIFT = 0.13
/** Narrower canvases (phones) stack the panel below, so nothing needs clearing. */
const SHIFT_FROM_ASPECT = 1.3

export const ZOOM_MIN = 0.5
export const ZOOM_MAX = 6
export const clampZoom = (zoom: number) =>
  Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom))
export const clampPitch = (pitch: number) =>
  Math.min(1.45, Math.max(-0.2, pitch))

export function multiply(a: Mat4, b: Mat4): Mat4 {
  const out = new Array<number>(16).fill(0)
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      for (let k = 0; k < 4; k++) out[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]
    }
  }
  return out
}

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const normalize = (v: Vec3): Vec3 => {
  const len = Math.hypot(v[0], v[1], v[2])
  return [v[0] / len, v[1] / len, v[2] / len]
}

export interface Camera {
  viewProjection: Mat4
  eye: Vec3
}

/** Perspective orbit camera that keeps a sphere of `radius` around the target on screen. */
export function orbitCamera(
  orbit: Orbit,
  radius: number,
  aspect: number,
): Camera {
  const distance = ((radius / Math.tan(FOV / 2)) * 1.12) / orbit.zoom
  const t = orbit.target
  const cb = Math.cos(orbit.pitch)
  const eye: Vec3 = [
    t[0] + distance * cb * Math.sin(orbit.yaw),
    t[1] + distance * Math.sin(orbit.pitch),
    t[2] - distance * cb * Math.cos(orbit.yaw),
  ]
  const z = normalize(sub(eye, t))
  const x = normalize(cross([0, 1, 0], z))
  const y = cross(z, x)
  const view: Mat4 = [
    x[0],
    y[0],
    z[0],
    0,
    x[1],
    y[1],
    z[1],
    0,
    x[2],
    y[2],
    z[2],
    0,
    -dot(x, eye),
    -dot(y, eye),
    -dot(z, eye),
    1,
  ]
  const f = 1 / Math.tan(FOV / 2)
  const near = distance * 0.05
  const far = distance * 4
  const projection: Mat4 = [
    f / aspect,
    0,
    0,
    0,
    0,
    f,
    0,
    0,
    aspect >= SHIFT_FROM_ASPECT ? SCREEN_SHIFT : 0,
    0,
    (far + near) / (near - far),
    -1,
    0,
    0,
    (2 * far * near) / (near - far),
    0,
  ]
  return { viewProjection: multiply(projection, view), eye }
}

/** World point to pixel coordinates (origin top-left). */
export function projectToScreen(
  vp: Mat4,
  p: Vec3,
  width: number,
  height: number,
): [number, number] {
  const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12]
  const y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13]
  const w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15]
  return [((x / w) * 0.5 + 0.5) * width, (1 - ((y / w) * 0.5 + 0.5)) * height]
}
