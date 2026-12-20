// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { WorkspaceProvider } from '../../../state/WorkspaceProvider'
import { ThemeMenu } from './ThemeMenu'

let container: HTMLDivElement
let root: Root
let systemLight = false
let systemChange: (() => void) | null = null

function radio(name: string) {
  return [
    ...container.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
  ].find(
    (button) =>
      button.getAttribute('aria-label') === name || button.textContent === name,
  )!
}

const root_ = () => document.documentElement
const switchButton = () =>
  container.querySelector<HTMLButtonElement>('[role="switch"]')!

async function click(element: HTMLElement) {
  await act(async () => element.click())
}

beforeEach(async () => {
  localStorage.clear()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  systemLight = false
  systemChange = null
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return query.includes('light') ? systemLight : false
    },
    addEventListener: (_: string, listener: () => void) => {
      if (query.includes('light')) systemChange = listener
    },
    removeEventListener: () => {},
  }))
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  await act(async () =>
    root.render(
      <WorkspaceProvider>
        <ThemeMenu />
      </WorkspaceProvider>,
    ),
  )
  await click(container.querySelector<HTMLButtonElement>('.dp-theme-btn')!)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
})

it('picks Light or Dark and keeps the accent', async () => {
  await click(radio('Scar'))
  expect(root_().dataset).toMatchObject({ theme: 'scar', accent: 'scar' })
  await click(radio('Light'))
  expect(root_().dataset).toMatchObject({ theme: 'light', accent: 'scar' })
  expect(radio('Light').getAttribute('aria-checked')).toBe('true')
  await click(radio('Dark'))
  expect(root_().dataset.theme).toBe('scar')
})

it('names the hovered accent to the right of the dots', async () => {
  const name = () => container.querySelector('.dp-theme-accent-name')!
  expect(name().textContent).toBe('Graphite')
  await act(async () => {
    radio('Fire').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
  })
  expect(name().textContent).toBe('Fire')
})

it('matches the system scheme until Light or Dark is picked', async () => {
  systemLight = true
  await click(switchButton())
  expect(switchButton().getAttribute('aria-checked')).toBe('true')
  expect(root_().dataset.theme).toBe('light')

  systemLight = false
  await act(async () => systemChange?.())
  expect(root_().dataset.theme).toBe('dark')

  await click(radio('Light'))
  expect(switchButton().getAttribute('aria-checked')).toBe('false')
  expect(root_().dataset.theme).toBe('light')
})

it('moves between accents with arrow keys', async () => {
  const graphite = radio('Graphite')
  await act(async () => {
    graphite.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    )
  })
  expect(root_().dataset.theme).toBe('blue')
  expect(document.activeElement).toBe(radio('Night Blue'))
})
