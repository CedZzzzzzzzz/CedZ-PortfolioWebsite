import { useState } from 'react'
import { useLogoTilt } from './useLogoTilt'

const depthPx = 22
const slices = 22

/** Back face, edge slices darkest in the middle, then the front face. */
const layers = Array.from({ length: slices + 1 }, (_, i) => {
  const z = -depthPx / 2 + (i * depthPx) / slices
  const tone = i === slices ? 'face' : i === 0 ? 'back' : 'edge'
  return { z, tone }
})

/** The CedZ mark in CSS 3D: sways on its own, follows the pointer, pops when clicked. */
export function LogoModel({ animate }: { animate: boolean }) {
  const tilt = useLogoTilt(animate)
  const [pops, setPops] = useState(0)
  const transform = tilt.pose
    ? `rotateY(${tilt.pose.yaw}deg) rotateX(${tilt.pose.pitch}deg)`
    : undefined

  return (
    <div
      className={`logo-scene${tilt.dragging ? ' is-dragging' : ''}`}
      aria-hidden="true"
      {...tilt.handlers}
      onClick={() => {
        if (!animate || tilt.consumeDrag()) return
        setPops((count) => count + 1)
      }}
    >
      <div className="logo-shadow" />
      <div
        className={`logo-pop${pops ? ` is-pop-${pops % 2 ? 'a' : 'b'}` : ''}`}
      >
        <div className={`logo-spin is-${tilt.mode}`} style={{ transform }}>
          {layers.map(({ z, tone }) => (
            <div
              key={z}
              className={`logo-layer is-${tone}`}
              style={{ transform: `translateZ(${z}px)` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
