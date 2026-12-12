import { useActiveFile } from '../../state/useActiveFile'
import { useWorkspaceState } from '../../state/useWorkspaceState'
import { themeNames } from '../../theme/themes'
import { shortcuts, shortcutText } from '../../lib/shortcuts/registry'

export function StatusBar() {
  const file = useActiveFile()
  const { theme } = useWorkspaceState()
  return (
    <footer className="status-bar">
      <span>
        <span className="status-dot" aria-hidden="true" />
        {file?.name ?? 'cedz-portfolio'}
      </span>
      <span className="status-end">
        <span>{themeNames[theme]}</span>
        <span>{shortcutText(shortcuts[0].bindings[0])} launcher</span>
      </span>
    </footer>
  )
}
