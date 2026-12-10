import type { Geometry, ModelMesh, Rgba } from '../../../types/model'
import { createPartSet } from '../geometry'
import type { Materials } from '../materials'
import { box, cylinder, extrude, panel } from '../primitives'

/** The landing banner, one block per █. */
const BANNER = [
  ' ██████ ███████ ██████  ███████',
  '██      ██      ██   ██    ███  ',
  '██      █████   ██   ██   ███   ',
  '██      ██      ██   ██  ███    ',
  ' ██████ ███████ ██████  ███████',
]

/**
 * This site's workspace, each pane on its own layer. It faces the camera
 * (explodes along z); screen-left is +x.
 */
export function buildPortfolioSite(m: Materials): ModelMesh {
  const set = createPartSet()
  const face = -0.1
  /** A flat pill of UI "text" on a pane's face. */
  const bar = (
    g: Geometry,
    x: number,
    y: number,
    w: number,
    h: number,
    color: Rgba,
    radius = Math.min(w, h) / 2,
  ) => panel(g, x, y, face, w, h, 0.02, radius, color, { edges: false })
  /** Same, left-aligned at x (screen-left is +x). */
  const text = (
    g: Geometry,
    x: number,
    y: number,
    w: number,
    h: number,
    color: Rgba,
  ) => bar(g, x - w / 2, y, w, h, color)

  let g = set.part('shell', 0)
  panel(g, 0, 5.6, 0.3, 16.6, 10.8, 0.25, 0.5, m.shell)
  // Drag gutters.
  for (const x of [4.7, -4.3])
    panel(g, x, 5.2, 0.15, 0.06, 1.2, 0.04, 0.03, m.muted, { edges: false })
  panel(g, 0.2, 5.3, 0.15, 1.2, 0.06, 0.04, 0.03, m.muted, { edges: false })

  g = set.part('topbar', -1.2)
  panel(g, 0, 10.4, 0, 15.8, 0.62, 0.15, 0.2, m.pane)
  extrude(
    g,
    [
      [7.2, 10.58],
      [7.38, 10.4],
      [7.2, 10.22],
      [7.02, 10.4],
    ],
    -face - 0.01,
    0.02,
    m.accent,
    { plane: 'xy', edges: false },
  )
  text(g, 6.75, 10.4, 0.35, 0.14, m.text)
  text(g, 6.2, 10.4, 2.4, 0.12, m.muted)
  bar(g, 0, 10.4, 0.9, 0.14, m.text)
  panel(g, -4.9, 10.4, -0.09, 1.8, 0.4, 0.03, 0.12, m.shell)
  text(g, -6.0, 10.4, 1.0, 0.12, m.muted)
  text(g, -7.2, 10.4, 0.5, 0.12, m.accent2)

  g = set.part('explorer', -2.2)
  panel(g, 6.3, 5.2, 0, 3.1, 9.0, 0.15, 0.3, m.pane)
  text(g, 7.6, 9.3, 1.4, 0.1, m.muted)
  const tree: [level: number, color: Rgba][] = [
    [0, m.accent2],
    [1, m.muted],
    [1, m.muted],
    [1, m.muted],
    [1, m.accent],
    [2, m.muted],
    [2, m.muted],
    [1, m.muted],
    [1, m.muted],
  ]
  tree.forEach(([level, color], i) => {
    const y = 8.8 - i * 0.5
    const x = 7.55 - level * 0.3
    if (i === 5)
      panel(g, 6.3, y, -0.085, 2.9, 0.42, 0.01, 0.08, m.row, { edges: false })
    bar(g, x, y, 0.2, 0.2, color === m.muted ? m.accent2 : color, 0.04)
    text(g, x - 0.25, y, 1.9 - level * 0.3, 0.11, color)
  })

  g = set.part('editor', -3.4)
  panel(g, 0.2, 7.55, 0, 8.8, 4.3, 0.15, 0.3, m.pane)
  for (let i = 0; i < 3; i++) {
    const x = 3.6 - i * 1.9
    panel(g, x, 9.42, -0.085, 1.8, 0.42, 0.01, 0.06, i === 0 ? m.row : m.pane, {
      edges: false,
    })
    bar(g, x + 0.65, 9.42, 0.16, 0.16, m.accent2, 0.03)
    text(g, x + 0.45, 9.42, 0.9, 0.1, m.muted)
    if (i === 0) bar(g, x, 9.23, 1.8, 0.04, m.accent, 0)
  }
  text(g, 4.2, 8.75, 2.6, 0.22, m.text)
  ;[3.4, 2.9].forEach((w, i) => text(g, 4.2, 8.35 - i * 0.26, w, 0.1, m.muted))
  for (let i = 0; i < 3; i++) {
    const cx = 2.95 - i * 2.75
    panel(g, cx, 6.75, -0.09, 2.5, 2.1, 0.03, 0.15, m.shell)
    panel(g, cx, 7.3, -0.11, 2.3, 0.9, 0.02, 0.1, m.thumbs[i], { edges: false })
    text(g, cx + 1.05, 6.6, 1.4, 0.12, m.text)
    text(g, cx + 1.05, 6.35, 1.9, 0.08, m.muted)
    for (let k = 0; k < 3; k++)
      bar(g, cx + 0.85 - k * 0.6, 6.0, 0.5, 0.16, m.row)
  }

  g = set.part('terminal', -2.8)
  panel(g, 0.2, 2.95, 0, 8.8, 4.5, 0.15, 0.3, m.pane)
  BANNER.forEach((row, r) =>
    [...row].forEach((char, c) => {
      if (char === '█')
        box(
          g,
          [4.2 - c * 0.105, 4.75 - r * 0.15, -0.12],
          [0.095, 0.14, 0.06],
          m.accent,
          { edges: false },
        )
    }),
  )
  ;[3.6, 3.0, 3.3].forEach((w, i) => {
    bar(g, 4.0, 3.7 - i * 0.32, 0.5, 0.12, m.ok)
    text(g, 3.6, 3.7 - i * 0.32, w, 0.1, m.muted)
  })
  bar(g, 4.05, 2.55, 0.2, 0.2, m.accent, 0.04)
  text(g, 3.8, 2.55, 2.2, 0.11, m.text)
  bar(g, 1.5, 2.55, 0.12, 0.24, m.accent, 0)
  for (let k = 0; k < 4; k++)
    panel(g, 3.5 - k * 1.1, 1.45, -0.09, 0.95, 0.32, 0.02, 0.16, m.shell)

  g = set.part('profile', -2.2)
  panel(g, -6.1, 5.2, 0, 3.5, 9.0, 0.15, 0.3, m.pane)
  cylinder(g, [-6.1, 8.25, -0.12], 'z', 0.85, 0, 0.06, 40, m.thumbs[0])
  cylinder(g, [-6.1, 8.25, -0.11], 'z', 0.95, 0.85, 0.05, 40, m.accent)
  const lines: [number, number, Rgba][] = [
    [2.4, 0.16, m.text],
    [2.0, 0.1, m.muted],
    [1.7, 0.1, m.muted],
  ]
  lines.forEach(([w, h, color], i) =>
    bar(g, -6.1, 7.05 - i * 0.32, w, h, color),
  )
  for (let k = 0; k < 4; k++)
    panel(g, -4.95 - k * 0.77, 5.85, -0.09, 0.6, 0.6, 0.03, 0.12, m.shell)
  m.themeDots.forEach((color, k) =>
    cylinder(g, [-4.85 - k * 0.5, 5.0, -0.12], 'z', 0.18, 0, 0.06, 24, color),
  )
  for (let k = 0; k < 2; k++) {
    panel(g, -6.1, 4.0 - k * 0.65, -0.09, 2.9, 0.48, 0.03, 0.12, m.shell)
    text(g, -5.2, 4.0 - k * 0.65, 1.2, 0.1, m.muted)
  }

  g = set.part('launcher', -4.6)
  panel(g, 0.2, 8.0, -0.2, 5.4, 2.9, 0.12, 0.25, m.shell)
  panel(g, 0.2, 9.0, -0.27, 5.0, 0.48, 0.02, 0.12, m.pane, { edges: false })
  panel(g, 2.45, 9.0, -0.29, 0.12, 0.28, 0.02, 0, m.accent, { edges: false })
  for (let k = 0; k < 4; k++) {
    const y = 8.35 - k * 0.45
    if (k === 0)
      panel(g, 0.2, y, -0.27, 5.0, 0.38, 0.02, 0.08, m.row, { edges: false })
    panel(
      g,
      2.45,
      y,
      -0.29,
      0.18,
      0.18,
      0.02,
      0.04,
      k === 0 ? m.accent : m.accent2,
      { edges: false },
    )
    panel(
      g,
      1.3 - (k % 2) * 0.3,
      y,
      -0.29,
      1.9 - (k % 2) * 0.6,
      0.1,
      0.02,
      0.05,
      m.muted,
      { edges: false },
    )
  }

  // Byte, the dragon ninja, as voxels with a speech bubble.
  g = set.part('byte', -5.4)
  const bx = -9.4
  const by = 2.2
  const bz = -0.8
  box(g, [bx, by, bz], [1.3, 1.0, 1.0], m.accent2)
  box(g, [bx, by + 0.18, bz - 0.01], [1.34, 0.18, 1.04], m.accent)
  box(g, [bx - 0.85, by + 0.2, bz + 0.3], [0.5, 0.08, 0.1], m.accent)
  box(g, [bx - 0.8, by + 0.05, bz + 0.3], [0.45, 0.08, 0.1], m.accent)
  for (const dx of [-0.38, 0.38]) {
    box(g, [bx + dx, by + 0.62, bz], [0.14, 0.3, 0.14], m.text)
    box(g, [bx + dx, by - 0.02, bz - 0.51], [0.18, 0.2, 0.02], m.text, {
      edges: false,
    })
  }
  for (let k = 0; k < 3; k++)
    box(
      g,
      [bx - 0.3 + k * 0.3, by + 0.58, bz + 0.3],
      [0.12, 0.22, 0.12],
      m.accent,
    )
  box(g, [bx, by - 0.3, bz - 0.51], [0.4, 0.06, 0.02], m.shell, {
    edges: false,
  })
  box(g, [bx, by - 0.85, bz], [0.9, 0.7, 0.7], m.accent2)
  for (const dx of [-0.28, 0.28])
    box(g, [bx + dx, by - 1.3, bz], [0.25, 0.2, 0.3], m.accent2)
  panel(g, bx + 0.2, by + 1.55, bz, 1.6, 0.7, 0.06, 0.3, m.shell)
  for (let k = 0; k < 3; k++)
    cylinder(
      g,
      [bx - 0.05 + k * 0.25, by + 1.55, bz - 0.05],
      'z',
      0.06,
      0,
      0.03,
      12,
      m.text,
      { edges: false },
    )

  return {
    parts: set.list(),
    axis: 2,
    center: [-0.6, 5.6, 0],
    radius: 11,
    floor: 0.17,
    grid: 1,
    shadow: 8,
  }
}
