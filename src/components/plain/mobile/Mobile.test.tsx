// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { WorkspaceProvider } from '../../../state/WorkspaceProvider'
import { useWorkspaceState } from '../../../state/useWorkspaceState'
import { MobileHero } from './MobileHero'

let container: HTMLDivElement
let root: Root
let observed: IntersectionObserverCallback | null

function ThemeProbe() {
  return <output>{useWorkspaceState().theme}</output>
}

async function mount() {
  await act(async () =>
    root.render(
      <WorkspaceProvider>
        <MobileHero />
        <ThemeProbe />
      </WorkspaceProvider>,
    ),
  )
}

const island = () => container.querySelector<HTMLButtonElement>('.m-island')!
const menu = () => container.querySelector<HTMLElement>('.m-menu')!
const item = (label: string) =>
  [...container.querySelectorAll<HTMLButtonElement>('.m-menu-item')].find(
    (button) => button.querySelector('.m-menu-text')!.textContent === label,
  )!

async function intersect(id: string) {
  const target = document.createElement('section')
  target.id = id
  await act(async () =>
    observed!(
      [
        {
          isIntersecting: true,
          target,
        } as unknown as IntersectionObserverEntry,
      ],
      {} as IntersectionObserver,
    ),
  )
}

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  observed = null
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: IntersectionObserverCallback) {
        observed = callback
      }
      observe() {}
      disconnect() {}
    },
  )
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
})

it('opens the menu from the island, locks the page, and closes on Escape back to the island', async () => {
  await mount()
  expect(island().getAttribute('aria-expanded')).toBe('false')
  expect(menu().classList.contains('open')).toBe(false)

  await act(async () => island().click())
  expect(island().getAttribute('aria-expanded')).toBe('true')
  expect(island().getAttribute('aria-label')).toBe('Close menu')
  expect(menu().classList.contains('open')).toBe(true)
  expect(document.activeElement).toBe(item('Home'))
  expect(document.body.style.overflow).toBe('hidden')

  await act(async () =>
    item('Home').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    ),
  )
  expect(island().getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(island())
  expect(document.body.style.overflow).toBe('')
})

it('cycles the theme from the menu', async () => {
  await mount()
  await act(async () => island().click())
  const before = container.querySelector('output')!.textContent
  await act(async () =>
    container
      .querySelector<HTMLButtonElement>('[aria-label^="Theme "]')!
      .click(),
  )
  expect(container.querySelector('output')!.textContent).not.toBe(before)
})

it('names the section in view on the island and marks it in the menu', async () => {
  await mount()
  expect(island().getAttribute('aria-label')).toBe('Menu, current section Home')

  await intersect('plain-projects')
  expect(island().getAttribute('aria-label')).toBe(
    'Menu, current section Projects',
  )
  expect(item('Projects').getAttribute('aria-current')).toBe('location')
  expect(item('Home').hasAttribute('aria-current')).toBe(false)
})

it('closes on a picked section and holds it until the scroll ends', async () => {
  await mount()
  await act(async () => island().click())
  await act(async () => item('Skills').click())
  expect(island().getAttribute('aria-expanded')).toBe('false')
  expect(island().getAttribute('aria-label')).toBe(
    'Menu, current section Skills',
  )

  await intersect('plain-about')
  expect(item('Skills').getAttribute('aria-current')).toBe('location')

  await act(async () => window.dispatchEvent(new Event('scrollend')))
  expect(item('About').getAttribute('aria-current')).toBe('location')
})
