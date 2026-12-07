'use client'
import { useMemo } from 'react'
import { useOrg } from '@components/Contexts/OrgContext'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { isFeatureAvailable } from '@services/plans/plans'
import { sitePages } from './registry'
import type { SitePageMeta } from './types'

// SanX: pages SanX Academy does not use (no live sessions, no payments)
const SANX_HIDDEN = new Set(['site.calendar', 'site.account.purchases'])

/**
 * The registry filtered down to what this visitor can actually open: the
 * org's enabled features, its menu configuration (a builtin the org hid from
 * its menu is hidden here too) and whether the visitor is signed in.
 */
export function useSitePages(): SitePageMeta[] {
  const org = useOrg() as any
  const session = useLHSession() as any
  const config = org?.config?.config
  const resolvedFeatures = config?.resolved_features
  const menuItems: any[] | undefined =
    config?.customization?.menu?.items ?? config?.general?.menu?.items
  const isAuthenticated = session?.status === 'authenticated'

  return useMemo(() => {
    const featureEnabled = (key: string) => {
      const rf = resolvedFeatures?.[key]
      if (rf) return rf.enabled === true
      return isFeatureAvailable(key)
    }
    const hiddenInMenu = (type: string) =>
      Array.isArray(menuItems) &&
      menuItems.some((item) => item?.type === type && item?.enabled === false)

    const visible = sitePages.filter((page) => {
      if (SANX_HIDDEN.has(page.id)) return false // SanX
      if (page.requiresAuth && !isAuthenticated) return false
      if (page.featureKey && !featureEnabled(page.featureKey)) return false
      if (page.menuType && hiddenInMenu(page.menuType)) return false
      return true
    })
    // SanX: a signed-in learner's first stop is My learning
    const mine = visible.find((p) => p.id === 'site.trail')
    return mine ? [mine, ...visible.filter((p) => p !== mine)] : visible
  }, [resolvedFeatures, menuItems, isAuthenticated])
}
