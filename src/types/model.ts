export type Vec2 = readonly [number, number]
export type Vec3 = readonly [number, number, number]

/** sRGB in 0..1 plus shine; shine above 1.5 renders as a light source. */
export type Rgba = readonly [number, number, number, number]

/** Triangles and edge lines for one part, as flat arrays ready for GPU buffers. */
export interface Geometry {
  positions: number[]
  normals: number[]
  colors: number[]
  lines: number[]
}

/** A small sub-model that grows out of its parent when the view explodes (the ESP32 in the bench). */
export interface KitPlacement {
  base: Vec3
  fromScale: number
  toScale: number
  raise: number
  /** The part's own explode distance inside the kit, in kit units. */
  subLift: number
  /** Which way the kit's own parts spread: up (1) or along z (2), like a wheel on its axle. */
  spread: 1 | 2
}

export interface ModelPart extends Geometry {
  id: string
  /** Explode distance along the model's up axis, in model units. */
  lift: number
  kit?: KitPlacement
}

export interface ModelMesh {
  parts: ModelPart[]
  /** World axis parts explode along: 1 = y (up), 2 = z (towards the camera). */
  axis: 1 | 2
  center: Vec3
  /** Bounding radius the camera fits on screen. */
  radius: number
  floor: number
  grid: number
  shadow: number
}

export type RenderMode = 'studio' | 'blueprint' | 'halftone' | 'ascii'

export interface PartInfo {
  id: string
  name: string
  kind: string
  description: string
  specs: [label: string, value: string][]
}

export interface ProjectModel {
  projectId: string
  subtitle: string
  /** Starting orbit, in radians. */
  view: { yaw: number; pitch: number }
  parts: PartInfo[]
  /** Parts that belong to an embedded kit, listed in their own group. */
  kit?: { title: string; partIds: string[] }
}
