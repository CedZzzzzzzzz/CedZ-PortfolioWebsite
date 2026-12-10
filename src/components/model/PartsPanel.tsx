import type { PartInfo, ProjectModel } from '../../types/model'

interface PartsPanelProps {
  model: ProjectModel
  query: string
  onQuery(query: string): void
  onSelect(id: string): void
  onHover(id: string | null): void
}

/** Above this many parts the panel gets a filter box. */
const FILTER_FROM = 10

interface Group {
  title: string | null
  rows: { part: PartInfo; index: number }[]
}

function groupParts(model: ProjectModel, query: string): Group[] {
  const q = query.trim().toLowerCase()
  const rows = model.parts
    .map((part, index) => ({ part, index }))
    .filter(
      ({ part }) =>
        !q ||
        part.name.toLowerCase().includes(q) ||
        part.kind.toLowerCase().includes(q),
    )
  if (!model.kit) return rows.length ? [{ title: null, rows }] : []
  const kitIds = new Set(model.kit.partIds)
  const groups: Group[] = [
    {
      title: 'the model',
      rows: rows.filter(({ part }) => !kitIds.has(part.id)),
    },
    {
      title: model.kit.title,
      rows: rows.filter(({ part }) => kitIds.has(part.id)),
    },
  ]
  return groups.filter((group) => group.rows.length)
}

/** Every part of the model, grouped, filterable, numbered. */
export function PartsPanel({
  model,
  query,
  onQuery,
  onSelect,
  onHover,
}: PartsPanelProps) {
  const groups = groupParts(model, query)
  const many = model.parts.length > FILTER_FROM
  return (
    <>
      <div className="model-panel-head">
        <div className="model-panel-title">
          <span>parts</span>
          <span className="model-count">{model.parts.length}</span>
        </div>
        {many ? (
          <>
            <label className="visually-hidden" htmlFor="model-part-filter">
              Filter parts
            </label>
            <input
              id="model-part-filter"
              className="model-filter"
              type="search"
              placeholder="filter parts"
              autoComplete="off"
              value={query}
              onChange={(event) => onQuery(event.target.value)}
            />
          </>
        ) : (
          <p className="model-hint">hover the model or pick a part</p>
        )}
      </div>
      {groups.map((group) => (
        <section key={group.title ?? 'all'} aria-label={group.title ?? 'parts'}>
          {group.title && (
            <h4 className="model-group">
              <span>{group.title}</span>
              <span>{group.rows.length}</span>
            </h4>
          )}
          <ul className="model-parts">
            {group.rows.map(({ part, index }) => (
              <li key={part.id}>
                <button
                  type="button"
                  className="model-part"
                  title={part.kind}
                  onClick={() => onSelect(part.id)}
                  onPointerEnter={() => onHover(part.id)}
                  onPointerLeave={() => onHover(null)}
                  onFocus={() => onHover(part.id)}
                  onBlur={() => onHover(null)}
                >
                  <span className="model-part-index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="model-part-name">{part.name}</span>
                  <span className="model-part-kind">{part.kind}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!groups.length && (
        <p className="model-hint">no part matches "{query}"</p>
      )}
    </>
  )
}
