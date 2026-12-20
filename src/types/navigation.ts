export type ThemeName = 'light' | 'dark' | 'blue' | 'tokyo' | 'fire' | 'scar'

/** Accent color; in Dark it picks the dark theme, in Light it tints the light theme. */
export type Accent = 'graphite' | 'blue' | 'tokyo' | 'fire' | 'scar'

export type FileKind =
  | 'about'
  | 'experience'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'project'
  | 'certification'
  | 'models'
  | 'model'
  | 'resume'
  | 'contact'

export interface PortfolioFile {
  id: string
  name: string
  kind: FileKind
  parentId?: string
}
