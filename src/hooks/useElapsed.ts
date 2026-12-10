import { useEffect, useState } from 'react'

const frameMs = 33

/**
 * Milliseconds since mount, updated about 30 times a second until `endMs`,
 * then frozen. Returns Infinity at once when motion is off.
 */
export function useElapsed(endMs: number, animate: boolean): number {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!animate) return
    const begin = performance.now()
    let last = 0
    let frame = requestAnimationFrame(function tick(now) {
      const t = now - begin
      if (t >= endMs) {
        setElapsed(endMs)
        return
      }
      if (now - last >= frameMs) {
        last = now
        setElapsed(t)
      }
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [endMs, animate])

  return animate ? elapsed : Infinity
}
