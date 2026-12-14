import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import type { ModelViewer } from '../../hooks/useModelViewer'

interface ModelViewportProps {
  viewer: ModelViewer
  label: string
  selected: string | null
  onSelect(id: string | null): void
  onDraggingChange(dragging: boolean): void
}

interface Drag {
  x: number
  y: number
  moved: boolean
}

/** Pixels a pointer may wander before a click counts as a drag. */
const CLICK_SLOP = 4
/** Drag pixels one arrow key press stands for. */
const KEY_YAW = 15
const KEY_PITCH = 12.5

/** The WebGL canvas, its label overlay and every pointer, wheel and key control. */
export function ModelViewport({
  viewer,
  label,
  selected,
  onSelect,
  onDraggingChange,
}: ModelViewportProps) {
  const drag = useRef<Drag | null>(null)
  const lastHover = useRef(0)
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null)

  // React's wheel listener is passive, so the page would scroll instead of zooming.
  useEffect(() => {
    if (!canvas) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      viewer.zoom(Math.exp(-event.deltaY * 0.0015))
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [canvas, viewer])

  const local = (event: {
    clientX: number
    clientY: number
    currentTarget: Element
  }) => {
    const rect = event.currentTarget.getBoundingClientRect()
    return [event.clientX - rect.left, event.clientY - rect.top] as const
  }

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY, moved: false }
    onDraggingChange(true)
  }

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const d = drag.current
    if (d) {
      const dx = event.clientX - d.x
      const dy = event.clientY - d.y
      if (Math.abs(dx) + Math.abs(dy) > CLICK_SLOP) d.moved = true
      viewer.rotate(dx, dy)
      d.x = event.clientX
      d.y = event.clientY
      return
    }
    // Picking reads pixels back from the GPU; a few times a second is plenty.
    if (event.timeStamp - lastHover.current < 60) return
    lastHover.current = event.timeStamp
    const [x, y] = local(event)
    const id = viewer.pick(x, y)
    viewer.hover(id)
    event.currentTarget.style.cursor = id ? 'pointer' : ''
  }

  const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    const d = drag.current
    drag.current = null
    onDraggingChange(false)
    if (d && !d.moved && event.type === 'pointerup') {
      const [x, y] = local(event)
      onSelect(viewer.pick(x, y))
    }
  }

  const onDoubleClick = (event: MouseEvent<HTMLCanvasElement>) => {
    const [x, y] = local(event)
    const id = viewer.pick(x, y)
    if (!id) return viewer.unfocus()
    onSelect(id)
    viewer.focus(id)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => viewer.rotate(-KEY_YAW, 0),
      ArrowRight: () => viewer.rotate(KEY_YAW, 0),
      ArrowUp: () => viewer.rotate(0, KEY_PITCH),
      ArrowDown: () => viewer.rotate(0, -KEY_PITCH),
      '+': () => viewer.zoom(1.25),
      '=': () => viewer.zoom(1.25),
      '-': () => viewer.zoom(0.8),
      f: () => selected && viewer.focus(selected),
      Escape: () => {
        viewer.unfocus()
        onSelect(null)
      },
    }
    const action = actions[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  if (viewer.status === 'unsupported') {
    return (
      <p className="model-fallback">
        This browser can't show 3D (WebGL is off). The project page still has
        the photo.
      </p>
    )
  }

  return (
    <>
      <canvas
        ref={(el) => {
          viewer.canvasRef(el)
          setCanvas(el)
        }}
        className="model-canvas"
        tabIndex={0}
        role="img"
        aria-label={label}
        aria-describedby="model-controls-hint"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => drag.current === null && viewer.hover(null)}
        onDoubleClick={onDoubleClick}
        onKeyDown={onKeyDown}
      />
      <canvas
        ref={viewer.overlayRef}
        className="model-overlay"
        aria-hidden="true"
      />
      <p id="model-controls-hint" className="visually-hidden">
        Arrow keys orbit, plus and minus zoom, F focuses the selected part,
        Escape clears it.
      </p>
    </>
  )
}
