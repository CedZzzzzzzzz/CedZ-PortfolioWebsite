import { projectModels } from '../../../content/models'
import { projects } from '../../../content/projects'
import { useNavigation } from '../../../hooks/useNavigation'

/** Index of the `models/` folder: one 3D model per project. */
export function ModelsView() {
  const { openFile } = useNavigation()

  return (
    <article className="content-view certification-index">
      <p className="view-muted">~/cedz-portfolio/models/</p>
      <h3>models/</h3>
      <p>
        Every project as a 3D model. Drag to orbit, explode it, click a part.
      </p>
      <ul className="certification-list">
        {projectModels.map((model) => (
          <li key={model.projectId}>
            <button
              className="certification-file"
              type="button"
              onClick={() => openFile(`model-${model.projectId}`)}
            >
              <span className="certification-file-name">
                {model.projectId}.3d
              </span>
              <span className="certification-file-description">
                {projects.find((p) => p.id === model.projectId)?.n}:{' '}
                {model.subtitle}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </article>
  )
}
