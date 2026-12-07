import { redirect } from 'next/navigation'

// SanX: the LearnHouse landing hub (DevelopersHome) is hidden; Developers opens on API Access.
export default function DevelopersIndex() {
  redirect('/dash/developers/api')
}
