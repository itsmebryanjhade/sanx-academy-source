// SanX: look up a certificate by its ID (as on sanx.dev/academy/verify), then hand
// over to LearnHouse's own verification page, /certificates/<id>/verify.
import CertificateLookup from './lookup'

export const metadata = { title: 'Verify a certificate | SanX Academy', robots: { index: true, follow: true } }

export default async function VerifyCertificatePage({ params }: { params: Promise<{ orgslug: string }> }) {
  const { orgslug } = await params
  return <CertificateLookup orgslug={orgslug} />
}
