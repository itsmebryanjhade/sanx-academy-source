'use client'
// SanX: a signed-out visitor who opens a members-only lesson goes straight to
// sign in, then comes back to the lesson they clicked (login.tsx reads
// ?redirect=, and the sign-up link forwards it).
import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { getUriWithOrg } from '@services/config/config'

export default function SignInRedirect({ orgslug }: { orgslug: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const { t } = useTranslation()
  const back = pathname && /^\/(?!\/)/.test(pathname) ? pathname : '/courses'
  const href = getUriWithOrg(orgslug, `/login?redirect=${encodeURIComponent(back)}`)

  useEffect(() => {
    router.replace(href)
  }, [router, href])

  return (
    <div className="flex min-h-[50vh] items-center justify-center text-sm text-gray-500">
      {t('course.locked_auth_required', 'You need to sign in to access this activity.')}
    </div>
  )
}
