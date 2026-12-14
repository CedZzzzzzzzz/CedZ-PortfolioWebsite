import type { Experience } from '../types/content'

export const experience: Experience[] = [
  {
    k: 'experience',
    t: 'Software Engineer Intern',
    o: 'StellarPH',
    w: 'September 2026 – Present',
    branch: 'intern/stellarph',
    start: '2026-09',
    commits: [
      'start Tech Intern at StellarPH',
      'own the backend: Supabase, RLS, REST routes, R2 uploads',
      'automate standups and startup-news scraping with n8n',
      'ship the n8n-automated Discord hackathon',
    ],
    d: 'Built HackathonsPH, a hackathons directory for the Philippines, with a small team working in Agile sprints. Owned the backend and database: Supabase (PostgreSQL, Auth, Row Level Security), SQL migrations, versioned REST API routes in Next.js, Zod validation, and Cloudflare R2 uploads. Built n8n automations for daily standup summaries and startup-news scraping. Working with the team on an n8n-automated Discord hackathon for a third-party company, aimed at reducing manual organizing. Developed with Claude Code as an AI pair programmer, reviewing and testing its output.',
  },
  {
    k: 'experience',
    t: 'Software Quality Assurance Intern',
    o: 'Snapp Ventures Inc. (Matchmo)',
    w: 'March 2026 – May 2026',
    branch: 'intern/snapp',
    start: '2026-03',
    end: '2026-05',
    commits: [
      'start Software QA Intern at Snapp Ventures',
      'reach 100% data-mapping accuracy across pipelines',
      'hold page interactivity under 600 ms',
      'containerise Playwright suites with Docker',
    ],
    d: 'Ensured production-grade software quality by executing end-to-end testing across web, internal CRM, and Android APK environments. Audited data pipelines to achieve 100% data mapping accuracy. Enforced sub-500ms to 600ms page interactivity thresholds through network latency testing. Designed and containerized parameterized web automation scripts using Playwright and Docker across 10 consecutive weeks of agile sprints.',
  },
  {
    k: 'experience',
    t: 'Data Analyst Intern',
    o: 'Etiqa Life and General Assurance Philippines, Inc.',
    w: 'July 2025 – September 2025',
    branch: 'intern/etiqa',
    start: '2025-07',
    end: '2025-09',
    commits: [
      'start Data Analyst Intern at Etiqa',
      'automate Excel validation and archival',
      'cross-validate digital data against physical records',
    ],
    d: 'Streamlined high-volume data operations by implementing automated Excel validation and a structured archival system, significantly reducing retrieval times. Ensured 100% data fidelity across complex processing pipelines by conducting rigorous cross-validation between digital datasets and physical records.',
  },
]
