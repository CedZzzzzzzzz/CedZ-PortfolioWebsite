import type { PartInfo } from '../../types/model'

interface PartDetailProps {
  part: PartInfo
  onBack(): void
  onFocus(): void
}

/** What one part is and its specs. */
export function PartDetail({ part, onBack, onFocus }: PartDetailProps) {
  return (
    <>
      <div className="model-detail-actions">
        <button type="button" className="model-back" onClick={onBack}>
          ← all parts
        </button>
        <button type="button" className="model-button" onClick={onFocus}>
          focus
        </button>
      </div>
      <p className="model-detail-kind">{part.kind}</p>
      <h4 className="model-detail-name">{part.name}</h4>
      <p className="model-hint">{part.description}</p>
      {part.specs.length > 0 && (
        <dl className="model-specs">
          {part.specs.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
  )
}
