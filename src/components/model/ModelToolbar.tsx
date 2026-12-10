import type { RenderMode } from '../../types/model'
import { RenderModeMenu } from './RenderModeMenu'

interface ModelToolbarProps {
  mode: RenderMode
  onMode(mode: RenderMode): void
  /** 0–100. */
  explode: number
  onExplode(value: number): void
  spin: boolean
  /** False with reduced motion: the spin toggle is then hidden. */
  canSpin: boolean
  onSpin(spin: boolean): void
  onZoom(factor: number): void
  onReset(): void
}

/** Render mode, explode slider, spin, zoom and reset. */
export function ModelToolbar(props: ModelToolbarProps) {
  return (
    <div className="model-toolbar" role="toolbar" aria-label="Model controls">
      <RenderModeMenu mode={props.mode} onChange={props.onMode} />
      <span className="model-divider" aria-hidden="true" />
      <label className="model-explode">
        explode
        <input
          type="range"
          min={0}
          max={100}
          value={props.explode}
          onChange={(event) => props.onExplode(Number(event.target.value))}
        />
      </label>
      <span className="model-divider" aria-hidden="true" />
      {props.canSpin && (
        <button
          type="button"
          className="model-button"
          aria-pressed={props.spin}
          onClick={() => props.onSpin(!props.spin)}
        >
          spin
        </button>
      )}
      <button
        type="button"
        className="model-button"
        aria-label="Zoom out"
        onClick={() => props.onZoom(0.8)}
      >
        −
      </button>
      <button
        type="button"
        className="model-button"
        aria-label="Zoom in"
        onClick={() => props.onZoom(1.25)}
      >
        +
      </button>
      <button type="button" className="model-button" onClick={props.onReset}>
        reset
      </button>
    </div>
  )
}
