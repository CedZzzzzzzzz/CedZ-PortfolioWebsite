import type { ModelMesh } from '../../../types/model'
import { createPartSet } from '../geometry'
import type { Materials } from '../materials'
import { box, cylinder } from '../primitives'
import { buildEsp32 } from './esp32'

/**
 * The EcoBench as built: steel frame, a roof that is half corrugated sheet and
 * half solar panel, a slatted seat and a wooden cabinet with the electronics.
 * Units are roughly decimetres; +x is the cabinet end, seen on screen-left.
 * The ESP32 DevKit rides inside the controller and grows out of it on explode.
 */
export function buildEcobench(m: Materials): ModelMesh {
  const set = createPartSet()

  let g = set.part('frame', 0)
  for (const x of [-8.5, 7.5])
    for (const z of [-1.9, 1.9]) box(g, [x, 2.2, z], [0.4, 4.4, 0.4], m.steel)
  for (const x of [-8.5, 7.5]) box(g, [x, 4.25, 0], [0.4, 0.3, 4.2], m.steel)
  for (const z of [-1.9, 1.9]) box(g, [-0.5, 1.0, z], [16.4, 0.3, 0.3], m.steel)
  for (const x of [-9.6, 13.4]) {
    for (const z of [-2.5, 2.5]) {
      box(g, [x, 10.5, z], [0.45, 21, 0.45], m.steel)
      box(g, [x, 0.05, z], [1.0, 0.1, 1.0], m.steel)
    }
  }
  for (const z of [-3.4, 3.4]) box(g, [1.9, 21.1, z], [24.4, 0.4, 0.4], m.steel)
  for (const x of [-10.1, 1.9, 13.9])
    box(g, [x, 21.1, 0], [0.4, 0.4, 7.2], m.steel)
  for (const x of [-9.6, 13.4]) box(g, [x, 14.0, 0], [0.3, 0.3, 5.0], m.steel)
  // Seat end caps.
  for (const x of [-8.95, 7.95]) box(g, [x, 4.55, 0], [0.25, 0.4, 4.2], m.steel)
  // Cabinet stand, tied into the seat frame.
  for (const x of [9.1, 12.1])
    for (const z of [-1.5, 1.5]) box(g, [x, 2.2, z], [0.35, 4.4, 0.35], m.steel)
  box(g, [10.6, 4.3, 0], [3.7, 0.2, 3.7], m.steel)
  for (const z of [-1.5, 1.5]) {
    box(g, [10.6, 1.0, z], [3.0, 0.3, 0.3], m.steel)
    box(g, [8.3, 1.0, z], [1.6, 0.3, 0.3], m.steel)
    box(g, [8.5, 4.25, z], [1.2, 0.3, 0.3], m.steel)
  }
  for (const x of [9.1, 12.1]) box(g, [x, 1.0, 0], [0.3, 0.3, 3.0], m.steel)
  for (const x of [9.1, 12.1])
    for (const z of [-1.5, 1.5]) box(g, [x, 0.05, z], [0.8, 0.1, 0.8], m.steel)

  g = set.part('roof', 5)
  box(g, [-4.1, 21.4, 0], [11.8, 0.08, 7.0], m.roofSheet)
  for (let i = 0; i < 17; i++)
    box(g, [-4.1, 21.5, -3.2 + i * 0.4], [11.8, 0.12, 0.12], m.roofSheet, {
      edges: false,
    })

  g = set.part('solar', 8)
  box(g, [7.9, 21.45, 0], [11.6, 0.25, 6.9], m.aluminium)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 3; j++) {
      const x = 7.9 + (i - 1.5) * 2.75
      const z = (j - 1) * 2.2
      box(g, [x, 21.6, z], [2.65, 0.06, 2.1], m.solarCell)
      for (const dx of [-0.65, 0, 0.65])
        box(g, [x + dx, 21.64, z], [0.05, 0.02, 2.05], m.aluminium, {
          edges: false,
        })
    }
  }
  box(g, [12.4, 21.1, 2.4], [1.4, 0.35, 0.9], m.enclosure)
  cylinder(g, [13.1, 15.8, -2.2], 'y', 0.07, 0, 10.4, 8, m.plastic, {
    edges: false,
  })

  g = set.part('seat', 3)
  for (let i = 0; i < 5; i++)
    box(g, [-0.5, 4.55, -1.8 + i * 0.9], [16.8, 0.2, 0.6], m.slat)

  g = set.part('cabinet', 6)
  box(g, [10.6, 7.5, 0], [3.6, 6.2, 3.6], m.cabinetWood)
  box(g, [10.6, 10.0, -1.81], [3.3, 0.04, 0.02], m.slot, { edges: false })

  // Ports and laptop face the seat (-x).
  g = set.part('ports', 6)
  box(g, [8.74, 9.3, 0], [0.12, 0.9, 2.8], m.enclosure)
  for (let i = 0; i < 3; i++)
    box(g, [8.67, 9.3, -1.0 + i * 0.7], [0.04, 0.2, 0.48], m.slot, {
      edges: false,
    })
  box(g, [8.67, 9.3, 1.05], [0.04, 0.13, 0.34], m.slot, { edges: false })

  g = set.part('battery', 0)
  box(g, [10.6, 6.0, 0.2], [2.8, 2.6, 2.6], m.enclosure)
  const leds = [m.ledGreen, m.ledGreen, m.ledGreen, m.ledRed]
  leds.forEach((color, i) =>
    box(g, [9.9 + i * 0.4, 6.9, -1.12], [0.22, 0.12, 0.04], color, {
      edges: false,
    }),
  )

  box(
    set.part('controller', 0),
    [10.6, 8.55, 0.3],
    [2.2, 0.5, 1.7],
    m.enclosure,
  )

  g = set.part('dashboard', 9)
  box(g, [10.5, 10.72, 0], [2.3, 0.16, 3.2], m.laptop)
  box(g, [10.65, 10.81, 0], [1.3, 0.02, 2.8], m.slot, { edges: false })
  box(g, [11.65, 11.9, 0], [0.1, 2.2, 3.2], m.laptop)
  box(g, [11.59, 11.95, 0], [0.02, 1.85, 2.9], m.dashboard, { edges: false })
  const cards: [number, number, number, number][] = [
    [12.55, -1.1, 0.6, 0.5],
    [12.55, -0.15, 0.6, 1.1],
    [11.55, 0, 0.9, 2.6],
  ]
  for (const [y, z, h, w] of cards)
    box(g, [11.57, y, z], [0.01, h, w], m.dashboardCard, { edges: false })

  g = set.part('crank', 2)
  cylinder(g, [12.5, 7.6, 0], 'x', 0.9, 0.3, 0.15, 36, m.metal)
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2
    box(g, [12.5, 7.6 + Math.cos(a), Math.sin(a)], [0.15, 0.2, 0.2], m.metal, {
      edges: false,
    })
  }
  cylinder(g, [12.7, 7.6, 0], 'x', 0.3, 0, 0.3, 20, m.aluminium)
  box(g, [12.95, 6.75, 0], [0.25, 2.1, 0.4], m.aluminium)
  cylinder(g, [13.0, 5.9, 0], 'x', 0.22, 0, 0.8, 16, m.plastic)

  for (const part of buildEsp32(m).parts) {
    set.add({
      ...part,
      lift: 0,
      kit: {
        base: [10.6, 9.0, 0.3],
        fromScale: 0.03,
        toScale: 0.17,
        raise: 14,
        subLift: part.lift,
        spread: 1,
      },
    })
  }

  return {
    parts: set.list(),
    axis: 1,
    center: [2, 11, 0],
    radius: 17,
    floor: 0,
    grid: 2,
    shadow: 14,
  }
}
