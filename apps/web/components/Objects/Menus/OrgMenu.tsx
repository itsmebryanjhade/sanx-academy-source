'use client'
import React, { useState } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useDashNavPrefetch } from '@components/Dashboard/Shared/useDashNavPrefetch'
import Link from 'next/link'
import { getUriWithOrg } from '@services/config/config'
import { HeaderProfileBox } from '@components/Security/HeaderProfileBox'
import MenuLinks from './OrgMenuLinks'
import { MobileTabBar, OPEN_MOBILE_MORE_EVENT } from './MobileNav'
import UserAvatar from '@components/Objects/UserAvatar'
import { getOrgLogoMediaDirectory } from '@services/media/media'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { useOrg } from '@components/Contexts/OrgContext'
import { SearchTrigger } from '@components/Objects/Search/SearchTrigger'
import { usePathname } from 'next/navigation'
import { useMediaQuery } from 'usehooks-ts'
import { useTranslation } from 'react-i18next'
import { getMenuColorClasses } from '@services/utils/ts/colorUtils'
import { ensureContrast, resolveAccent, resolveHeader } from '@/lib/theme/orgTheme'
import { useOrgTheme } from '@/lib/theme/useOrgTheme'
import AuthenticatedClientElement from '@components/Security/AuthenticatedClientElement'
import { useJoinBannerVisible, JOIN_BANNER_HEIGHT } from '@components/Objects/Banners/OrgJoinBanner'
import { useShowLearnHouseBranding } from '@components/Hooks/useLearnHouseBranding'
import { useFocusPref } from '@components/Pages/Activity/focusModePref'
import { ArrowUpRight } from '@phosphor-icons/react'
import { ThemeIconButton } from '@components/Objects/Theme/ThemeSwitch'
// SanX: the admin/help icon menus, phone-app QR and feedback modal were removed from the header.

// The notification bell (signed-in only); its dropdown loads on first open.
const NotificationBell = dynamic(() => import('@components/Notifications/NotificationBell'), { ssr: false })

export const OrgMenu = (props: any) => {
  const orgslug = props.orgslug
  const session = useLHSession() as any;
  const _access_token = session?.data?.tokens?.access_token;
  const org = useOrg() as any;
  const isPhone = useMediaQuery('(max-width: 767px)')
  // One bell at a time: the header's below lg is the phone bar.
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const isFocusMode = useFocusPref(isPhone)
  const pathname = usePathname()
  const { t } = useTranslation()
  const [logoBroken, setLogoBroken] = useState(false)
  const { isVisible: isJoinBannerVisible } = useJoinBannerVisible()



  const topOffset = isJoinBannerVisible ? JOIN_BANNER_HEIGHT : 0

  // Header background from the org theme: the brand color, white, dark or
  // glass. '' is the default white bar; every header control derives its
  // colors from this one value.
  const theme = useOrgTheme()
  const header = resolveHeader(theme)
  const primaryColor = header.color
  const colors = getMenuColorClasses(primaryColor)
  // The phone tab bar is white: a pale accent is darkened until it reads.
  const tabAccentRaw = resolveAccent(theme) || theme.color
  const tabAccent = tabAccentRaw ? ensureContrast(tabAccentRaw, '#ffffff', 3) : ''
  const showBranding = useShowLearnHouseBranding()

  // Hover/focus on a header link warms its page (and the data it reads first).
  const navPrefetch = useDashNavPrefetch('learner')

  // Focus mode takes the whole screen on an activity page (not the course-end
  // screen, which has no focus layout), so the header steps aside.
  if (pathname?.includes('/activity/') && !pathname.endsWith('/activity/end') && isFocusMode) {
    return null;
  }

  return (
    <>
      {/* SanX: plain spacer for the fixed bar (no blur), and the paper header with one hairline rule */}
      <div className="h-[60px]" style={{ zIndex: 'var(--z-behind)', marginTop: topOffset }}></div>
      <nav
        {...navPrefetch}
        aria-label={t('dashboard.nav.top_navigation')}
        className={`fixed start-0 end-0 h-[60px] ${!primaryColor ? 'sx-header' : ''}`}
        style={{
          zIndex: 'var(--z-nav)',
          backgroundColor: primaryColor || undefined,
          top: topOffset
        }}
      >
        <div className="lh-header-inner flex items-center justify-between w-full max-w-(--breakpoint-2xl) mx-auto px-4 sm:px-6 lg:px-8 h-full">
          <div className="flex items-center max-lg:min-w-0">
            <div className="logo flex shrink-0 items-center">
              <Link href={getUriWithOrg(orgslug, '/')} prefetch className="sx-brand shrink-0" aria-label={org?.name || 'SanX Academy'}>
                <div className="flex w-auto h-9 rounded-md items-center m-auto py-1 justify-center">
                  {!primaryColor ? (
                    // SanX: live lockup (mark + Newsreader text) in full ink, so it stays crisp,
                    // readable and right in both themes; the colours come from the sx-* tokens.
                    <span className="sx-lockup" aria-hidden="true">
                      <svg viewBox="4 4 24 24" className="sx-mark">
                        <path className="sx-mark-spine" d="M4 4h5.75L28 22.25V28h-5.75L4 9.75Z" fill="var(--sx-ink)" />
                        <path className="sx-mark-wing sx-mark-wing-top" d="M22.25 4H28v5.75l-4.8 4.8-5.75-5.75Z" fill="var(--sx-wing)" />
                        <path className="sx-mark-wing sx-mark-wing-bottom" d="M4 22.25l4.8-4.8 5.75 5.75L9.75 28H4Z" fill="var(--sx-wing)" />
                      </svg>
                      <span className="sx-lockup-name">SanX</span>
                      <span className="sx-lockup-sub">Academy</span>
                    </span>
                  ) : org?.logo_image && !logoBroken ? (
                    <img
                      src={`${getOrgLogoMediaDirectory(org.org_uuid, org?.logo_image)}`}
                      alt={org?.name || 'Logo'}
                      // A logo file that fails to load falls back to the
                      // LearnHouse logo, not the generic image placeholder.
                      data-no-image-fallback=""
                      onError={() => setLogoBroken(true)}
                      className="h-full w-auto max-w-[150px] lg:max-w-[180px] shrink-0 object-contain rounded-md"
                    />
                  ) : showBranding ? (
                    <LearnHouseLogo logoFilter={colors.logoFilter} />
                  ) : (
                    <span className={`text-lg font-bold truncate max-w-[200px] ${colors.text}`}>{org?.name}</span>
                  )}
                </div>
              </Link>
            </div>
            {/* SanX: a hairline divides the brand from the navigation, so the links read as their own group */}
            <span aria-hidden="true" className="sx-divider hidden lg:block" />
            <div className="hidden lg:flex">
              <MenuLinks orgslug={orgslug} primaryColor={primaryColor} />
            </div>
          </div>

          {/* SanX: search sits on the right, next to the account controls */}
          <div className="lh-header-search hidden lg:flex flex-1 justify-end ms-auto min-w-12 max-w-[340px] px-3">
            <SearchTrigger className="w-full" primaryColor={primaryColor} />
          </div>

          <div className="flex items-center gap-1">
            {/* SanX: the parent company, named plainly where people look for "the main site" */}
            <a href="https://www.sanx.dev" className="sx-by hidden lg:inline-flex" aria-label={t('sanx.header.by_sanx_label')}>
              sanx.dev
              <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
            </a>
            {/* SanX: site utilities (sanx.dev, theme), a hairline, then the account actions */}
            <span className="hidden lg:flex">
              <ThemeIconButton className={`h-9 w-9 ${colors.iconBtn}`} />
            </span>
            <span aria-hidden="true" className="sx-divider sx-divider-tight hidden lg:block" />
            {/* SanX: the old icon row (progress, calendar, phone-app QR, dashboard and
                help menus) is gone: My learning is a nav link, Dashboard is in the
                avatar menu. Only the inbox stays, for signed-in learners. */}
            {/* Inbox: notifications and messages behind one button, one badge */}
            <AuthenticatedClientElement checkMethod="authentication">
              <div className="hidden lg:flex">
                {isDesktop && (
                  <NotificationBell
                    audience="personal"
                    withMessages
                    className={`p-2 rounded-lg transition-colors ${colors.iconBtn}`}
                  />
                )}
              </div>
            </AuthenticatedClientElement>
            <div className="hidden lg:flex">
              <HeaderProfileBox primaryColor={primaryColor} />
            </div>
            {/* Phone and tablet actions. Navigation lives in the bottom tab bar
                (MobileTabBar); the header keeps only what a native app puts
                top-right: the inbox when signed in, sign-in otherwise. */}
            <div className="flex lg:hidden items-center gap-1">
              {session?.status === 'authenticated' ? (
                <>
                  {!isDesktop && (
                    <NotificationBell
                      audience="personal"
                      withMessages
                      iconSize={24}
                      badgeClass="top-1 end-1"
                      className={`lh-press flex h-10 w-10 items-center justify-center rounded-full ${colors.iconBtn}`}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new Event(OPEN_MOBILE_MORE_EVENT))}
                    className="lh-press flex h-10 w-10 items-center justify-center rounded-full"
                    aria-label={t('common.more')}
                  >
                    <UserAvatar border="border-2" rounded="rounded-full" width={32} />
                  </button>
                </>
              ) : session?.status === 'unauthenticated' ? (
                <Link href={getUriWithOrg(orgslug, '/signup')} className={colors.signUpBtn}>
                  {/* SanX */}{t('sanx.header.start_learning')}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </nav>
      <MobileTabBar orgslug={orgslug} primaryColor={tabAccent} />
    </>
  )
}

const LearnHouseLogo = ({ logoFilter }: { logoFilter: string }) => {
  return (
    <Image
      src="/lrn-text.svg"
      alt="SanX Academy logo"
      width={133}
      height={40}
      style={{ height: 'auto', filter: logoFilter }}
    />
  )
}
