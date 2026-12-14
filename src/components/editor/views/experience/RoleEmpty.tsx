const graph = String.raw`*
|\
| *
| *
|/
*`

export function RoleEmpty() {
  return (
    <div className="role-empty">
      <pre aria-hidden="true">{graph}</pre>
      <p className="role-empty-title">no commit checked out</p>
      <p className="view-muted">
        click a line in the log to see that role in full.
      </p>
    </div>
  )
}
