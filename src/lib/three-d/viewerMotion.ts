import type { Vec3 } from '../../types/model'
import { clampPitch, clampZoom, type Orbit } from './camera'

/** Camera and explode values, easing towards their goals each frame. */
export interface ViewerMotion {
  yaw: number
  pitch: number
  zoom: number
  zoomGoal: number
  target: Vec3
  targetGoal: Vec3
  explode: number
  explodeGoal: number
}

const SPIN_PER_MS = 0.00022

export function createMotion(
  view: { yaw: number; pitch: number },
  center: Vec3,
  explode = 0,
): ViewerMotion {
  return {
    ...view,
    zoom: 1,
    zoomGoal: 1,
    target: center,
    targetGoal: center,
    explode,
    explodeGoal: 0,
  }
}

const ease = (from: number, to: number, k: number) =>
  Math.abs(to - from) < 1e-3 ? to : from + (to - from) * k

/**
 * Advances the motion by `dt` ms and reports whether anything moved.
 * With reduced motion every value jumps to its goal and nothing spins.
 */
export function stepMotion(
  m: ViewerMotion,
  dt: number,
  options: { spin: boolean; reduced: boolean },
): boolean {
  const before = [m.yaw, m.zoom, m.explode, ...m.target]
  if (options.spin && !options.reduced) m.yaw += SPIN_PER_MS * dt
  const explodeK = options.reduced ? 1 : Math.min(1, dt / 90)
  const cameraK = options.reduced ? 1 : Math.min(1, dt / 110)
  m.explode = ease(m.explode, m.explodeGoal, explodeK)
  m.zoom = ease(m.zoom, m.zoomGoal, cameraK)
  m.target = [
    ease(m.target[0], m.targetGoal[0], cameraK),
    ease(m.target[1], m.targetGoal[1], cameraK),
    ease(m.target[2], m.targetGoal[2], cameraK),
  ]
  const after = [m.yaw, m.zoom, m.explode, ...m.target]
  return after.some((v, i) => v !== before[i])
}

export function orbitOf(m: ViewerMotion): Orbit {
  return { yaw: m.yaw, pitch: m.pitch, zoom: m.zoom, target: m.target }
}

export function rotateBy(m: ViewerMotion, dYaw: number, dPitch: number): void {
  m.yaw += dYaw
  m.pitch = clampPitch(m.pitch + dPitch)
}

export function zoomBy(m: ViewerMotion, factor: number): void {
  m.zoomGoal = clampZoom(m.zoomGoal * factor)
}

/** Flies to a point; small kit parts get a closer look. */
export function focusOn(m: ViewerMotion, point: Vec3, close: boolean): void {
  m.targetGoal = point
  m.zoomGoal = Math.max(m.zoomGoal, close ? 3.2 : 2.2)
}

export function resetFocus(m: ViewerMotion, center: Vec3): void {
  m.targetGoal = center
  m.zoomGoal = 1
}
