import { useMemo } from 'react'
import { about } from '../../../content/about'
import { profile } from '../../../content/profile'
import { useNavigation } from '../../../hooks/useNavigation'
import { useElapsed } from '../../../hooks/useElapsed'
import {
  buildAboutSession,
  sessionAt,
  sessionLength,
  sessionTiming,
} from '../../../lib/about/aboutSession'
import { useMotionEnabled } from '../../motion/useMotionEnabled'
import { AboutSession } from './about/AboutSession'
import { LogoModel } from './about/LogoModel'
import './about/about.css'

export function AboutView() {
  const { openFile } = useNavigation()
  const animate = useMotionEnabled()
  const steps = useMemo(() => buildAboutSession(about, profile), [])
  const elapsed = useElapsed(sessionLength(steps, sessionTiming), animate)
  const frame = sessionAt(steps, sessionTiming, elapsed)

  return (
    <article className="about-view">
      <div className="about-layout">
        <div className="about-stage">
          <div className="about-stage-dots" />
          <div className="about-stage-floor">
            <div />
          </div>
          <LogoModel animate={animate} />
        </div>
        <section
          className="about-transcript"
          aria-label="About me"
          aria-busy={!frame.done}
        >
          <AboutSession frame={frame} onOpen={openFile} />
        </section>
      </div>
    </article>
  )
}
