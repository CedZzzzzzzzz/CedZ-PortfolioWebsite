export type SidePanel = 'explorer' | 'profile'

export function isSidePanel(value: unknown): value is SidePanel {
  return value === 'explorer' || value === 'profile'
}
