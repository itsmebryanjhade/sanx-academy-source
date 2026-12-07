// SanX: a legal page (Terms or Privacy) as a calm reading page in the SanX design system.
import React from 'react'
import { CONTACT_URL, DRAFT, UPDATED, type LegalDoc } from './legal'

export default function SanxLegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <main className="mx-auto w-full max-w-[68ch] px-5 py-14 sm:py-20 text-[var(--sx-ink)]">
      {DRAFT && (
        <p className="mb-8 rounded-[4px] border border-[var(--sx-rule-strong)] px-4 py-3 text-sm text-[var(--sx-muted)]" role="note">
          Draft for review. This page has not been approved yet and may change before SanX Academy launches.
        </p>
      )}
      <h1 className="sx-serif text-4xl sm:text-5xl font-medium tracking-[-0.03em]">{doc.title}</h1>
      <p className="mt-3 text-sm text-[var(--sx-muted)]">Last updated {UPDATED}</p>
      <p className="mt-8 text-[1.0625rem] leading-relaxed">{doc.intro}</p>
      {doc.sections.map((s) => (
        <section key={s.heading} className="mt-10">
          <h2 className="sx-serif text-2xl font-medium tracking-[-0.02em]">{s.heading}</h2>
          {s.items && (
            <ul className="mt-4 list-disc space-y-2 ps-5 leading-relaxed marker:text-[var(--sx-muted)]">
              {s.items.map((i) => <li key={i}>{i}</li>)}
            </ul>
          )}
          {s.paragraphs?.map((p) => <p key={p} className="mt-4 leading-relaxed">{p}</p>)}
        </section>
      ))}
      <p className="mt-12 border-t border-[var(--sx-rule)] pt-6 text-sm text-[var(--sx-muted)]">
        Contact SanX:{' '}
        <a className="underline underline-offset-4 decoration-[var(--sx-rule-strong)] hover:decoration-[var(--sx-signal)]" href={CONTACT_URL}>
          sanx.dev/contact
        </a>
      </p>
    </main>
  )
}
