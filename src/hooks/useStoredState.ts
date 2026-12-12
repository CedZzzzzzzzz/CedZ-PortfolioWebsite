import { useEffect, useState } from 'react'
import { readStoredJson, writeStoredJson } from '../lib/storage'

function browserStorage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/** useState that survives a refresh, through localStorage when it is available. */
export function useStoredState<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
) {
  const [value, setValue] = useState(() => {
    const storage = browserStorage()
    return storage ? readStoredJson(storage, key, fallback, isValid) : fallback
  })
  useEffect(() => {
    const storage = browserStorage()
    if (storage) writeStoredJson(storage, key, value)
  }, [key, value])
  return [value, setValue] as const
}
