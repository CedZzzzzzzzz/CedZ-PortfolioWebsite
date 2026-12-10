import { useState } from 'react'
import type { Project } from '../../../types/content'
import type { ProjectModel, RenderMode } from '../../../types/model'
import { useModelViewer } from '../../../hooks/useModelViewer'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { ModelToolbar } from '../../model/ModelToolbar'
import { ModelViewport } from '../../model/ModelViewport'
import { PartDetail } from '../../model/PartDetail'
import { PartsPanel } from '../../model/PartsPanel'
import '../../model/model.css'

interface ModelViewProps {
  project: Project
  model: ProjectModel
}

/** A project's 3D model in an editor tab: viewport, parts panel and toolbar. */
export default function ModelView({ project, model }: ModelViewProps) {
  const reduced = useReducedMotion()
  const [mode, setMode] = useState<RenderMode>('studio')
  const [explode, setExplode] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [spin, setSpin] = useState(true)
  const [dragging, setDragging] = useState(false)
  const [query, setQuery] = useState('')
  const part = model.parts.find((p) => p.id === selected) ?? null

  const viewer = useModelViewer({
    projectId: model.projectId,
    view: model.view,
    mode,
    explode: explode / 100,
    selected,
    spin: spin && !dragging,
    partName: (id) => model.parts.find((p) => p.id === id)?.name,
  })

  const clearSelection = () => {
    viewer.unfocus()
    setSelected(null)
  }

  return (
    <div className="model-view">
      <div className="model-stage">
        <ModelViewport
          viewer={viewer}
          label={`3D model of ${project.n}${part ? `, ${part.name} selected` : ''}. Drag or use the arrow keys to orbit.`}
          selected={selected}
          onSelect={(id) => (id ? setSelected(id) : clearSelection())}
          onDraggingChange={setDragging}
        />
      </div>
      <header className="model-title">
        <p className="view-muted">
          projects / {project.id} / <span>{project.id}.3d</span>
        </p>
        <h3>{project.n}</h3>
        <p className="view-muted">{model.subtitle}</p>
      </header>
      <aside className="model-panel" aria-label="Model parts">
        {part ? (
          <PartDetail
            part={part}
            onBack={clearSelection}
            onFocus={() => viewer.focus(part.id)}
          />
        ) : (
          <PartsPanel
            model={model}
            query={query}
            onQuery={setQuery}
            onSelect={setSelected}
            onHover={viewer.hover}
          />
        )}
      </aside>
      <ModelToolbar
        mode={mode}
        onMode={setMode}
        explode={explode}
        onExplode={setExplode}
        spin={spin}
        canSpin={!reduced}
        onSpin={setSpin}
        onZoom={viewer.zoom}
        onReset={() => {
          viewer.reset()
          setExplode(0)
          setSelected(null)
        }}
      />
      <p className="model-stats" aria-hidden="true">
        <span>{viewer.triangles.toLocaleString()} tris</span>
        <span>drag to orbit</span>
        <span>scroll to zoom</span>
        <span>double-click to focus</span>
      </p>
    </div>
  )
}
