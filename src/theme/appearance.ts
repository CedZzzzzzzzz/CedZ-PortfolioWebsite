import type { Accent, ThemeName } from '../types/navigation'

export const accents: readonly Accent[] = [
  'graphite',
  'blue',
  'tokyo',
  'fire',
  'scar',
]

export const accentNames: Record<Accent, string> = {
  graphite: 'Graphite',
  blue: 'Night Blue',
  tokyo: 'Tokyo Night',
  fire: 'Fire',
  scar: 'Scar',
}

/** The dark theme each accent stands for. */
const darkThemes: Record<Accent, Exclude<ThemeName, 'light'>> = {
  graphite: 'dark',
  blue: 'blue',
  tokyo: 'tokyo',
  fire: 'fire',
  scar: 'scar',
}

/** The accent a dark theme carries; Light has none of its own. */
export function accentOf(theme: ThemeName): Accent | null {
  return accents.find((accent) => darkThemes[accent] === theme) ?? null
}

export function themeFor(light: boolean, accent: Accent): ThemeName {
  return light ? 'light' : darkThemes[accent]
}
