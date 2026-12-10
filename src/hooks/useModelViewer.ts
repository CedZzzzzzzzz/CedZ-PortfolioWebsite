import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ModelMesh, RenderMode, Vec3 } from '../types/model'
import {
  partCenter,
  partTransform,
  transformPoint,
} from '../lib/three-d/explode'
import { ModelRenderer, type Frame } from '../lib/three-d/gl/renderer'
import { createMaterials } from '../lib/three-d/materials'
import { modelBuilders } from '../lib/three-d/models'
import { drawPartLabel } from '../lib/three-d/partLabel'
import {
  createMotion,
  focusOn,
  orbitOf,
  resetFocus,
  rotateBy,
  stepMotion,
  zoomBy,
  type ViewerMotion,
} from '../lib/three-d/viewerMotion'
import { useDocumentVisible } from './useDocumentVisible'
import { useReducedMotion } from './useReducedMotion'
import { useSceneTokens } from './useSceneTokens'

export interface ModelViewerOptions {
  projectId: string
  view: { yaw: number; pitch: number }
  mode: RenderMode
  /** 0 = assembled, 1 = fully exploded. */
  explode: number
  selected: string | null
  spin: boolean
  partName(id: string): string | undefined
}

export type ViewerStatus = 'loading' | 'ready' | 'unsupported'

export interface ModelViewer {
  status: ViewerStatus
  triangles: number
  canvasRef(canvas: HTMLCanvasElement | null): void
  overlayRef(canvas: HTMLCanvasElement | null): void
  rotate(dx: number, dy: number): void
  zoom(factor: number): void
  pick(x: number, y: number): string | null
  hover(id: string | null): void
  focus(id: string): void
  unfocus(): void
  reset(): void
}

/** Pixels of drag per radian of orbit. */
const DRAG_RADIANS = 0.008

/** Owns the WebGL renderer, the animation loop and camera motion for one model. */
export function useModelViewer(options: ModelViewerOptions): ModelViewer {
  const tokens = useSceneTokens()
  const reduced = useReducedMotion()
  const visible = useDocumentVisible()
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null)
  const [overlay, setOverlay] = useState<HTMLCanvasElement | null>(null)
  const [renderer, setRenderer] = useState<ModelRenderer | null>(null)
  const [unsupported, setUnsupported] = useState(false)
  const [triangles, setTriangles] = useState(0)

  const mesh = useRef<ModelMesh | null>(null)
  const motion = useRef<ViewerMotion | null>(null)
  const lastProject = useRef<string | null>(null)
  const hovered = useRef<string | null>(null)
  const dirty = useRef(true)
  const size = useRef({ width: 0, height: 0, pixelRatio: 1 })
  /** Latest props for the animation loop, which must not restart on every render. */
  const latest = useRef({ options, tokens, reduced })
  latest.current = { options, tokens, reduced }

  const { projectId, view, explode, mode, selected } = options

  useEffect(() => {
    if (!canvas) return
    let created: ModelRenderer
    try {
      created = new ModelRenderer(canvas)
    } catch {
      setUnsupported(true)
      return
    }
    const resize = () => {
      const pixelRatio = Math.min(2, window.devicePixelRatio || 1)
      size.current = {
        width: canvas.clientWidth,
        height: canvas.clientHeight,
        pixelRatio,
      }
      created.resize(size.current)
      if (overlay) {
        overlay.width = canvas.width
        overlay.height = canvas.height
      }
      dirty.current = true
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    setRenderer(created)
    return () => {
      observer.disconnect()
      created.dispose()
      setRenderer(null)
      mesh.current = null
      lastProject.current = null
    }
  }, [canvas, overlay])

  // Rebuild geometry for a new model or theme; only a new model resets the camera.
  useEffect(() => {
    if (!renderer) return
    const built = modelBuilders[projectId](createMaterials(tokens))
    const keepCamera =
      lastProject.current === projectId && motion.current !== null
    mesh.current = built
    renderer.setMesh(built)
    if (!keepCamera) {
      // A new model opens fully exploded and assembles itself.
      motion.current = createMotion(view, built.center, 1)
      motion.current.explodeGoal = latest.current.options.explode
    }
    lastProject.current = projectId
    setTriangles(renderer.triangleCount)
    dirty.current = true
  }, [renderer, projectId, tokens, view])

  useEffect(() => {
    if (motion.current) motion.current.explodeGoal = explode
  }, [explode])

  useEffect(() => {
    dirty.current = true
  }, [mode, selected, tokens])

  useEffect(() => {
    if (!renderer || !visible) return
    let frameId = 0
    let last = performance.now()
    const tick = (now: number) => {
      frameId = requestAnimationFrame(tick)
      const r = renderer
      const m = motion.current
      if (!m || !size.current.width) return
      const dt = Math.min(64, now - last)
      last = now
      const { options: o, tokens: t, reduced: rm } = latest.current
      const moved = stepMotion(m, dt, { spin: o.spin, reduced: rm })
      if (!moved && !dirty.current) return
      dirty.current = false
      const frame: Frame = {
        orbit: orbitOf(m),
        explode: m.explode,
        mode: o.mode,
        selected: o.selected,
        hovered: hovered.current,
        tokens: t,
      }
      r.render(frame)
      const ctx = overlay?.getContext('2d')
      if (!ctx) return
      const labelId = hovered.current ?? o.selected
      const position = labelId ? r.partScreenPosition(labelId, m.explode) : null
      const text = labelId ? o.partName(labelId) : undefined
      drawPartLabel(
        ctx,
        size.current,
        position && text ? { text, x: position[0], y: position[1] } : null,
        t,
      )
    }
    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [renderer, visible, overlay])

  const worldCenter = useCallback(
    (id: string): { point: Vec3; kit: boolean } | null => {
      const part = mesh.current?.parts.find((p) => p.id === id)
      const m = motion.current
      if (!part || !m || !mesh.current) return null
      const t = partTransform(part, mesh.current.axis, m.explodeGoal)
      return {
        point: transformPoint(partCenter(part), t),
        kit: part.kit !== undefined,
      }
    },
    [],
  )

  return useMemo<ModelViewer>(
    () => ({
      status: unsupported ? 'unsupported' : renderer ? 'ready' : 'loading',
      triangles,
      canvasRef: setCanvas,
      overlayRef: setOverlay,
      rotate(dx, dy) {
        if (!motion.current) return
        rotateBy(motion.current, -dx * DRAG_RADIANS, dy * DRAG_RADIANS)
        dirty.current = true
      },
      zoom(factor) {
        if (motion.current) zoomBy(motion.current, factor)
      },
      pick(x, y) {
        const r = renderer
        const m = motion.current
        if (!r || !m) return null
        const { options: o, tokens: t } = latest.current
        const id = r.pick(x, y, {
          orbit: orbitOf(m),
          explode: m.explode,
          mode: o.mode,
          selected: o.selected,
          hovered: hovered.current,
          tokens: t,
        })
        dirty.current = true
        return id
      },
      hover(id) {
        if (hovered.current === id) return
        hovered.current = id
        dirty.current = true
      },
      focus(id) {
        const target = worldCenter(id)
        if (target && motion.current)
          focusOn(motion.current, target.point, target.kit)
      },
      unfocus() {
        if (motion.current && mesh.current)
          resetFocus(motion.current, mesh.current.center)
      },
      reset() {
        const m = motion.current
        if (!m || !mesh.current) return
        m.yaw = view.yaw
        m.pitch = view.pitch
        resetFocus(m, mesh.current.center)
        dirty.current = true
      },
    }),
    [unsupported, renderer, triangles, view, worldCenter],
  )
}
