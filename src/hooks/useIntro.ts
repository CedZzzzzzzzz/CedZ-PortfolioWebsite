import { useContext } from 'react'
import { IntroContext } from '../state/introContext'

export function useIntro() {
  return useContext(IntroContext)
}
