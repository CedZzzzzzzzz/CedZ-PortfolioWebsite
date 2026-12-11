import { useState, type CSSProperties } from 'react'
import { useResizablePanes } from '../../hooks/useResizablePanes'
import type { ResizeAxis } from '../../lib/layout'
import { Pane } from './Pane'
import { ResizeGutter } from './ResizeGutter'
import { TopBar } from './TopBar'
import { ActivityBar, type SidePanel } from './ActivityBar'
import { StatusBar } from './StatusBar'
import { Explorer } from '../explorer/Explorer'
import { Editor } from '../editor/Editor'
import { Terminal } from '../terminal/Terminal'
import { Profile } from '../profile/Profile'
import { useTerminalSounds } from '../terminal/useTerminalSounds'
import { SkipLink } from '../ui/SkipLink'
import { useTerminalFocus } from '../../hooks/useTerminalFocus'
import './layout.css'

export function WorkspaceLayout() {
  const [activePane, setActivePane] = useState<string | null>(null)
  const [sidePanel, setSidePanel] = useState<SidePanel>('explorer')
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
    '--lw': `${sizes.left}px`,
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
          <ActivityBar panel={sidePanel} onPanel={setSidePanel} />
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
                  : (id === 'explorer' || id === 'profile') && id !== sidePanel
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
          {((terminalOpen ? ['left', 'right'] : ['left']) as ResizeAxis[]).map(
            (axis) => (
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
            ),
          )}
        </div>
      </main>
      <StatusBar />
    </div>
  )
}
