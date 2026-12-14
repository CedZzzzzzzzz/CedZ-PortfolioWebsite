import type { SceneTokens } from './materials'

export interface PartLabel {
  text: string
  /** Part centre on screen, CSS pixels. */
  x: number
  y: number
}

/** Clears the overlay and draws a leader line plus name tag for one part. */
export function drawPartLabel(
  ctx: CanvasRenderingContext2D,
  size: { width: number; height: number; pixelRatio: number },
  label: PartLabel | null,
  tokens: SceneTokens,
): void {
  ctx.setTransform(size.pixelRatio, 0, 0, size.pixelRatio, 0, 0)
  ctx.clearRect(0, 0, size.width, size.height)
  if (!label) return
  const { x, y, text } = label
  ctx.font = '700 12px "JetBrains Mono", ui-monospace, monospace'
  const textWidth = ctx.measureText(text).width
  // Flip to the left near the parts panel on the right.
  const left = x > size.width - 360
  const ex = left ? x - 56 : x + 56
  const ey = Math.max(70, y - 56)
  // Keep the tag on the canvas on narrow (phone) viewports.
  const bx = Math.max(8, left ? ex - textWidth - 22 : ex)
  ctx.strokeStyle = tokens.ac
  ctx.lineWidth = 1
  ctx.globalAlpha = 0.9
  ctx.beginPath()
  ctx.arc(x, y, 5, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x + (left ? -4 : 4), y - 4)
  ctx.lineTo(ex, ey)
  ctx.stroke()
  ctx.globalAlpha = 0.92
  ctx.fillStyle = tokens.card
  ctx.beginPath()
  ctx.roundRect(bx, ey - 14, textWidth + 22, 28, 8)
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.stroke()
  ctx.fillStyle = tokens.fg
  ctx.textBaseline = 'middle'
  ctx.fillText(text, bx + 11, ey + 1)
}
