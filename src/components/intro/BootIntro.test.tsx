// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useIntro } from '../../hooks/useIntro'
import { introStorageKey } from '../../lib/intro'
import { IntroProvider } from '../../state/IntroProvider'
import { WorkspaceProvider } from '../../state/WorkspaceProvider'
import { BootIntro } from './BootIntro'

let root: Root, container: HTMLDivElement
let reducedMotion = false
const animate = vi.fn(() => ({ cancel: vi.fn() }))

function NavLogo() {
  const { phase, navLogoRef } = useIntro()
  return <img ref={navLogoRef} alt="" data-phase={phase} />
}

async function mount() {
  await act(async () =>
    root.render(
      <WorkspaceProvider>
        <IntroProvider>
          <NavLogo />
          <BootIntro />
        </IntroProvider>
      </WorkspaceProvider>,
    ),
  )
}
const overlay = () => container.querySelector('.boot-intro')
const phase = () => container.querySelector('img')!.dataset.phase
async function advance(ms: number) {
  await act(async () => vi.advanceTimersByTime(ms))
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  reducedMotion = false
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query.includes('reduced-motion') ? reducedMotion : true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  )
  Element.prototype.animate = animate as unknown as Element['animate']
  animate.mockClear()
  localStorage.clear()
  sessionStorage.clear()
  localStorage.setItem('cedz-plain', 'true')
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})
afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('plays once: boots, glides the logo to the nav, then hands over', async () => {
  await mount()
  expect(overlay()?.className).toContain('is-boot')
  expect(sessionStorage.getItem(introStorageKey)).toBe('true')
  await advance(3600)
  expect(overlay()?.className).toContain('is-glide')
  expect(animate).toHaveBeenCalledTimes(1)
  await advance(2200)
  expect(phase()).toBe('expand')
  expect(overlay()).toBeNull()
  await advance(2000)
  expect(phase()).toBe('done')
})

it('cannot be skipped: no button, and keys or taps do not end it', async () => {
  await mount()
  expect(container.querySelector('button')).toBeNull()
  await act(async () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }))
    window.dispatchEvent(new Event('pointerdown'))
  })
  expect(overlay()?.className).toContain('is-boot')
  expect(phase()).toBe('boot')
})

it('stays off after it played in this tab, and for reduced motion', async () => {
  sessionStorage.setItem(introStorageKey, 'true')
  await mount()
  expect(overlay()).toBeNull()

  await act(async () => root.unmount())
  sessionStorage.removeItem(introStorageKey)
  reducedMotion = true
  root = createRoot(container)
  await mount()
  expect(overlay()).toBeNull()
  expect(phase()).toBe('done')
})
