import type { ModelMesh } from '../../../types/model'
import type { Materials } from '../materials'
import { buildBudgetWallet } from './budgetWallet'
import { buildEcobench } from './ecobench'
import { buildHackathonsMap } from './hackathonsMap'
import { buildPortfolioSite } from './portfolioSite'
import { buildQuantisWheel } from './quantisWheel'

/** One builder per project id; content/models.ts holds the matching part names. */
export const modelBuilders: Record<string, (m: Materials) => ModelMesh> = {
  ecobench: buildEcobench,
  'quantis-f1': buildQuantisWheel,
  'hackathons-ph': buildHackathonsMap,
  'budget-tracker': buildBudgetWallet,
  'portfolio-website': buildPortfolioSite,
}
