import type { WorkspaceState } from './types'

export function createInitialState(): WorkspaceState {
  return {
    tabs: [],
    activeFileId: null,
    selectedSkill: null,
    projectImages: {},
    profileImage: null,
    theme: 'dark',
    accent: 'graphite',
    followSystem: false,
    plainView: false,
    byteOpen: false,
    resumeUrl: null,
  }
}
