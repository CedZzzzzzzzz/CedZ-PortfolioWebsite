import { awards } from '../../../content/awards'
import { certifications } from '../../../content/certifications'
import { experience } from '../../../content/experience'
import { orderedProjects } from '../orderedProjects'

export interface MobileSection {
  id: string
  label: string
  /** How many entries the section lists, shown beside its name in the menu. */
  count?: number
}

/** The mobile page's sections, top to bottom. */
export const mobileSections: readonly MobileSection[] = [
  { id: 'plain-top', label: 'Home' },
  { id: 'plain-about', label: 'About' },
  { id: 'plain-experience', label: 'Experience', count: experience.length },
  { id: 'plain-projects', label: 'Projects', count: orderedProjects.length },
  { id: 'plain-github', label: 'GitHub' },
  { id: 'plain-skills', label: 'Skills' },
  {
    id: 'plain-certifications',
    label: 'Certifications',
    count: certifications.length,
  },
  { id: 'plain-awards', label: 'Awards', count: awards.length },
  { id: 'plain-contact', label: 'Contact' },
]

export const mobileSectionIds = mobileSections.map((section) => section.id)
