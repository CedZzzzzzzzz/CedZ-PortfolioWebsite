import { useByte } from '../../hooks/useByte'
import { useTerminalFocus } from '../../hooks/useTerminalFocus'
import { useWorkspaceState } from '../../state/useWorkspaceState'
import { Icon } from '../ui/Icon'

export type SidePanel = 'explorer' | 'profile'

interface Props {
  panel: SidePanel
  onPanel: (panel: SidePanel) => void
}

export function ActivityBar({ panel, onPanel }: Props) {
  const { terminalOpen, setTerminalOpen, focusTerminal } = useTerminalFocus()
  const { byteOpen } = useWorkspaceState()
  const byte = useByte()
  return (
    <nav className="activity-bar" aria-label="Side panels">
      <button
        type="button"
        aria-label="Explorer"
        title="Explorer"
        aria-pressed={panel === 'explorer'}
        onClick={() => onPanel('explorer')}
      >
        <Icon name="file" size={20} />
      </button>
      <button
        type="button"
        aria-label="Profile"
        title="Profile"
        aria-pressed={panel === 'profile'}
        onClick={() => onPanel('profile')}
      >
        <Icon name="user" size={20} />
      </button>
      <button
        type="button"
        aria-label="Terminal"
        title={terminalOpen ? 'Hide terminal' : 'Show terminal'}
        aria-pressed={terminalOpen}
        onClick={() =>
          terminalOpen ? setTerminalOpen(false) : focusTerminal()
        }
      >
        <Icon name="prompt" size={20} />
      </button>
      <button
        type="button"
        aria-label="Byte"
        title={byteOpen ? 'Close Byte' : 'Ask Byte'}
        aria-pressed={byteOpen}
        aria-controls="byte-panel"
        onClick={(event) =>
          byteOpen ? byte.close() : byte.open(event.currentTarget)
        }
      >
        <Icon name="chat" size={20} />
      </button>
    </nav>
  )
}
