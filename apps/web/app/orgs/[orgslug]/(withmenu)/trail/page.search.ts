import { GraduationCap } from '@phosphor-icons/react'
import type { SitePageMeta } from '@/lib/site-search/types'

export const sitePage: SitePageMeta = {
  id: 'site.trail',
  titleKey: 'sanx.header.my_learning', // SanX: named as in the header
  descriptionKey: 'search.palette.entries.trail.description',
  keywordsKey: 'search.palette.entries.trail.keywords',
  icon: GraduationCap,
  href: '/trail',
  shortcut: 'g t',
  requiresAuth: true,
}
