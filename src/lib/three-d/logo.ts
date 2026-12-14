import type { Geometry, Rgba, Vec2, Vec3 } from '../../types/model'
import { pushVertex } from './geometry'
import { signedArea, triangulate } from './polygon'
import { extrude } from './primitives'

/**
 * The site's "C" mark (public/Logo/Logo.png) traced in that image's pixels:
 * the top stroke, the thin slash and the bottom stroke.
 */
const TRACED: readonly (readonly Vec2[])[] = [
  [
    [918, 400],
    [808, 510],
    [800, 492],
    [780, 476],
    [740, 470],
    [570, 470],
    [540, 474],
    [500, 492],
    [455, 525],
    [362, 612],
    [365, 570],
    [395, 505],
    [440, 450],
    [500, 412],
    [570, 400],
  ],
  [
    [575, 505],
    [540, 512],
    [500, 535],
    [362, 652],
    [350, 718],
    [485, 600],
  ],
  [
    [370, 735],
    [485, 628],
    [488, 660],
    [505, 690],
    [535, 710],
    [570, 715],
    [868, 715],
    [772, 808],
    [560, 808],
    [505, 800],
    [450, 785],
    [405, 762],
  ],
]

const CENTER: Vec2 = [634, 604]
const WIDTH = 568

/** The logo's outlines, one unit wide, centred on the origin, y up. */
export const LOGO_PIECES: readonly (readonly Vec2[])[] = TRACED.map((piece) =>
  piece.map(([x, y]): Vec2 => [
    (x - CENTER[0]) / WIDTH,
    (CENTER[1] - y) / WIDTH,
  ]),
)

/**
 * Lays the logo flat on a side face, like a decal: `face` is the surface's z,
 * and `outward` says which way it faces (+1 towards +z). It reads correctly
 * from that side.
 */
export function logoDecal(
  g: Geometry,
  center: Vec2,
  width: number,
  face: number,
  outward: 1 | -1,
  color: Rgba,
  depth = 6,
): void {
  for (const piece of LOGO_PIECES) {
    const outline = piece.map(([x, y]): Vec2 => [
      center[0] + x * width * outward,
      center[1] + y * width,
    ])
    // Extrude's side normals point outward only for a counter-clockwise outline.
    if (signedArea(outline) < 0) outline.reverse()
    // Plane 'xy' extrudes towards -z from z = -start.
    const start = outward > 0 ? -(face + depth) : -face
    extrude(g, outline, start, depth, color, { plane: 'xy', edges: false })
  }
}

/**
 * Paints the logo on an upper surface that slopes along x (a car's nose):
 * its height is `y` at the centre and changes by `slope` per unit of x. It
 * reads left to right along +x, seen from above on the -z side.
 */
export function logoOnTop(
  g: Geometry,
  center: Vec2,
  width: number,
  y: number,
  slope: number,
  color: Rgba,
): void {
  const length = Math.hypot(slope, 1)
  const normal: Vec3 = [-slope / length, 1 / length, 0]
  for (const piece of LOGO_PIECES) {
    const points = piece.map(([x, z]): Vec3 => {
      const px = center[0] + x * width
      return [px, y + slope * (px - center[0]), center[1] + z * width]
    })
    for (const triangle of triangulate(piece))
      for (const i of triangle) pushVertex(g, points[i], normal, color)
  }
}
