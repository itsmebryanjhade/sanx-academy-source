// SanX: Privacy Policy (draft; text in components/SanX/Legal/legal.ts)
import SanxLegalPage from '@components/SanX/Legal/SanxLegalPage'
import { PRIVACY } from '@components/SanX/Legal/legal'

export const metadata = { title: 'Privacy Policy | SanX Academy' }

export default function PrivacyPage() {
  return <SanxLegalPage doc={PRIVACY} />
}
