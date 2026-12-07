'use client'
// SanX: the SanX Academy certificate. A printed document in the SanX company
// design system: warm paper, ink, Newsreader for the words that matter,
// Archivo for the rest, hairline rules instead of ornament, and terracotta
// used once, as the signal under the learner's name.
//
// Laid out at a fixed A4 landscape size in CSS pixels (CertificateArtwork's
// CERTIFICATE_WIDTH x CERTIFICATE_HEIGHT) with physical positioning, because
// the same node is scaled for previews and rasterised by html2canvas for the
// PDF. Rendered by CertificateArtwork when the style is "sanx".
import React from 'react'
import { useTranslation } from 'react-i18next'

const PAPER = '#faf9f5'
const INK = '#141413'
const MUTED = '#605d54'
const RULE = '#e1ded5'
const SIGNAL = '#a84f35'
const SERIF = "var(--lh-font-heading, 'Newsreader'), 'Newsreader', Georgia, serif"
const SANS = "var(--lh-font-body, 'Archivo'), 'Archivo', system-ui, sans-serif"
const MONO = "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace"

// Text inside the seal is drawn by the SVG renderer (also inside html2canvas,
// where webfonts are not available to SVG), so it uses a face every system has.
const SEAL_FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif"

export interface SanxCertificateProps {
  width: number
  height: number
  orgName: string
  learnerName?: string
  certificationName?: string
  certificationDescription?: string
  certificationType: string
  signer?: string
  date: string
  certificateId?: string
  /** QR code image (data URL) of the verification link. */
  qr: string
  /** The certificate's own verification link, when it has been issued. */
  verifyLink?: string
}

/** The angular X mark: ink spine, terracotta wings (public/brand/sanx-mark.svg). */
function SanxMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="4 4 24 24" aria-hidden="true" style={{ display: 'block' }}>
      <path d="M4 4h5.75L28 22.25V28h-5.75L4 9.75Z" fill={INK} />
      <path d="M22.25 4H28v5.75l-4.8 4.8-5.75-5.75Z" fill={SIGNAL} />
      <path d="M4 22.25l4.8-4.8 5.75 5.75L9.75 28H4Z" fill={SIGNAL} />
    </svg>
  )
}

/** A round seal: two ink rings, the academy's line set around them, the mark
 * at the centre. Drawn, not an icon, so it reads as the academy's own stamp. */
function Seal({ size = 148 }: { size?: number }) {
  const c = 74
  const r = 60
  return (
    <svg width={size} height={size} viewBox="0 0 148 148" aria-hidden="true" style={{ display: 'block' }}>
      <circle cx={c} cy={c} r={72} fill="none" stroke={INK} strokeWidth={1.25} />
      <circle cx={c} cy={c} r={49} fill="none" stroke={INK} strokeWidth={0.75} />
      <defs>
        <path id="sanx-seal-ring" d={`M ${c} ${c - r} a ${r} ${r} 0 1 1 -0.01 0`} />
      </defs>
      <text fill={INK} style={{ fontFamily: SEAL_FONT, fontSize: 8.4, fontWeight: 600, letterSpacing: 2.1 }}>
        <textPath href="#sanx-seal-ring" startOffset="0" textLength={2 * Math.PI * r - 4} lengthAdjust="spacing">
          SANX ACADEMY · LEARN TO SHIP SOFTWARE WITH AI ·
        </textPath>
      </text>
      <g transform={`translate(${c - 19} ${c - 19}) scale(${38 / 24}) translate(-4 -4)`}>
        <path d="M4 4h5.75L28 22.25V28h-5.75L4 9.75Z" fill={INK} />
        <path d="M22.25 4H28v5.75l-4.8 4.8-5.75-5.75Z" fill={SIGNAL} />
        <path d="M4 22.25l4.8-4.8 5.75 5.75L9.75 28H4Z" fill={SIGNAL} />
      </g>
    </svg>
  )
}

/** Long names step down in size instead of being cut off. */
function nameSize(name: string) {
  const n = name.length
  if (n <= 18) return 76
  if (n <= 24) return 66
  if (n <= 30) return 58
  if (n <= 36) return 50
  return 42
}

/** Where anyone can check a certificate by its ID: the org's lookup page,
 * derived from this certificate's own link so it follows the real host. */
function lookupAddress(verifyLink?: string) {
  try {
    const url = new URL(verifyLink || '')
    const path = url.pathname.replace(/\/certificates\/[^/]+\/verify\/?$/, '/certificates/verify')
    return `${url.host}${path}`
  } catch {
    return 'academy.sanx.dev/certificates/verify'
  }
}

export default function SanxCertificate({
  width,
  height,
  orgName,
  learnerName,
  certificationName,
  certificationDescription,
  certificationType,
  signer,
  date,
  certificateId,
  qr,
  verifyLink,
}: SanxCertificateProps) {
  const { t } = useTranslation()
  const name = learnerName || t('certificate.document.learner_placeholder')
  const title =
    certificationType === 'completion'
      ? t('certificate.document.sanx.title_completion')
      : t('certificate.document.title')

  const caption: React.CSSProperties = {
    fontFamily: SANS,
    fontSize: 10.5,
    fontWeight: 600,
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    color: MUTED,
  }
  const line: React.CSSProperties = { fontFamily: SANS, fontSize: 16, color: MUTED, lineHeight: 1.4 }

  return (
    <div
      dir="ltr"
      data-lh-user-content=""
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        background: PAPER,
        color: INK,
        fontFamily: SANS,
      }}
    >
      {/* Frame: an ink hairline with a paper-toned rule inside it. */}
      <div style={{ position: 'absolute', inset: 24, border: `1px solid ${INK}` }} />
      <div style={{ position: 'absolute', inset: 30, border: `1px solid ${RULE}` }} />

      {/* Issuer and credential number */}
      <div
        style={{
          position: 'absolute',
          top: 64,
          left: 72,
          right: 72,
          height: 40,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <SanxMark size={30} />
          <span dir="auto" style={{ fontFamily: SERIF, fontSize: 25, fontWeight: 500, letterSpacing: '-0.035em', lineHeight: 1 }}>
            {orgName}
          </span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={caption}>{t('certificate.document.credential_id')}</div>
          <div
            style={{
              fontFamily: MONO,
              fontSize: 12.5,
              marginTop: 5,
              color: certificateId ? INK : '#a39f94',
              letterSpacing: '0.01em',
            }}
          >
            {certificateId || t('certificate.document.sanx.id_on_issue')}
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 128, left: 72, right: 72, height: 1, background: INK }} />

      {/* The award */}
      <div style={{ position: 'absolute', top: 170, left: 72, width: 790 }}>
        <div style={{ fontFamily: SERIF, fontSize: 30, fontWeight: 500, letterSpacing: '-0.025em', lineHeight: 1.1 }}>
          {title}
        </div>
        <div style={{ ...line, marginTop: 30 }}>{t('certificate.document.sanx.certifies')}</div>
        <div
          dir="auto"
          style={{
            fontFamily: SERIF,
            fontSize: nameSize(name),
            fontWeight: 500,
            letterSpacing: '-0.035em',
            lineHeight: 1.04,
            marginTop: 6,
            color: learnerName ? INK : '#b9b5aa',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            paddingBottom: 4,
          }}
        >
          {name}
        </div>
        <div style={{ width: 56, height: 2, background: SIGNAL, marginTop: 22 }} />
        <div style={{ ...line, marginTop: 24 }}>{t('certificate.document.sanx.completed')}</div>
        <div
          dir="auto"
          style={{
            fontFamily: SERIF,
            fontSize: 32,
            fontWeight: 500,
            letterSpacing: '-0.025em',
            lineHeight: 1.15,
            marginTop: 6,
            maxWidth: 720,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            color: certificationName ? INK : '#b9b5aa',
          }}
        >
          {certificationName || t('certificate.document.name_placeholder')}
        </div>
        {certificationDescription && (
          <div
            dir="auto"
            style={{
              fontFamily: SANS,
              fontSize: 14.5,
              lineHeight: 1.55,
              color: MUTED,
              marginTop: 12,
              maxWidth: 620,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {certificationDescription}
          </div>
        )}
      </div>

      {/* Seal */}
      <div style={{ position: 'absolute', top: 186, right: 84 }}>
        <Seal />
      </div>

      {/* Signature, date, verification */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          bottom: 64,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 48,
        }}
      >
        <div style={{ width: 250 }}>
          <div
            dir="auto"
            style={{
              fontFamily: SERIF,
              fontStyle: 'italic',
              fontSize: 30,
              fontWeight: 400,
              letterSpacing: '-0.02em',
              lineHeight: 1.1,
              paddingBottom: 8,
              borderBottom: `1px solid ${INK}`,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {signer || orgName}
          </div>
          <div style={{ ...caption, marginTop: 9 }}>
            {signer ? t('certificate.document.sanx.signed_for', { org: orgName }) : t('certificate.document.issued_by')}
          </div>
        </div>

        <div style={{ width: 190 }}>
          <div style={{ fontFamily: SANS, fontSize: 17, fontWeight: 500, lineHeight: 1.1, paddingBottom: 12, borderBottom: `1px solid ${INK}` }}>
            {date}
          </div>
          <div style={{ ...caption, marginTop: 9 }}>{t('certificate.document.date')}</div>
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'flex-end', gap: 16 }}>
          <div style={{ textAlign: 'right', paddingBottom: 2 }}>
            <div style={{ fontFamily: SANS, fontSize: 13, fontWeight: 600, color: INK }}>
              {t('certificate.document.sanx.verify_title')}
            </div>
            <div style={{ fontFamily: SANS, fontSize: 12, color: MUTED, marginTop: 4 }}>
              {t('certificate.document.sanx.verify_hint')}
            </div>
            <div style={{ fontFamily: MONO, fontSize: 11.5, color: INK, marginTop: 3 }}>{lookupAddress(verifyLink)}</div>
          </div>
          {qr ? (
            <img src={qr} alt="" style={{ width: 84, height: 84, display: 'block' }} />
          ) : (
            <div style={{ width: 84, height: 84, border: `1px dashed ${RULE}` }} />
          )}
        </div>
      </div>
    </div>
  )
}
