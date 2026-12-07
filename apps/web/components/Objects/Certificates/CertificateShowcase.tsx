'use client'
import React, { useRef } from 'react'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Check, Copy, Download, ShieldCheck, XCircle } from 'lucide-react'
import { LinkedinLogo } from '@phosphor-icons/react'
import toast from 'react-hot-toast'
import CertificatePreview from '@components/Dashboard/Pages/Course/EditCourseCertification/CertificatePreview'
import { CertificateArtworkProps } from '@components/Objects/Certificates/CertificateArtwork'
import GeneralWrapperStyled from '@components/Objects/StyledElements/Wrappers/GeneralWrapper'
import {
  CERTIFICATE_CAPTURE_WIDTH,
  certificateFileName,
  downloadCertificateNodeAsPdf,
} from '@services/courses/certificateDownload'

export interface CertificateShowcaseProps {
  certificate: CertificateArtworkProps & { certificateId: string; learnerName: string }
  issuerName: string
  /** ISO date the credential was issued, for the LinkedIn link. */
  issuedAt: string
  verifyLink: string
  /** The holder viewing their own certificate gets download/LinkedIn actions. */
  isOwner: boolean
  /** What the certificate was earned for: a course row or a path's courses. */
  subject: React.ReactNode
}

/** One page layout for every credential: course certificates and path
 * certificates verify, download and share the same way. */
export function CertificateShowcase({
  certificate,
  issuerName,
  issuedAt,
  verifyLink,
  isOwner,
  subject,
}: CertificateShowcaseProps) {
  const { t } = useTranslation()
  const captureRef = useRef<HTMLDivElement>(null)

  const download = async () => {
    if (!captureRef.current) return
    try {
      await downloadCertificateNodeAsPdf(captureRef.current, certificateFileName(certificate.certificationName))
    } catch {
      toast.error(t('certificate.download_failed'))
    }
  }

  const copy = async (value: string, message: string) => {
    await navigator.clipboard.writeText(value)
    toast.success(message)
  }

  const issued = new Date(issuedAt)
  const linkedInUrl =
    'https://www.linkedin.com/profile/add?' +
    new URLSearchParams({
      startTask: 'CERTIFICATION_NAME',
      name: certificate.certificationName,
      organizationName: issuerName,
      issueYear: String(issued.getFullYear()),
      issueMonth: String(issued.getMonth() + 1),
      certUrl: verifyLink,
      certId: certificate.certificateId,
    }).toString()

  // SanX: the page is dressed in the SanX design system: Newsreader title,
  // rules instead of shadowed cards, one ink action (download), the rest as
  // underlined links, and the "valid" status as the verifier's first read.
  return (
    <GeneralWrapperStyled>
      <div className="pb-16 text-[var(--sx-ink)]">
        <header className="max-w-3xl mb-8">
          <h1
            className="sx-serif text-[2rem] sm:text-[2.5rem] font-medium leading-[1.05] tracking-[-0.035em] text-balance max-sm:line-clamp-3"
            dir="auto"
          >
            {certificate.certificationName}
          </h1>
          <p className="text-[var(--sx-muted)] mt-3" dir="auto">
            {t('certificate.page.issued_line', {
              name: certificate.learnerName,
              issuer: issuerName,
              date: certificate.awardedDate,
            })}
          </p>
        </header>

        {/* On phones the actions follow the certificate; the subject comes last. */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 min-w-0 rounded-[3px] overflow-hidden border border-[var(--sx-rule)]">
            <CertificatePreview {...certificate} qrCodeLink={verifyLink} />
          </div>

          <aside className="lg:row-span-2 lg:sticky lg:top-[calc(6rem+var(--lh-company-bar-h,0px))] space-y-6">
            <div className="flex gap-3 border border-[var(--sx-rule)] rounded-[3px] p-4">
              <ShieldCheck size={20} className="shrink-0 mt-0.5 text-[var(--sx-signal)]" aria-hidden="true" />
              <div>
                <div className="font-semibold">{t('certificate.page.verified')}</div>
                <p className="text-sm text-[var(--sx-muted)] mt-1" dir="auto">
                  {t('certificate.page.sanx_valid', { issuer: issuerName })}
                </p>
              </div>
            </div>

            <div>
              {isOwner && (
                <button type="button" onClick={download} className="sx-btn w-full h-11 gap-2">
                  <Download size={16} aria-hidden="true" />
                  {t('certificate.page.download')}
                </button>
              )}
              <div className={`flex flex-wrap items-center ${isOwner ? 'justify-center mt-2' : '-ms-2.5'}`}>
                {isOwner && (
                  <a href={linkedInUrl} target="_blank" rel="noopener noreferrer" className="sx-textlink gap-1.5">
                    <LinkedinLogo size={16} weight="fill" aria-hidden="true" />
                    {t('certificate.page.add_to_linkedin')}
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => copy(verifyLink, t('certificate.page.link_copied'))}
                  className="sx-textlink gap-1.5"
                >
                  <Copy size={15} aria-hidden="true" />
                  {t('certificate.page.copy_link')}
                </button>
              </div>
            </div>

            <dl className="border-t border-[var(--sx-rule)] divide-y divide-[var(--sx-rule)] text-sm">
              {[
                [t('certificate.page.recipient'), certificate.learnerName],
                [t('certificate.page.issuer'), issuerName],
                [t('certificate.page.issued_on'), certificate.awardedDate],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-3">
                  <dt className="text-[var(--sx-muted)]">{label}</dt>
                  <dd className="font-medium text-end truncate" dir="auto">{value}</dd>
                </div>
              ))}
              <div className="py-3">
                <dt className="text-[var(--sx-muted)] mb-1.5">{t('certificate.page.credential_id')}</dt>
                <dd className="flex items-center gap-2">
                  <code className="font-mono text-xs bg-[var(--sx-surface)] rounded-[3px] px-2 py-1.5 truncate flex-1">
                    {certificate.certificateId}
                  </code>
                  <button
                    type="button"
                    onClick={() => copy(certificate.certificateId, t('certificate.page.id_copied'))}
                    aria-label={t('certificate.page.copy_id')}
                    className="sx-iconbtn p-2"
                  >
                    <Copy size={14} aria-hidden="true" />
                  </button>
                </dd>
              </div>
            </dl>
          </aside>

          <div className="lg:col-span-2 min-w-0">{subject}</div>
        </div>
      </div>

      {/* PDF source: same artwork at scale 1, kept in layout (not
          display:none) because html2canvas cannot measure a hidden subtree. */}
      {isOwner && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 start-0 -z-50 opacity-0"
          style={{ transform: 'translateX(-200vw)' }}
        >
          <div ref={captureRef} style={{ width: CERTIFICATE_CAPTURE_WIDTH }}>
            <CertificatePreview {...certificate} qrCodeLink={verifyLink} />
          </div>
        </div>
      )}
    </GeneralWrapperStyled>
  )
}

/** "What it was earned for" card: a titled box the subject rows sit in. */
export function CertificateSubject({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    // SanX: a ruled section with a serif heading, not a shadowed card.
    <section className="border-t border-[var(--sx-rule)] pt-5">
      <h2 className="sx-serif text-xl font-medium tracking-[-0.02em] mb-2">{title}</h2>
      {children}
    </section>
  )
}

/** Shown for an unknown or revoked credential ID. */
export function CertificateNotFound({ certificateUuid, backHref, backLabel }: { certificateUuid: string; backHref: string; backLabel: string }) {
  const { t } = useTranslation()
  return (
    <div className="flex justify-center py-24 px-4">
      {/* SanX: ruled panel, serif heading, ink action. Red stays: it is an error. */}
      <div className="border border-[var(--sx-rule)] rounded-[3px] p-8 max-w-md w-full text-center text-[var(--sx-ink)]">
        <XCircle className="w-8 h-8 text-red-700 mx-auto mb-4" aria-hidden="true" />
        <h1 className="sx-serif text-2xl font-medium tracking-[-0.025em]">{t('certificate.page.not_found')}</h1>
        <p className="text-sm text-[var(--sx-muted)] mt-2">{t('certificate.page.not_found_hint')}</p>
        <code className="inline-block mt-3 font-mono text-xs bg-[var(--sx-surface)] rounded-[3px] px-2 py-1 break-all">
          {certificateUuid}
        </code>
        <div className="mt-6">
          <Link
            href={backHref}
            className="sx-btn gap-2"
          >
            <ArrowLeft size={16} className="rtl:rotate-180" />
            {backLabel}
          </Link>
        </div>
      </div>
    </div>
  )
}

export function CertificateShowcaseSkeleton() {
  return (
    <GeneralWrapperStyled>
      <div className="animate-pulse space-y-6">
        <div className="space-y-3">
          <div className="h-6 w-24 bg-gray-100 rounded-full" />
          <div className="h-8 w-80 bg-gray-200 rounded" />
          <div className="h-4 w-96 bg-gray-100 rounded" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl nice-shadow aspect-[1123/794]" />
          <div className="h-56 bg-white rounded-xl nice-shadow" />
        </div>
      </div>
    </GeneralWrapperStyled>
  )
}

/** A check-list row for each course a certificate covers. */
export function CertificateCourseRow({ name, href, tag }: { name: string; href?: string; tag?: string }) {
  const row = (
    <span className="flex items-center gap-3 py-2 text-sm text-[var(--sx-ink)]">
      <span className="w-5 h-5 rounded-full border border-[var(--sx-ink)] flex items-center justify-center shrink-0">
        <Check size={12} strokeWidth={3} />
      </span>
      <span className="flex-1 truncate font-medium" dir="auto">{name}</span>
      {tag && <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--sx-muted)]">{tag}</span>}
    </span>
  )
  return href ? (
    <Link href={href} className="block -mx-2 px-2 rounded-[3px] hover:bg-[var(--sx-surface)]">
      {row}
    </Link>
  ) : (
    row
  )
}
