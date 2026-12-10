import { useEffect, useRef, useState, type PointerEvent } from 'react'

export interface LogoPose {
  yaw: number
  pitch: number
}

/** 'idle' sways on its own; 'held' follows the pointer; 'settling' eases home before idling again. */
export type LogoMode = 'idle' | 'held' | 'settling'

const settleMs = 620
const hoverYaw = 50
const hoverPitch = 30
const dragDegreesPerPx = 0.7

interface Drag {
  startX: number
  fromYaw: number
  moved: number
}

/** Hover tilts the logo toward the pointer; dragging spins it round; leaving settles it facing front. */
export function useLogoTilt(enabled: boolean) {
  const [pose, setPose] = useState<LogoPose | null>(null)
  const [mode, setMode] = useState<LogoMode>('idle')
  const [dragging, setDragging] = useState(false)
  const drag = useRef<Drag | null>(null)
  const dragged = useRef(false)
  const settle = useRef<number>(undefined)

  useEffect(() => () => window.clearTimeout(settle.current), [])

  function relative(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    return {
      x: (event.clientX - box.left) / box.width - 0.5,
      y: (event.clientY - box.top) / box.height - 0.5,
    }
  }

  function hold(next: LogoPose) {
    window.clearTimeout(settle.current)
    setMode('held')
    setPose(next)
  }

  const handlers = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (!enabled) return
      event.currentTarget.setPointerCapture(event.pointerId)
      const { x, y } = relative(event)
      const fromYaw = pose?.yaw ?? x * hoverYaw
      drag.current = { startX: event.clientX, fromYaw, moved: 0 }
      setDragging(true)
      hold({ yaw: fromYaw, pitch: -y * hoverPitch })
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (!enabled) return
      const { x, y } = relative(event)
      const current = drag.current
      if (current) {
        const dx = event.clientX - current.startX
        current.moved = Math.max(current.moved, Math.abs(dx))
        hold({
          yaw: current.fromYaw + dx * dragDegreesPerPx,
          pitch: -y * hoverPitch,
        })
        return
      }
      hold({ yaw: x * hoverYaw, pitch: -y * hoverPitch })
    },
    onPointerUp() {
      dragged.current = (drag.current?.moved ?? 0) > 4
      drag.current = null
      setDragging(false)
    },
    onPointerLeave() {
      if (!enabled || !pose) return
      drag.current = null
      setDragging(false)
      setMode('settling')
      // The nearest full turn, so the logo never spins the long way home.
      setPose({ yaw: Math.round(pose.yaw / 360) * 360, pitch: 6 })
      settle.current = window.setTimeout(() => {
        setMode('idle')
        setPose(null)
      }, settleMs)
    },
  }

  /** True once after a drag, so the click that ends it does not count. */
  function consumeDrag() {
    const was = dragged.current
    dragged.current = false
    return was
  }

  return {
    pose,
    mode,
    dragging,
    handlers,
    consumeDrag,
  }
}
