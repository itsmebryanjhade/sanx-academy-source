import { Metadata } from 'next'
import React from 'react'
import ClientAdminLayout from './ClientAdminLayout'
import { Newsreader } from 'next/font/google'

// SanX: the academy loads its heading font from the org theme; the dashboard has no theme, so load it here.
const newsreader = Newsreader({ subsets: ['latin'], display: 'swap', variable: '--lh-font-heading' })

export const metadata: Metadata = {
  title: 'SanX Academy Dashboard',
  robots: { index: false, follow: false },
}

async function DashboardLayout(
  props: {
    children: React.ReactNode
    params: Promise<any>
  }
) {
  const params = await props.params;

  const {
    children
  } = props;

  return (
    <>
      <div className={`contents ${newsreader.variable}`}><ClientAdminLayout
        params={params}>
        {children}
      </ClientAdminLayout></div>
    </>
  )
}

export default DashboardLayout
