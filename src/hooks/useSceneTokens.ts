import { useEffect, useState } from 'react'
import type { SceneTokens } from '../lib/three-d/materials'

const NAMES = ['bg', 'fg', 'mut', 'ac', 'ac2', 'card', 'ok', 'warn'] as const

function readTokens(): SceneTokens {
  const style = getComputedStyle(document.documentElement)
  const entries = NAMES.map((name) => [
    name,
    style.getPropertyValue(`--${name}`).trim(),
  ])
  return Object.fromEntries(entries) as SceneTokens
}

/**
 * The active theme's colours, read from the CSS variables. Watches the
 * `data-theme` attribute itself, because the theme effect may run after ours.
 */
export function useSceneTokens(): SceneTokens {
  const [tokens, setTokens] = useState(readTokens)
  useEffect(() => {
    const observer = new MutationObserver(() => setTokens(readTokens()))
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })
    return () => observer.disconnect()
  }, [])
  return tokens
}
