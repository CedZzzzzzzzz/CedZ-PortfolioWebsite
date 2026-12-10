import type { ModelMesh, Rgba, Vec2, Vec3 } from '../../../types/model'
import { createPartSet, pushLine } from '../geometry'
import type { Materials } from '../materials'
import { roundedRect } from '../polygon'
import { cylinder, extrude, lathe, panel, sphere } from '../primitives'

type Region = 'luzon' | 'visayas' | 'mindanao'

/** Island outlines as [longitude, latitude], simplified by hand. */
const ISLANDS: Record<Region, Vec2[][]> = {
  luzon: [
    [
      [120.6, 18.5],
      [121.2, 18.6],
      [122.2, 18.5],
      [122.0, 17.2],
      [122.2, 16.6],
      [121.6, 15.8],
      [121.6, 14.9],
      [121.9, 14.2],
      [122.6, 14.2],
      [123.3, 13.8],
      [124.0, 13.0],
      [124.1, 12.6],
      [123.6, 12.8],
      [123.0, 13.1],
      [122.6, 13.4],
      [122.0, 13.8],
      [121.4, 13.8],
      [120.9, 13.7],
      [120.6, 14.3],
      [121.0, 14.55],
      [120.6, 14.75],
      [120.3, 14.9],
      [119.9, 15.6],
      [119.9, 16.3],
      [120.3, 16.2],
      [120.4, 16.7],
      [120.4, 17.5],
    ],
    [
      [120.4, 13.5],
      [121.2, 13.45],
      [121.5, 12.6],
      [121.2, 12.2],
      [120.6, 12.4],
      [120.3, 13.0],
    ],
    [
      [117.2, 8.35],
      [117.6, 8.5],
      [118.7, 9.5],
      [119.8, 10.5],
      [119.6, 11.45],
      [119.3, 11.1],
      [118.5, 10.3],
      [117.5, 9.2],
      [117.1, 8.6],
    ],
    [
      [123.2, 12.45],
      [123.9, 12.3],
      [123.7, 11.95],
      [123.25, 12.05],
    ],
    [
      [124.1, 14.05],
      [124.4, 14.1],
      [124.35, 13.55],
      [124.15, 13.6],
    ],
    [
      [121.85, 13.55],
      [122.15, 13.5],
      [122.1, 13.2],
      [121.8, 13.3],
    ],
    [
      [121.85, 20.55],
      [122.05, 20.5],
      [122.0, 20.25],
      [121.85, 20.3],
    ],
  ],
  visayas: [
    [
      [121.9, 11.9],
      [122.6, 11.6],
      [123.05, 11.25],
      [122.5, 10.55],
      [122.0, 10.5],
      [121.9, 11.3],
    ],
    [
      [122.9, 10.95],
      [123.55, 10.75],
      [123.25, 9.1],
      [122.6, 9.3],
      [122.4, 10.35],
    ],
    [
      [124.0, 11.3],
      [124.15, 10.6],
      [123.6, 9.45],
      [123.5, 10.1],
    ],
    [
      [124.0, 10.05],
      [124.6, 10.1],
      [124.5, 9.6],
      [124.05, 9.65],
    ],
    [
      [124.35, 11.45],
      [124.95, 11.15],
      [125.25, 10.1],
      [124.8, 10.0],
      [124.4, 10.6],
    ],
    [
      [124.3, 12.55],
      [125.3, 12.55],
      [125.75, 11.4],
      [125.1, 11.05],
      [124.5, 11.65],
    ],
  ],
  mindanao: [
    [
      [122.0, 7.0],
      [122.4, 7.9],
      [123.5, 8.5],
      [124.3, 8.6],
      [124.8, 9.0],
      [125.5, 9.8],
      [126.1, 9.0],
      [126.6, 7.3],
      [126.2, 6.3],
      [125.4, 5.6],
      [125.2, 6.1],
      [124.2, 6.2],
      [124.0, 7.3],
      [123.0, 7.5],
      [122.2, 6.9],
    ],
    [
      [126.0, 10.0],
      [126.15, 9.95],
      [126.1, 9.7],
      [125.95, 9.75],
    ],
    [
      [121.8, 6.75],
      [122.3, 6.7],
      [122.2, 6.4],
      [121.85, 6.45],
    ],
    [
      [120.8, 6.05],
      [121.3, 6.05],
      [121.2, 5.85],
      [120.85, 5.85],
    ],
  ],
}

/** Mountains as [longitude, latitude, height]. */
const PEAKS: Record<Region, Vec3[]> = {
  luzon: [
    [120.9, 17.1, 0.55],
    [121.1, 16.6, 0.7],
    [120.8, 16.3, 0.5],
    [121.9, 17.0, 0.4],
    [123.7, 13.25, 0.6],
  ],
  visayas: [[123.13, 10.41, 0.55]],
  mindanao: [
    [125.27, 6.99, 0.85],
    [124.6, 7.9, 0.5],
    [125.6, 7.6, 0.45],
  ],
}

/** Illustrative event spots: Manila, Cebu, Davao, Iloilo, Baguio. */
const EVENTS: Vec2[] = [
  [121.0, 14.6],
  [123.9, 10.3],
  [125.6, 7.1],
  [122.56, 10.7],
  [120.6, 16.4],
]

const REGION_LIFT: Record<Region, number> = {
  luzon: 0.6,
  visayas: 1.3,
  mindanao: 2.0,
}

/** Longitude/latitude to model space: 1 unit per degree, centred on 122°E 12°N, north = +z. */
const toModel = ([lon, lat]: Vec2): Vec2 => [122 - lon, lat - 12]

export function buildHackathonsMap(m: Materials): ModelMesh {
  const set = createPartSet()
  const regionColor: Record<Region, Rgba> = {
    luzon: m.luzon,
    visayas: m.visayas,
    mindanao: m.mindanao,
  }

  let g = set.part('sea', 0)
  extrude(g, roundedRect(0, 0.8, 11.5, 17.2, 0.8), -0.3, 0.25, m.sea)
  // North arrow.
  extrude(
    g,
    [
      [4.6, 7.0],
      [4.9, 7.9],
      [5.2, 7.0],
      [4.9, 7.25],
    ],
    -0.05,
    0.04,
    m.accent,
    { edges: false },
  )

  for (const region of ['luzon', 'visayas', 'mindanao'] as const) {
    const part = set.part(region, REGION_LIFT[region])
    const color = regionColor[region]
    for (const island of ISLANDS[region])
      extrude(part, island.map(toModel), 0, 0.35, color)
    for (const [lon, lat, height] of PEAKS[region]) {
      const [x, z] = toModel([lon, lat])
      lathe(
        part,
        [
          [0.42, 0, color],
          [0.001, height, color],
        ],
        16,
        [x, 0.35, z],
        'y',
      )
    }
  }

  g = set.part('pins', 3.2)
  for (const spot of EVENTS) {
    const [x, z] = toModel(spot)
    cylinder(g, [x, 0.95, z], 'y', 0.05, 0, 1.2, 8, m.metal, { edges: false })
    sphere(g, [x, 1.75, z], 0.28, m.pinHead)
    cylinder(g, [x, 0.37, z], 'y', 0.36, 0.24, 0.03, 24, m.pinHead, {
      edges: false,
    })
  }
  // Floating event card over Manila.
  panel(g, 1.0, 3.4, 2.6, 2.4, 1.4, 0.06, 0.15, m.paper)
  panel(g, 1.0, 3.95, 2.55, 2.4, 0.2, 0.04, 0.05, m.luzon, { edges: false })
  ;[1.8, 1.2, 1.5].forEach((w, i) =>
    panel(
      g,
      1.0 + (1.8 - w) / 2,
      3.5 - i * 0.28,
      2.55,
      w,
      0.1,
      0.03,
      0.04,
      m.muted,
      { edges: false },
    ),
  )

  g = set.part('teams', 4)
  const team: Vec2[] = [
    [4.0, 3.0],
    [4.8, 3.6],
    [4.9, 2.6],
  ]
  team.forEach(([x, z], i) => {
    cylinder(g, [x, 0.1, z], 'y', 0.34, 0, 0.2, 24, m.team[i])
    cylinder(g, [x, 0.5, z], 'y', 0.18, 0, 0.6, 20, m.team[i], { edges: false })
    sphere(g, [x, 1.0, z], 0.24, m.team[i])
  })
  team.forEach((p, i) => {
    const q = team[(i + 1) % team.length]
    pushLine(g, [p[0], 1.0, p[1]], [q[0], 1.0, q[1]])
  })

  g = set.part('digest', 5)
  const ex = -4.6
  const ez = 4
  const ey = 1.0
  const top = ey + 0.06
  extrude(g, roundedRect(ex, ez, 3.2, 2.1, 0.12), ey - 0.06, 0.12, m.paper)
  extrude(
    g,
    [
      [ex - 1.55, ez + 1.0],
      [ex + 1.55, ez + 1.0],
      [ex, ez - 0.15],
    ],
    top,
    0.03,
    m.paperShade,
  )
  cylinder(g, [ex, top + 0.05, ez + 0.05], 'y', 0.25, 0, 0.05, 20, m.pinHead)

  return {
    parts: set.list(),
    axis: 1,
    center: [0, 0, 0.6],
    radius: 10,
    floor: -0.32,
    grid: 1,
    shadow: 7,
  }
}
