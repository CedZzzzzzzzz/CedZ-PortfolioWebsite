import { useState, type CSSProperties } from 'react'
import { useResizablePanes } from '../../hooks/useResizablePanes'
import type { ResizeAxis } from '../../lib/layout'
import { Pane } from './Pane'
import { ResizeGutter } from './ResizeGutter'
import { TopBar } from './TopBar'
import { ActivityBar } from './ActivityBar'
import { isSidePanel, type SidePanel } from '../../lib/sidePanel'
import { StatusBar } from './StatusBar'
import { Explorer } from '../explorer/Explorer'
import { Editor } from '../editor/Editor'
import { Terminal } from '../terminal/Terminal'
import { Profile } from '../profile/Profile'
import { useTerminalSounds } from '../terminal/useTerminalSounds'
import { SkipLink } from '../ui/SkipLink'
import { useTerminalFocus } from '../../hooks/useTerminalFocus'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useStoredState } from '../../hooks/useStoredState'
import './layout.css'

export function WorkspaceLayout() {
  const [activePane, setActivePane] = useState<string | null>(null)
  const [sidePanel, setSidePanel] = useStoredState<SidePanel>(
    'cedz-side-panel',
    'explorer',
    isSidePanel,
  )
  // Four columns are cramped here, so the side column waits to be asked for.
  const medium = useMediaQuery('(min-width: 820px) and (max-width: 1099.98px)')
  const [peek, setPeek] = useState(false)
  const sideOpen = !medium || peek
  function choosePanel(panel: SidePanel) {
    if (medium) setPeek(!(sideOpen && panel === sidePanel))
    setSidePanel(panel)
  }
  const { playAction } = useTerminalSounds()
  const { terminalOpen } = useTerminalFocus()
  const {
    sizes,
    gridRef,
    dragging,
    resize,
    startResize,
    moveResize,
    endResize,
  } = useResizablePanes()
  const style = {
    '--lw': sideOpen ? `${sizes.left}px` : '0px',
    '--rw': terminalOpen ? `${sizes.right}px` : '0px',
  } as CSSProperties
  return (
    <div
      className="workspace-shell"
      onClickCapture={(event) => {
        if ((event.target as HTMLElement).closest('button, a')) playAction()
      }}
    >
      <SkipLink targetId="editor" />
      <TopBar />
      <main className="workspace-area" aria-label="Portfolio workspace">
        <h1 className="visually-hidden">Marcus Cedric Pedrosa portfolio</h1>
        <div className="workspace-grid" ref={gridRef} style={style}>
          <ActivityBar
            panel={sidePanel}
            sideOpen={sideOpen}
            onPanel={choosePanel}
          />
          {['explorer', 'editor', 'terminal', 'profile'].map((id, index) => (
            <Pane
              key={id}
              id={id}
              title={id}
              active={activePane === id}
              // Explorer and profile share the side column on desktop; mobile shows both.
              hidden={
                id === 'terminal'
                  ? !terminalOpen
                  : (id === 'explorer' || id === 'profile') &&
                    (id !== sidePanel || !sideOpen)
              }
              onActivate={() => setActivePane(id)}
              entranceIndex={index}
            >
              {id === 'explorer' ? (
                <Explorer />
              ) : id === 'editor' ? (
                <Editor />
              ) : id === 'terminal' ? (
                <Terminal />
              ) : (
                <Profile />
              )}
            </Pane>
          ))}
          {(
            [
              ...(sideOpen ? ['left'] : []),
              ...(terminalOpen ? ['right'] : []),
            ] as ResizeAxis[]
          ).map((axis) => (
            <ResizeGutter
              key={axis}
              axis={axis}
              value={sizes[axis]}
              dragging={dragging === axis}
              onResize={(value) => resize(axis, value)}
              onPointerDown={(event) => startResize(axis, event)}
              onPointerMove={moveResize}
              onPointerUp={endResize}
            />
          ))}
        </div>
      </main>
      <StatusBar />
    </div>
  )
}
