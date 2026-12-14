import type { GraphPiece } from '../../../../lib/experience/gitLog'

const paths: Record<GraphPiece, string> = {
  mainUp: 'M14 0 V16',
  mainDown: 'M14 16 V32',
  branchUp: 'M34 0 V16',
  branchDown: 'M34 16 V32',
  fork: 'M34 16 C34 26 14 22 14 32',
  join: 'M34 32 C34 22 14 26 14 16',
}

const isMain = (piece: GraphPiece) => piece === 'mainUp' || piece === 'mainDown'

interface GitGraphCellProps {
  pieces: GraphPiece[]
  dot?: { lane: 'main' | 'branch'; merge: boolean; filled: boolean }
}

/** One row of the graph: main in the left lane, the role's branch (colour from --lane) in the right. */
export function GitGraphCell({ pieces, dot }: GitGraphCellProps) {
  const main = pieces.filter(isMain)
  const branch = pieces.filter((piece) => !isMain(piece))
  return (
    <svg
      className="git-graph-cell"
      viewBox="0 0 48 32"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {main.length > 0 && (
        <path
          className="git-graph-main"
          d={main.map((p) => paths[p]).join(' ')}
        />
      )}
      {branch.length > 0 && (
        <path
          className="git-graph-branch"
          d={branch.map((p) => paths[p]).join(' ')}
        />
      )}
      {dot && (
        <circle
          className={`git-graph-dot git-graph-dot-${dot.lane}${dot.filled ? ' is-filled' : ''}`}
          cx={dot.lane === 'main' ? 14 : 34}
          cy="16"
          r={dot.merge ? 6 : 5}
        />
      )}
    </svg>
  )
}
