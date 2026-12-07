/**
 * SanX: the SanX Academy catalog data (Curriculum v7, sanx.dev docs/academy-curriculum/CURRICULUM_V7_OUTLINE.md, 2026-12-06).
 * Live courses come from the API; this file adds what the API does not hold: each
 * course's track, number, level and route membership, the planned handbook courses
 * (shown as "In production", never with dates), and the learner routes.
 * When a planned course goes live, set its `slug` to the live course's slug.
 */

export type TrackId = 'foundations' | 'engineering' | 'specializations'
export type RouteId = 'new-to-ai' | 'product' | 'developer' | 'design' | 'applied-ai'

export interface PlannedCourse {
  number: string
  title: string
  track: TrackId
  outcome: string
  level: string
  hours: number
  modules: number
  lessons: number
  /** Live course slug, once released. */
  slug?: string
}

export interface LiveMeta {
  /** Handbook course number, or null for a workshop. */
  number: string | null
  line: string
  level: string
  lessons: string
}

export const TRACKS: { id: TrackId; name: string; line: string }[] = [
  { id: 'foundations', name: 'Foundations', line: 'For anyone starting out. No coding needed to begin.' },
  { id: 'engineering', name: 'Engineering', line: 'Build, design, test and ship real apps with coding agents.' },
  { id: 'specializations', name: 'Specializations', line: 'Automation, AI inside your apps, and media production.' },
]

export const CURRICULUM: PlannedCourse[] = [
  { number: '01', title: 'AI Foundations for Modern Work', track: 'foundations', level: 'Beginner', hours: 6, modules: 3, lessons: 19,
    slug: 'ai-foundations-for-modern-work',
    outcome: 'Give AI the right context and check what it makes, then turn it into a repeatable workflow.' },
  { number: '02', title: 'Product Discovery and Prototyping', track: 'foundations', level: 'Beginner', hours: 8, modules: 4, lessons: 15,
    outcome: 'Find a problem worth solving, choose the smallest useful fix, and test a prototype with real people.' },
  { number: '03', title: 'Frontend Development with AI Agents', track: 'foundations', level: 'Beginner', hours: 20, modules: 7, lessons: 30,
    slug: 'frontend-development-with-ai-agents',
    outcome: 'Guide a coding agent to build a real app, then verify in the browser what actually works.' },
  { number: '04', title: 'Full-Stack Development with AI Agents', track: 'engineering', level: 'Intermediate, after course 03', hours: 20, modules: 7, lessons: 29,
    outcome: 'Spec it, build it, prove it: a full-stack app with sign-in, data and access you can trust.' },
  { number: '05', title: 'Design Systems and UI Engineering', track: 'engineering', level: 'Intermediate, after course 03', hours: 10, modules: 5, lessons: 17,
    outcome: 'Give an interface taste: a design system, purposeful motion, and proof the redesign is better.' },
  { number: '06', title: 'Software Testing and Security with AI', track: 'engineering', level: 'Advanced, after course 04', hours: 12, modules: 6, lessons: 21,
    outcome: 'Prove it works: tests you trust, browser journeys, security review and a gate that blocks bad releases.' },
  { number: '07', title: 'Deployment, Operations and Product Analytics', track: 'engineering', level: 'Intermediate, after course 04', hours: 10, modules: 5, lessons: 16,
    outcome: 'Release safely, run and recover the app, and improve it from what real users do.' },
  { number: '08', title: 'Workflow Automation with AI', track: 'specializations', level: 'Beginner', hours: 10, modules: 5, lessons: 15,
    outcome: 'Automate a real team process with AI steps you can trust and a person approving what matters.' },
  { number: '09', title: 'LLM Application Development: RAG, MCP and Evals', track: 'specializations', level: 'Advanced, after course 04', hours: 16, modules: 8, lessons: 27,
    outcome: 'Build AI into a product: grounded answers, an MCP tool, your own skill, and evals that catch failures.' },
  { number: '10', title: 'AI Video Production', track: 'specializations', level: 'Beginner', hours: 8, modules: 4, lessons: 13,
    outcome: 'Make a short narrated video with an AI voice, timing and motion built from the audio.' },
]

/** What the catalog shows for each live course (keyed by slug). */
export const LIVE: Record<string, LiveMeta> = {
  'ai-foundations-for-modern-work': { number: '01', level: 'Beginner, no coding', lessons: '19 lessons',
    line: 'Give AI the right context and check what it makes, then turn it into a repeatable workflow.' },
  'frontend-development-with-ai-agents': { number: '03', level: 'Beginner, course 01 recommended', lessons: '4 lessons so far',
    line: 'Guide a coding agent to build a real app, then verify in the browser what actually works.' },
  'beyond-vibe-coding-building-high-craft-production-apps-with-ai': { number: null, level: 'Workshop, for developers', lessons: '18 lessons',
    line: 'Build a real service-status app with coding agents, then verify and ship it safely.' },
  'practical-ai-augmented-software-engineering': { number: null, level: 'Workshop, for developers', lessons: '37 lessons',
    line: 'Take a real problem from the first brief to a verified release, using AI as an engineering partner.' },
}

/** Learner routes through the curriculum (handbook), in course order. */
export const ROUTES: { id: RouteId; label: string; courses: string[]; workshops?: boolean }[] = [
  { id: 'new-to-ai', label: 'New to AI', courses: ['01', '08', '10'] },
  { id: 'product', label: 'I build products', courses: ['01', '02', '03', '04', '07'] },
  { id: 'developer', label: 'I write software', courses: ['01', '03', '04', '06', '07'], workshops: true },
  { id: 'design', label: 'I design interfaces', courses: ['03', '05'] },
  { id: 'applied-ai', label: 'I build with AI', courses: ['03', '04', '09', '06'] },
]
