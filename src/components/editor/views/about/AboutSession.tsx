import type {
  AboutOutput,
  SessionFrame,
} from '../../../../lib/about/aboutSession'

const pages = ['projects', 'experience', 'skills', 'resume', 'contact']

function Output({ output }: { output: AboutOutput }) {
  switch (output.kind) {
    case 'heading':
      return <p className="about-session-heading">{output.text}</p>
    case 'text':
      return (
        <p className={`about-session-text is-${output.tone}`}>{output.text}</p>
      )
    case 'pair':
      return (
        <p className="about-session-pair">
          <span>{output.key}</span>
          <span>{output.text}</span>
        </p>
      )
    case 'link':
      return (
        <p className="about-session-link">
          <a href={output.href} target="_blank" rel="noopener noreferrer">
            {output.text} ↗
          </a>
        </p>
      )
  }
}

interface AboutSessionProps {
  frame: SessionFrame
  onOpen: (page: string) => void
}

export function AboutSession({ frame, onOpen }: AboutSessionProps) {
  return (
    <div className="about-session">
      {frame.lines.map((line) =>
        line.command ? (
          <p className="about-session-command" key={line.key}>
            <span className="about-session-prompt" aria-hidden="true">
              ❯
            </span>{' '}
            {line.command.text}
            {line.command.typing && (
              <span className="about-session-caret" aria-hidden="true" />
            )}
          </p>
        ) : (
          line.output && <Output key={line.key} output={line.output} />
        ),
      )}
      {frame.done && (
        <nav className="about-session-open" aria-label="Explore portfolio">
          <span className="about-session-prompt" aria-hidden="true">
            ❯
          </span>
          <span>open</span>
          {pages.map((page) => (
            <button key={page} type="button" onClick={() => onOpen(page)}>
              {page}
            </button>
          ))}
          <span
            className="about-session-caret is-blinking"
            aria-hidden="true"
          />
        </nav>
      )}
    </div>
  )
}
