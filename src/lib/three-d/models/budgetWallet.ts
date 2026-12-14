import type { ModelMesh, Vec2 } from '../../../types/model'
import { createPartSet } from '../geometry'
import type { Materials } from '../materials'
import { rotate2d } from '../polygon'
import { box, cylinder, extrude, panel, sheetPanel } from '../primitives'

/** The strap loop around the wallet's right edge, as one outline. */
function strapOutline(): Vec2[] {
  const points: Vec2[] = [
    [3.0, 1.1],
    [5.5, 1.1],
  ]
  for (let i = 1; i < 12; i++) {
    const a = Math.PI / 2 - (i / 12) * Math.PI
    points.push([5.5 + 1.1 * Math.cos(a), 1.1 * Math.sin(a)])
  }
  points.push([5.5, -1.1], [3.4, -1.1], [3.4, -0.8], [5.5, -0.8])
  for (let i = 1; i < 12; i++) {
    const a = -Math.PI / 2 + (i / 12) * Math.PI
    points.push([5.5 + 0.8 * Math.cos(a), 0.8 * Math.sin(a)])
  }
  points.push([5.5, 0.8], [3.0, 0.8])
  return points
}

/** A green wallet: cards are the expenses, the receipt is the PDF report, the bars are the AI insights. */
export function buildBudgetWallet(m: Materials): ModelMesh {
  const set = createPartSet()

  let g = set.part('wallet', 0)
  panel(g, 0, 0, 0, 11, 8.5, 1.6, 1.2, m.leather)
  const sx = 5.05
  const sy = 3.8
  const sz = -0.815
  for (let x = -sx + 0.9; x < sx - 0.9; x += 0.6) {
    for (const y of [-sy, sy])
      box(g, [x + 0.17, y, sz], [0.34, 0.06, 0.03], m.stitch, { edges: false })
  }
  for (let y = -sy + 0.9; y < sy - 0.9; y += 0.6) {
    for (const x of [-sx, sx])
      box(g, [x, y + 0.17, sz], [0.06, 0.34, 0.03], m.stitch, { edges: false })
  }
  extrude(g, strapOutline(), -0.2, 2.8, m.strap)
  cylinder(g, [4.3, 1.2, -1.15], 'z', 0.66, 0.46, 0.1, 40, m.snapRing)
  cylinder(g, [4.3, 1.2, -1.24], 'z', 0.46, 0, 0.26, 40, m.snap)

  g = set.part('cards', 2.5)
  const cardPivot: Vec2 = [-0.3, 2.9]
  panel(g, 0.4, 3.6, 0.35, 9.2, 5.8, 0.08, 0.45, m.cardWhite, { angle: -0.05 })
  panel(g, -0.3, 2.9, 0.15, 9.2, 5.8, 0.08, 0.45, m.cardGreen, { angle: 0.03 })
  sheetPanel(
    g,
    cardPivot,
    0.03,
    -3.3,
    4.6,
    0.085,
    1.2,
    0.9,
    0.05,
    0.15,
    m.cardChip,
  )
  sheetPanel(
    g,
    cardPivot,
    0.03,
    2.6,
    5.1,
    0.095,
    1.6,
    0.18,
    0.03,
    0.05,
    m.cardInk,
  )

  g = set.part('report', 5)
  const pivot: Vec2 = [-2.4, 4.6]
  const tilt = 0.16
  const receipt: Vec2[] = [
    [-4.3, 8.0],
    [-0.5, 8.0],
    [-0.5, 1.2],
  ]
  // Torn bottom edge.
  for (let x = -0.85; x > -4.4; x -= 0.35)
    receipt.push([x, receipt.length % 2 ? 1.5 : 1.2])
  extrude(g, rotate2d(receipt, pivot, tilt), -0.6, 0.04, m.receipt, {
    plane: 'xy',
  })
  sheetPanel(g, pivot, tilt, -3.0, 7.55, 0.545, 2.0, 0.22, 0.02, 0.05, m.bar)
  ;[2.6, 2.0, 2.4].forEach((w, i) =>
    sheetPanel(
      g,
      pivot,
      tilt,
      -4.0 + w / 2,
      7.15 - i * 0.28,
      0.545,
      w,
      0.1,
      0.02,
      0.04,
      m.receiptInk,
    ),
  )

  g = set.part('insights', 7)
  ;[0.5, 0.8, 0.6, 1.0, 1.25].forEach((h, i) =>
    sheetPanel(
      g,
      pivot,
      tilt,
      -3.8 + i * 0.55,
      6.1 + h / 2,
      0.53,
      0.35,
      h,
      0.06,
      0.06,
      i === 4 ? m.bar : m.barLight,
    ),
  )
  const star: Vec2[] = []
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    const r = i % 2 ? 0.16 : 0.5
    star.push([-0.95 + r * Math.cos(a), 7.4 + r * Math.sin(a)])
  }
  extrude(g, rotate2d(star, pivot, tilt), -0.62, 0.08, m.bar, { plane: 'xy' })

  return {
    parts: set.list(),
    axis: 1,
    center: [0, 1.6, 0],
    radius: 9,
    floor: -4.3,
    grid: 1,
    shadow: 6,
  }
}
