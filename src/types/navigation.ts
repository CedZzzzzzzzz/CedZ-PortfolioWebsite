export type ThemeName = 'light' | 'dark' | 'blue' | 'tokyo' | 'fire' | 'scar'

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
