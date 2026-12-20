import { useEffect, type Dispatch } from 'react'
import type { WorkspaceAction } from '../state/types'

const lightQuery = '(prefers-color-scheme: light)'

/** While enabled, keeps Light/Dark in step with the device setting. */
export function useFollowSystemScheme(
  enabled: boolean,
  dispatch: Dispatch<WorkspaceAction>,
) {
  useEffect(() => {
    const media = window.matchMedia?.(lightQuery)
    if (!enabled || !media) return
    const apply = () =>
      dispatch({ type: 'apply-system-scheme', prefersLight: media.matches })
    apply()
    media.addEventListener?.('change', apply)
    return () => media.removeEventListener?.('change', apply)
  }, [enabled, dispatch])
}

export function prefersLightScheme() {
  return window.matchMedia?.(lightQuery).matches ?? false
}
