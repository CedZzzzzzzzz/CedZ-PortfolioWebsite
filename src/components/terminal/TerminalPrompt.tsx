import { useState } from 'react'
import { useTerminalFocus } from '../../hooks/useTerminalFocus'
import type { CommandSummary } from '../../types/command'

interface Props {
  input: string
  setInput: (value: string) => void
  run: (value: string) => void
  navigateHistory: (direction: -1 | 1) => void
  complete: () => void
  completion: string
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
  completion,
  playAction,
  playKey,
  commands,
}: Props) {
  const { inputRef } = useTerminalFocus()
  const [focused, setFocused] = useState(false)
  const [dismissed, setDismissed] = useState<string | null>(null)
  // -1: nothing picked yet, so Enter runs what was typed.
  const [highlight, setHighlight] = useState({ input, index: -1 })
  const query = input.toLowerCase()
  const suggestions =
    focused && query && !/\s/.test(query) && dismissed !== input
      ? commands
          .filter(({ name }) => name.startsWith(query) && name !== query)
          .slice(0, 5)
      : []
  const active =
    highlight.input === input ? suggestions[highlight.index] : undefined
  const ghost = active
    ? active.name.slice(input.length)
    : focused && completion.toLowerCase().startsWith(query)
      ? completion.slice(input.length).trimEnd()
      : ''
  function move(direction: -1 | 1) {
    const count = suggestions.length
    const from = active ? highlight.index : direction === 1 ? -1 : count
    setHighlight({ input, index: (from + direction + count) % count })
  }
  return (
    <form
      className="terminal-prompt"
      onSubmit={(event) => {
        event.preventDefault()
        run(active ? active.name : input)
      }}
    >
      {suggestions.length > 0 && (
        <ul
          id="terminal-suggest"
          className="terminal-suggest"
          role="listbox"
          aria-label="Suggested commands"
        >
          {suggestions.map(({ name, description }) => (
            <li key={name} role="presentation">
              <button
                type="button"
                id={`suggest-${name}`}
                role="option"
                aria-selected={active?.name === name}
                className={active?.name === name ? 'is-active' : undefined}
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
        <span className="prompt-field">
          <span className="prompt-ghost" aria-hidden="true">
            <span>{input}</span>
            {ghost}
          </span>
          <input
            id="terminal-input"
            aria-label="Terminal command"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={suggestions.length > 0}
            aria-controls="terminal-suggest"
            aria-activedescendant={
              active ? `suggest-${active.name}` : undefined
            }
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
                const direction = event.key === 'ArrowUp' ? -1 : 1
                if (suggestions.length) move(direction)
                else navigateHistory(direction)
              }
              if (
                event.key === 'Tab' &&
                !event.shiftKey &&
                input &&
                !/\s/.test(input)
              ) {
                event.preventDefault()
                if (active) setInput(active.name + ' ')
                else complete()
              }
            }}
          />
        </span>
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
            <kbd>↑↓</kbd> {suggestions.length ? 'pick' : 'history'}
          </span>
          <span>
            <kbd>Esc</kbd> close
          </span>
        </p>
      </div>
    </form>
  )
}
