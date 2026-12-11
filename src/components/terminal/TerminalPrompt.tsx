import { useState } from 'react'
import { useTerminalFocus } from '../../hooks/useTerminalFocus'
import type { CommandSummary } from '../../types/command'

interface Props {
  input: string
  setInput: (value: string) => void
  run: (value: string) => void
  navigateHistory: (direction: -1 | 1) => void
  complete: () => void
  playAction: () => void
  playKey: () => void
  commands: readonly CommandSummary[]
}
export function TerminalPrompt({
  input,
  setInput,
  run,
  navigateHistory,
  complete,
  playAction,
  playKey,
  commands,
}: Props) {
  const { inputRef } = useTerminalFocus()
  const [focused, setFocused] = useState(false)
  const [dismissed, setDismissed] = useState<string | null>(null)
  const query = input.toLowerCase()
  const suggestions =
    focused && query && !/\s/.test(query) && dismissed !== input
      ? commands
          .filter(({ name }) => name.startsWith(query) && name !== query)
          .slice(0, 5)
      : []
  return (
    <form
      className="terminal-prompt"
      onSubmit={(event) => {
        event.preventDefault()
        run(input)
      }}
    >
      {suggestions.length > 0 && (
        <ul className="terminal-suggest" aria-label="Suggested commands">
          {suggestions.map(({ name, description }) => (
            <li key={name}>
              <button
                type="button"
                // Keep focus in the input so the menu does not close before the click lands.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  playAction()
                  run(name)
                }}
              >
                <span className="suggest-name">
                  <mark>{name.slice(0, query.length)}</mark>
                  {name.slice(query.length)}
                </span>
                <span className="suggest-desc">{description}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="prompt-line">
        <label htmlFor="terminal-input" className="prompt-ps">
          <span className="prompt-user">guest@cedz</span>{' '}
          <span className="prompt-dir">~</span>{' '}
          <span className="prompt-arrow">❯</span>
        </label>
        <input
          id="terminal-input"
          aria-label="Terminal command"
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === 'Enter') playAction()
            if (event.key === 'Escape') setDismissed(input)
            if (
              !event.repeat &&
              (event.key.length === 1 ||
                event.key === 'Backspace' ||
                event.key === 'Delete')
            ) {
              playKey()
            }
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
              event.preventDefault()
              navigateHistory(event.key === 'ArrowUp' ? -1 : 1)
            }
            if (
              event.key === 'Tab' &&
              !event.shiftKey &&
              input &&
              !/\s/.test(input)
            ) {
              event.preventDefault()
              complete()
            }
          }}
        />
        <button type="submit" className="prompt-run">
          <span aria-hidden="true">↵ </span>run
        </button>
      </div>
      <div className="prompt-foot">
        <div className="terminal-chips" aria-label="Quick commands">
          {['help', 'ls', 'projects', 'keys'].map((command) => (
            <button key={command} type="button" onClick={() => run(command)}>
              {command}
            </button>
          ))}
        </div>
        <p className="prompt-hints" aria-hidden="true">
          <span>
            <kbd>Tab</kbd> complete
          </span>
          <span>
            <kbd>↑↓</kbd> history
          </span>
          <span>
            <kbd>Esc</kbd> close
          </span>
        </p>
      </div>
    </form>
  )
}
