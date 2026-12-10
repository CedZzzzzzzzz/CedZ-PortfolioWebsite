import type {
  Geometry,
  ModelMesh,
  Rgba,
  Vec2,
  Vec3,
} from '../../../types/model'
import { createPartSet } from '../geometry'
import type { Materials } from '../materials'
import {
  bar,
  box,
  cylinder,
  extrude,
  lathe,
  loft,
  sphere,
  type LathePoint,
} from '../primitives'
import { logoDecal, logoOnTop } from '../logo'
import { buildQuantisWheel } from './quantisWheel'

/** Wheel centre height and tyre size, shared with the detailed wheel (mm). */
const WHEEL_RADIUS = 360
const WHEEL_WIDTH = 396
const FRONT_AXLE = 2000
const REAR_AXLE = -1500
const TRACK = 800

/** A thin cambered wing element spanning the car (z), tilted by `pitch`. */
function wing(
  g: Geometry,
  x: number,
  y: number,
  chord: number,
  thickness: number,
  span: number,
  pitch: number,
  color: Rgba,
): void {
  const c = Math.cos(pitch)
  const s = Math.sin(pitch)
  const section: Vec2[] = [
    [-chord / 2, 0],
    [-chord / 4, thickness * 0.9],
    [chord / 4, thickness],
    [chord / 2, thickness * 0.2],
    [chord / 2, 0],
    [-chord / 2, -thickness * 0.2],
  ]
  const outline = section.map(([px, py]): Vec2 => [
    x + px * c - py * s,
    y + px * s + py * c,
  ])
  extrude(g, outline, -span / 2, span, color, { plane: 'xy' })
}

/** A plain wheel; the front-left one is the detailed wheel model instead. */
function wheel(
  g: Geometry,
  x: number,
  z: number,
  width: number,
  m: Materials,
): void {
  const half = width / 2
  const k = WHEEL_RADIUS / 360
  const profile: LathePoint[] = [
    [229 * k, -half * 0.86, m.rubber],
    [300 * k, -half, m.rubber, true],
    [318 * k, -half, m.stripe, true],
    [338 * k, -half * 0.96, m.rubber],
    [WHEEL_RADIUS, -half * 0.7, m.rubber, true],
    [WHEEL_RADIUS, half * 0.7, m.rubber, true],
    [338 * k, half * 0.96, m.rubber],
    [318 * k, half, m.stripe, true],
    [300 * k, half, m.rubber, true],
    [229 * k, half * 0.86, m.rubber],
  ]
  lathe(g, profile, 48, [x, WHEEL_RADIUS, z])
  const outside = Math.sign(z)
  cylinder(
    g,
    [x, WHEEL_RADIUS, z + outside * (half - 8)],
    'z',
    229 * k,
    0,
    14,
    40,
    m.rim,
  )
  cylinder(
    g,
    [x, WHEEL_RADIUS, z + outside * half],
    'z',
    40 * k,
    0,
    24,
    6,
    m.nut,
  )
}

/**
 * A 2026-rules style F1 car in millimetres: nose towards +x, y up, centred
 * on z. Its front-left wheel is the detailed wheel model, which lifts out
 * and comes apart along its axle when the car explodes.
 */
export function buildQuantisCar(m: Materials): ModelMesh {
  const set = createPartSet()

  // Floor and plank: the flat underside that makes most of the downforce.
  const floor = set.part('floor', -300)
  extrude(
    floor,
    [
      [1450, -260],
      [1100, -560],
      [300, -720],
      [-1300, -720],
      [-1750, -520],
      [-1900, -300],
      [-1900, 300],
      [-1750, 520],
      [-1300, 720],
      [300, 720],
      [1100, 560],
      [1450, 260],
    ],
    60,
    22,
    m.carbon,
  )
  box(floor, [-200, 50, 0], [2600, 14, 300], m.plank)

  // Monocoque, nose and engine cover as one lofted shell.
  const chassis = set.part('chassis', 650)
  loft(
    chassis,
    [
      { x: 2620, w: 120, h: 90, y: 140 },
      { x: 2450, w: 230, h: 150, y: 140 },
      { x: 2000, w: 330, h: 230, y: 145 },
      { x: 1450, w: 480, h: 320, y: 140 },
      { x: 1000, w: 560, h: 400, y: 120 },
      { x: 500, w: 620, h: 520, y: 100 },
      { x: 0, w: 560, h: 610, y: 100 },
      { x: -600, w: 420, h: 500, y: 110 },
      { x: -1250, w: 260, h: 330, y: 140 },
      { x: -1750, w: 150, h: 190, y: 170 },
    ],
    m.livery,
  )
  // Yellow nose tip, a skin just over the front of the shell.
  loft(
    chassis,
    [
      { x: 2632, w: 126, h: 96, y: 137 },
      { x: 2470, w: 223, h: 149, y: 137 },
    ],
    m.livery3,
  )
  // Logo on top of the nose, behind the tip. The nose top falls from 375
  // at x 2000 to 290 at x 2450; this sits 4 mm above it.
  logoOnTop(chassis, [2200, 0], 230, 341, -85 / 450, m.livery2)
  box(chassis, [780, 530, 0], [700, 30, 380], m.cockpit, { edges: false })
  box(chassis, [180, 680, 0], [120, 140, 180], m.cockpit)
  extrude(
    chassis,
    [
      [-100, 700],
      [-1500, 560],
      [-1500, 420],
      [-200, 640],
    ],
    -8,
    16,
    m.livery2,
    { plane: 'xy' },
  )

  // Sidepods with radiator inlets.
  const pods = set.part('sidepods', 450)
  for (const side of [-1, 1]) {
    loft(
      pods,
      [
        { x: 950, w: 300, h: 330, y: 130 },
        { x: 700, w: 380, h: 380, y: 120 },
        { x: 0, w: 360, h: 340, y: 110 },
        { x: -700, w: 260, h: 230, y: 110 },
        { x: -1300, w: 140, h: 140, y: 120 },
      ],
      m.livery,
      { z: side * 450 },
    )
    box(pods, [965, 300, side * 450], [12, 220, 230], m.cockpit, {
      edges: false,
    })
  }

  // Power unit, seen once the bodywork lifts away.
  const pu = set.part('power-unit', 200)
  box(pu, [-500, 330, 0], [900, 360, 420], m.engine)
  cylinder(pu, [-150, 330, 0], 'x', 150, 0, 200, 32, m.heatShield)
  box(pu, [-1150, 260, 0], [400, 220, 300], m.gearbox)

  // Driver, halo and mirrors.
  const driver = set.part('driver', 900)
  sphere(driver, [820, 600, 0], 125, m.livery3)
  box(driver, [925, 610, 0], [40, 60, 180], m.visor, { edges: false })
  const halo = set.part('halo', 1150)
  const hoop: Vec3[] = [
    [1180, 720, 0],
    [1020, 760, 0],
    [760, 770, 230],
    [560, 700, 260],
    [450, 560, 270],
  ]
  bar(halo, [1300, 540, 0], hoop[0], 22, m.carbon)
  bar(halo, hoop[0], hoop[1], 26, m.carbon)
  for (const side of [-1, 1]) {
    const at = (i: number): Vec3 => [hoop[i][0], hoop[i][1], hoop[i][2] * side]
    for (let i = 1; i < hoop.length - 1; i++)
      bar(halo, at(i), at(i + 1), 26, m.carbon)
    bar(halo, [1250, 500, side * 260], [1250, 560, side * 420], 10, m.carbon)
    box(halo, [1250, 575, side * 440], [40, 70, 160], m.livery3)
  }

  // Front wing: main plane, two flaps, endplates and nose pylons.
  const fw = set.part('front-wing', 300)
  wing(fw, 2600, 100, 300, 28, 1800, -0.04, m.carbon)
  wing(fw, 2470, 165, 200, 18, 1640, -0.32, m.livery2)
  wing(fw, 2380, 230, 150, 14, 1640, -0.55, m.carbon)
  for (const side of [-1, 1]) {
    box(fw, [2500, 180, side * 900], [520, 220, 14], m.carbon)
    bar(fw, [2420, 160, side * 60], [2520, 110, side * 120], 12, m.carbon)
  }

  // Rear wing: main plane, flap, beam wing, endplates and pillar.
  const rw = set.part('rear-wing', 1350)
  wing(rw, -2050, 830, 330, 34, 980, 0.08, m.carbon)
  wing(rw, -2200, 925, 230, 22, 980, 0.45, m.livery2)
  wing(rw, -1950, 360, 220, 20, 760, 0.15, m.carbon)
  for (const side of [-1, 1]) {
    box(rw, [-2080, 690, side * 495], [520, 560, 14], m.carbon)
    logoDecal(rw, [-2080, 700], 300, side * 502, side > 0 ? 1 : -1, m.livery3)
  }
  bar(rw, [-1700, 200, 0], [-2000, 820, 0], 24, m.carbon)

  // Suspension: wishbones and a pushrod at each corner.
  const susp = set.part('suspension', 80)
  for (const [x, inner] of [
    [FRONT_AXLE, 300],
    [REAR_AXLE, 250],
  ]) {
    for (const side of [-1, 1]) {
      const upright = (dy: number): Vec3 => [
        x,
        WHEEL_RADIUS + dy,
        side * (TRACK - 170),
      ]
      for (const dx of [160, -160]) {
        bar(susp, [x + dx, 380, side * inner], upright(60), 14, m.carbon)
        bar(susp, [x + dx, 230, side * inner], upright(-120), 14, m.carbon)
      }
      bar(susp, upright(-100), [x - 120, 470, side * inner * 0.8], 11, m.carbon)
    }
  }

  const wheels = set.part('wheels', 0)
  wheel(wheels, FRONT_AXLE, TRACK, WHEEL_WIDTH, m)
  wheel(wheels, REAR_AXLE, -TRACK, WHEEL_WIDTH * 1.05, m)
  wheel(wheels, REAR_AXLE, TRACK, WHEEL_WIDTH * 1.05, m)

  // The detailed wheel sits on the front-left corner (its outer face is -z).
  for (const part of buildQuantisWheel(m).parts) {
    set.add({
      ...part,
      lift: 0,
      kit: {
        base: [FRONT_AXLE, WHEEL_RADIUS, -TRACK],
        fromScale: 1,
        toScale: 1.6,
        raise: 1500,
        subLift: part.lift,
        spread: 2,
      },
    })
  }

  return {
    parts: set.list(),
    axis: 1,
    center: [250, 380, 0],
    radius: 2450,
    floor: 0,
    grid: 250,
    shadow: 2700,
  }
}
