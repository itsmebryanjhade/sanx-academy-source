'use client'
// SanX: certificate lookup form. The ID is the one printed on the certificate.
import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { getUriWithOrg } from '@services/config/config'

// Accepts the bare ID or a pasted verification link.
function extractId(input: string): string {
  const v = input.trim()
  const fromLink = v.match(/certificates\/([^/?#\s]+)\/verify/)
  return (fromLink ? fromLink[1] : v).replace(/[^A-Za-z0-9_-]/g, '')
}

export default function CertificateLookup({ orgslug }: { orgslug: string }) {
  const { t } = useTranslation()
  const router = useRouter()
  const [value, setValue] = useState('')
  const [error, setError] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const id = extractId(value)
    if (!id) return setError(true)
    router.push(getUriWithOrg(orgslug, `/certificates/${encodeURIComponent(id)}/verify`))
  }

  return (
    <main className="mx-auto w-full max-w-xl px-5 py-16 sm:py-24">
      <h1 className="font-[family-name:var(--lh-font-heading)] text-4xl sm:text-5xl tracking-tight text-gray-900 dark:text-white">
        {t('sanx.verify.title')}
      </h1>
      <p className="mt-4 text-base text-gray-600 dark:text-gray-300">{t('sanx.verify.lede')}</p>
      <form onSubmit={submit} className="mt-8 flex flex-col gap-3 sm:flex-row" noValidate>
        <label htmlFor="certificate-id" className="sr-only">{t('sanx.verify.label')}</label>
        <input
          id="certificate-id"
          value={value}
          onChange={(e) => { setValue(e.target.value); setError(false) }}
          placeholder={t('sanx.verify.placeholder')}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={error}
          aria-describedby={error ? 'certificate-id-error' : undefined}
          className="min-w-0 flex-1 rounded-[4px] border border-gray-300 bg-white px-3 py-2.5 font-mono text-sm text-gray-900 outline-none focus:border-gray-900 focus:ring-2 focus:ring-[#a84f35]/30 dark:border-white/15 dark:bg-white/5 dark:text-white dark:focus:border-white"
        />
        <button
          type="submit"
          className="rounded-[4px] bg-[#141413] px-5 py-2.5 text-sm font-semibold text-[#faf9f5] hover:bg-black dark:bg-[#f3f0e8] dark:text-[#141413] dark:hover:bg-white"
        >
          {t('sanx.verify.submit')}
        </button>
      </form>
      {error && <p id="certificate-id-error" className="mt-2 text-sm text-[#a84f35]">{t('sanx.verify.empty')}</p>}
      <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">{t('sanx.verify.hint')}</p>
    </main>
  )
}
