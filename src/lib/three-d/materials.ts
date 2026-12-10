import type { Rgba } from '../../types/model'

/** The theme colours a scene needs, as hex. */
export interface SceneTokens {
  bg: string
  fg: string
  mut: string
  ac: string
  ac2: string
  card: string
  ok: string
  warn: string
}

export type Rgb = [number, number, number]

/** Parses `#rgb` or `#rrggbb`, the two forms tokens.css uses. */
export function hexToRgb(hex: string): Rgb {
  if (!/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(hex))
    throw new Error(`Expected #rgb or #rrggbb, got ${hex}`)
  const digits =
    hex.length === 4
      ? [...hex.slice(1)].map((c) => c + c).join('')
      : hex.slice(1)
  return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16) / 255) as Rgb
}

export function mixHex(from: string, to: string, t: number): Rgb {
  const a = hexToRgb(from)
  const b = hexToRgb(to)
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ]
}

const withShine = (rgb: Rgb, shine: number): Rgba => [
  rgb[0],
  rgb[1],
  rgb[2],
  shine,
]
const fixed = (hex: string, shine: number): Rgba =>
  withShine(hexToRgb(hex), shine)
/** Shine above 1.5 tells the shader the surface emits light. */
const glow = (rgb: Rgb): Rgba => withShine(rgb, 2)

/**
 * Every material the models use. Real-world surfaces (metal, rubber, wood)
 * keep fixed colours; the site's own UI surfaces follow the active theme.
 */
export function createMaterials(t: SceneTokens) {
  return {
    // ESP32 DevKit
    pcb: fixed('#1c2533', 0.35),
    trace: fixed('#2f4a6a', 0.45),
    pad: fixed('#c9a54a', 0.9),
    modulePcb: fixed('#24344c', 0.35),
    antenna: fixed('#3d6594', 0.5),
    shield: fixed('#b8bdc5', 1),
    ic: fixed('#1b1b1e', 0.3),
    icDot: fixed('#9a9a9a', 0.6),
    plastic: fixed('#151515', 0.2),
    pin: fixed('#d4b25a', 0.95),
    metal: fixed('#c3c7cd', 1),
    slot: fixed('#050505', 0.1),
    capacitor: fixed('#a9855a', 0.4),
    button: fixed('#262626', 0.2),
    ledRed: glow([1, 0.3, 0.3]),
    ledBlue: glow([0.3, 0.64, 1]),
    ledGreen: glow(hexToRgb(t.ok)),
    // F1 wheel
    rubber: fixed('#1d1d20', 0.18),
    stripe: withShine(hexToRgb(t.warn), 0.3),
    rim: fixed('#3b3e44', 0.85),
    disc: fixed('#2a2a2c', 0.4),
    nut: withShine(hexToRgb(t.ac), 0.9),
    caliper: withShine(hexToRgb(t.ac2), 0.8),
    upright: fixed('#6b6f76', 0.7),
    // F1 car: matte navy body, red and yellow details
    livery: fixed('#1e2a4a', 0.35),
    livery2: fixed('#d4202f', 0.5),
    livery3: fixed('#f6c21c', 0.5),
    carbon: fixed('#141417', 0.55),
    cockpit: fixed('#0a0a0c', 0.3),
    plank: fixed('#7a5a3a', 0.3),
    visor: fixed('#1a2230', 1.1),
    engine: fixed('#4a4d54', 0.9),
    heatShield: fixed('#b9862f', 0.9),
    gearbox: fixed('#2e3036', 0.7),
    // EcoBench
    steel: fixed('#2a2b2f', 0.55),
    slat: fixed('#1f2023', 0.45),
    roofSheet: fixed('#9aa3ab', 0.75),
    cabinetWood: fixed('#3b2f28', 0.25),
    aluminium: fixed('#9aa0a8', 0.9),
    solarCell: fixed('#14213a', 0.8),
    enclosure: fixed('#2a2d33', 0.3),
    laptop: fixed('#3a3d42', 0.8),
    dashboard: glow([0.12, 0.42, 0.24]),
    dashboardCard: fixed('#e9f5ec', 0.2),
    // HackathonsPH map, in the site's brand: near-black, lime, purple, orange
    sea: fixed('#141414', 0.3),
    luzon: fixed('#96e03c', 0.35),
    visayas: fixed('#7cc531', 0.35),
    mindanao: fixed('#62a52a', 0.35),
    pinHead: fixed('#8b5cf6', 0.8),
    team: [
      fixed('#96e03c', 0.5),
      fixed('#8b5cf6', 0.5),
      fixed('#f97316', 0.5),
    ] as const,
    paper: fixed('#e9e6df', 0.2),
    paperShade: fixed('#d6d2c8', 0.2),
    // Budget Tracker wallet
    leather: fixed('#173f2c', 0.45),
    stitch: fixed('#4f9a72', 0.2),
    strap: fixed('#1e5539', 0.45),
    snap: glow([0.24, 0.86, 0.52]),
    snapRing: fixed('#123322', 0.6),
    cardGreen: fixed('#2fbf71', 0.5),
    cardWhite: fixed('#e6ebe8', 0.4),
    cardChip: fixed('#d8b25a', 0.95),
    cardInk: fixed('#1d7a48', 0.2),
    receipt: fixed('#f1efe8', 0.2),
    receiptInk: fixed('#9aa39d', 0.1),
    bar: fixed('#2fbf71', 0.45),
    barLight: fixed('#7fe0a8', 0.45),
    // This site, in the active theme
    shell: withShine(mixHex(t.bg, t.fg, 0.05), 0.2),
    pane: withShine(mixHex(t.card, t.fg, 0.09), 0.25),
    row: withShine(mixHex(t.card, t.fg, 0.16), 0.2),
    text: withShine(hexToRgb(t.fg), 0.2),
    muted: withShine(hexToRgb(t.mut), 0.1),
    accent: withShine(hexToRgb(t.ac), 0.5),
    accent2: withShine(hexToRgb(t.ac2), 0.5),
    ok: withShine(hexToRgb(t.ok), 0.4),
    thumbs: [
      withShine(mixHex(t.ac, t.bg, 0.45), 0.4),
      withShine(mixHex(t.ac2, t.bg, 0.45), 0.4),
      withShine(mixHex(t.ok, t.bg, 0.5), 0.4),
    ] as const,
    /** Accent of each site theme, for the theme picker dots. */
    themeDots: [
      '#111827',
      '#f2f2f2',
      '#4da3ff',
      '#ff2e4d',
      '#ff6a00',
      '#ff3158',
    ].map((hex) => fixed(hex, 0.5)),
  }
}

export type Materials = ReturnType<typeof createMaterials>
