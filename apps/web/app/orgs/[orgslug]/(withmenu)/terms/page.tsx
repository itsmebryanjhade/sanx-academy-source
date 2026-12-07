// SanX: Terms of Service (draft; text in components/SanX/Legal/legal.ts)
import SanxLegalPage from '@components/SanX/Legal/SanxLegalPage'
import { TERMS } from '@components/SanX/Legal/legal'

export const metadata = { title: 'Terms of Service | SanX Academy' }

export default function TermsPage() {
  return <SanxLegalPage doc={TERMS} />
}
