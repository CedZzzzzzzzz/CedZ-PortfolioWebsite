import type { ModelMesh, Vec2 } from '../../../types/model'
import { createPartSet } from '../geometry'
import type { Materials } from '../materials'
import { box, cylinder } from '../primitives'

/** ESP32 DevKit V1, in millimetres. Up is +y; the USB port faces +x. */
export function buildEsp32(m: Materials): ModelMesh {
  const set = createPartSet()
  const top = 0.8
  const pinX = (i: number) => -17.78 + i * 2.54

  let g = set.part('pcb', 0)
  box(g, [0, 0, 0], [51.5, 1.6, 28.3], m.pcb)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 15; i++) {
      cylinder(
        g,
        [pinX(i), top + 0.04, side * 12.7],
        'y',
        0.9,
        0,
        0.08,
        16,
        m.pad,
        { edges: false },
      )
    }
  }
  const traces: [Vec2, Vec2][] = [
    [
      [1.5, 4],
      [21, 4],
    ],
    [
      [1.5, 6],
      [9.5, 6],
    ],
    [
      [15.5, 1.5],
      [21, 1.5],
    ],
    [
      [4, -6.5],
      [4, -11.6],
    ],
    [
      [11.5, -7.5],
      [21, -7.5],
    ],
    [
      [0.5, -3],
      [9.5, -3],
    ],
    [
      [17.8, 6.5],
      [17.8, 11.6],
    ],
    [
      [-2.5, 2],
      [-2.5, 11.6],
    ],
  ]
  for (const [a, b] of traces) {
    const width = Math.abs(b[0] - a[0]) + 0.45
    const depth = Math.abs(b[1] - a[1]) + 0.45
    box(
      g,
      [(a[0] + b[0]) / 2, top + 0.03, (a[1] + b[1]) / 2],
      [width, 0.06, depth],
      m.trace,
      { edges: false },
    )
  }

  g = set.part('module', 6)
  box(g, [-13.0, top + 0.4, 0], [25.5, 0.8, 18], m.modulePcb)

  g = set.part('antenna', 9)
  for (let k = 0; k < 7; k++) {
    const x = -25.0 + k * 0.85
    box(g, [x, top + 0.83, 0], [0.35, 0.06, 14.4], m.antenna, { edges: false })
    const z = k % 2 ? 7.0 : -7.0
    if (k < 6)
      box(g, [x + 0.425, top + 0.83, z], [1.2, 0.06, 0.35], m.antenna, {
        edges: false,
      })
  }

  g = set.part('shield', 16)
  box(g, [-10.1, top + 0.8 + 1.15, 0], [17.8, 2.3, 16], m.shield)
  box(g, [-10.1, top + 0.8 + 2.31, 0], [15.8, 0.02, 14], m.shield)

  g = set.part('headers', -12)
  for (const side of [-1, 1]) {
    box(g, [0, -0.8 - 1.25, side * 12.7], [38.1, 2.5, 2.5], m.plastic)
    for (let i = 0; i < 15; i++)
      box(g, [pinX(i), -5.0, side * 12.7], [0.64, 12, 0.64], m.pin, {
        edges: false,
      })
  }

  g = set.part('usb', 6)
  box(g, [24.0, top + 1.3, 0], [5.6, 2.6, 7.6], m.metal)
  box(g, [26.82, top + 1.3, 0], [0.06, 1.6, 6.4], m.slot, { edges: false })

  g = set.part('buttons', 6)
  for (const side of [-1, 1]) {
    box(g, [20.5, top + 0.75, side * 9.3], [3.4, 1.5, 4.4], m.metal)
    box(g, [20.5, top + 1.75, side * 9.3], [1.6, 0.5, 2.4], m.button)
  }

  g = set.part('uart', 6)
  box(g, [12.5, top + 0.45, 4.2], [5, 0.9, 5], m.ic)
  cylinder(g, [10.6, top + 0.92, 2.3], 'y', 0.35, 0, 0.04, 12, m.icDot, {
    edges: false,
  })

  g = set.part('ldo', 6)
  box(g, [8.0, top + 0.8, -7.6], [6.5, 1.6, 3.5], m.ic)
  box(g, [8.0, top + 0.1, -10.2], [3.0, 0.2, 1.8], m.metal)

  g = set.part('leds', 6)
  box(g, [16.6, top + 0.3, -3.2], [1.6, 0.6, 0.8], m.ledRed, { edges: false })
  box(g, [16.6, top + 0.3, 2.6], [1.6, 0.6, 0.8], m.ledBlue, { edges: false })

  g = set.part('passives', 6)
  const caps: Vec2[] = [
    [5.5, 2.6],
    [5.5, 5.4],
    [1.5, -6.2],
    [1.5, -8.8],
    [16.2, -6.5],
  ]
  for (const [x, z] of caps)
    box(g, [x, top + 0.5, z], [2.0, 1.0, 1.25], m.capacitor)

  return {
    parts: set.list(),
    axis: 1,
    center: [0, 0, 0],
    radius: 31,
    floor: -11.6,
    grid: 5,
    shadow: 30,
  }
}
