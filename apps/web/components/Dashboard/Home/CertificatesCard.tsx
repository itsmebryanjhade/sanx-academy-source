'use client'
// SanX: which courses give a certificate, each linking to its Certification page.
import React from 'react'
import Link from 'next/link'
import { useQueries } from '@tanstack/react-query'
import { Certificate } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { queryKeys } from '@/lib/query/keys'
import { useOrg } from '@components/Contexts/OrgContext'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { getCourseCertifications } from '@services/courses/certifications'
import { Chip, SectionCard } from '@components/Dashboard/Shared/DashKit/DashKit'
import { useHomeCourses } from './homeData'

// shortcut: one request per course, first 8 courses; add a bulk endpoint when the catalog outgrows that.
const MAX_COURSES = 8

export default function CertificatesCard() {
  const { t } = useTranslation()
  const org = useOrg() as any
  const token = (useLHSession() as any)?.data?.tokens?.access_token
  const { data } = useHomeCourses()
  const courses = (data ?? []).slice(0, MAX_COURSES)

  // Same cache entries as the course's Certification page, so a change there shows here.
  const certs = useQueries({
    queries: courses.map((course: any) => ({
      queryKey: queryKeys.certifications.byCourse(course.course_uuid),
      queryFn: () => getCourseCertifications(course.course_uuid, org.id, null, token),
      enabled: !!token && !!org?.id,
      staleTime: 60_000,
    })),
  })

  if (courses.length === 0) return null

  return (
    <SectionCard icon={<Certificate size={18} />} title={t('sanx.dash.certificates', 'Certificates')} bodyClassName="px-2 pt-3 pb-2">
      <ul className="flex flex-col">
        {courses.map((course: any, i: number) => {
          const list = (certs[i].data as any)?.data
          return (
            <li key={course.course_uuid}>
              <Link
                prefetch={false}
                href={`/dash/courses/course/${course.course_uuid.replace('course_', '')}/certification`}
                className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 hover:bg-neutral-50 transition-colors"
              >
                <span dir="auto" title={course.name} className="min-w-0 truncate text-sm font-medium text-neutral-800">{course.name}</span>
                {certs[i].isPending ? (
                  <span aria-hidden className="h-6 w-16 shrink-0 rounded-full bg-neutral-100 animate-pulse" />
                ) : !Array.isArray(list) ? (
                  <Chip className="shrink-0">{t('sanx.dash.cert_unknown', "Couldn't check")}</Chip>
                ) : list.length > 0 ? (
                  <Chip tone="emerald" className="shrink-0">{t('sanx.dash.cert_on', 'On')}</Chip>
                ) : (
                  <Chip tone="amber" className="shrink-0">{t('sanx.dash.cert_off', 'Not set up')}</Chip>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </SectionCard>
  )
}
