'use client'
import React from 'react'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { ArrowLeft } from '@phosphor-icons/react'
import { getUriWithOrg } from '@services/config/config'

/**
 * SanX: the sign-in / sign-up panel in the SanX Academy identity. The sanx.dev
 * "learning" artwork fills the panel; a paper sheet carries the lockup, the
 * academy's line and the four steps every course follows, so the visitor sees
 * what they are joining. The sheet rises on load (sx-auth-* in globals.css);
 * it rests under reduced motion. Used by AuthBrandingPanel for the default
 * (no photo) panel.
 */
export default function SanxAuthPanel({ org }: { org: any }) {
  const { t } = useTranslation()
  const steps = [t('sanx.auth.step_watch'), t('sanx.auth.step_practise'), t('sanx.auth.step_check'), t('sanx.auth.step_certificate')]

  return (
    <div className="sx-auth-panel relative isolate flex h-full w-full flex-col overflow-hidden rounded-[4px]">
      <div aria-hidden="true" className="sx-auth-art absolute inset-0 -z-10 bg-cover bg-center" style={{ backgroundImage: 'url(/brand/home/art-learning.webp)' }} />

      <div className="p-8 xl:p-10">
        <Link href={getUriWithOrg(org?.slug, '/')} className="sx-auth-back">
          <ArrowLeft size={14} weight="bold" aria-hidden="true" />
          {t('sanx.auth.back')}
        </Link>
      </div>

      <div className="mt-auto p-8 pt-0 xl:p-10 xl:pt-0">
        <div className="sx-auth-sheet">
          <span className="sx-lockup" aria-label="SanX Academy">
            <svg viewBox="4 4 24 24" className="sx-mark" aria-hidden="true">
              <path className="sx-mark-spine" d="M4 4h5.75L28 22.25V28h-5.75L4 9.75Z" fill="var(--sx-ink)" />
              <path className="sx-mark-wing sx-mark-wing-top" d="M22.25 4H28v5.75l-4.8 4.8-5.75-5.75Z" fill="var(--sx-wing)" />
              <path className="sx-mark-wing sx-mark-wing-bottom" d="M4 22.25l4.8-4.8 5.75 5.75L9.75 28H4Z" fill="var(--sx-wing)" />
            </svg>
            <span className="sx-lockup-name" aria-hidden="true">SanX</span>
            <span className="sx-lockup-sub" aria-hidden="true">Academy</span>
          </span>

          <p className="sx-auth-headline">{t('sanx.auth.headline')}</p>

          <div className="sx-auth-steps">
            <p className="sx-auth-steps-label">{t('sanx.auth.steps_label')}</p>
            <ol>
              {steps.map((step, i) => (
                <li key={i}>
                  <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <p className="sx-auth-free">{t('sanx.auth.free')}</p>
        </div>
      </div>
    </div>
  )
}
