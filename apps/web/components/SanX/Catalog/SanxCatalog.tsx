'use client'
import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Clock, MagnifyingGlass, PlayCircle, Student, X } from '@phosphor-icons/react'
import { getUriWithOrg } from '@services/config/config'
import { getCourseThumbnailMediaDirectory } from '@services/media/media'
import { coursePath } from '@/lib/seo/paths'
import { searchMatchesAny } from '@/lib/search/normalize'
import { CURRICULUM, LIVE, ROUTES, TRACKS, type PlannedCourse, type RouteId } from './catalog'
// SanX: the learner's own progress on the catalog (same data as My learning)
import { useOrg } from '@components/Contexts/OrgContext'
import { useLHSession } from '@components/Contexts/LHSessionContext'
import { useTrail } from '@/hooks/queries/useTrail'
import { summarizeRuns } from '@components/Pages/Trail/trailStats'
import { useNextActivities } from '@components/Pages/Trail/useNextActivity'

/**
 * SanX: the SanX Academy course catalog (/courses), after ADR-001: the place to choose
 * a course. A route chooser ("Where are you starting?"), the courses open now as store
 * cards, and the full handbook curriculum by track (planned courses "In production").
 * Live courses come from LearnHouse's own course query (passed in by courses.tsx).
 */
interface Props {
  orgslug: string
  orgUuid?: string
  courses: any[]
  query: string
  onQuery: (q: string) => void
  adminSlot?: React.ReactNode
}

function courseSlug(c: any): string {
  return String(c?.slug || '')
}

export default function SanxCatalog({ orgslug, orgUuid, courses, query, onQuery, adminSlot }: Props) {
  const { t } = useTranslation()
  const [route, setRoute] = useState<RouteId | null>(null)

  // Where this learner stands in each course: started courses say so and continue
  // at the next lesson; the most recent one gets a "Continue where you left off" row.
  const org = useOrg() as any
  const session = useLHSession() as any
  const signedIn = session?.status === 'authenticated'
  const { data: trail } = useTrail(signedIn ? org?.id : undefined)
  const summaries = useMemo(() => summarizeRuns(trail), [trail])
  const byRecent = useMemo(
    () => [...summaries].sort((a, b) => (b.lastActive?.getTime() ?? 0) - (a.lastActive?.getTime() ?? 0)),
    [summaries]
  )
  const nextByCourse = useNextActivities(byRecent, 4)
  const progressOf = (uuid: string) => summaries.find((x) => x.courseUuid === uuid)
  const continueHref = (uuid: string, fallback: string) => {
    const next = nextByCourse[uuid]
    return next ? getUriWithOrg(orgslug, `/course/${uuid.replace('course_', '')}/activity/${next.activityId}`) : fallback
  }
  const resume = byRecent.find((x) => !x.completed && x.done > 0) || byRecent.find((x) => !x.completed)
  const active = ROUTES.find((r) => r.id === route) || null

  // Live courses: beginners and handbook courses first, then workshops.
  const live = useMemo(() => {
    const known = courses.filter((c) => LIVE[courseSlug(c)])
    const other = courses.filter((c) => !LIVE[courseSlug(c)])
    known.sort((a, b) => (LIVE[courseSlug(a)].number ? 0 : 1) - (LIVE[courseSlug(b)].number ? 0 : 1))
    return [...known, ...other]
  }, [courses])

  const liveShown = live.filter((c) => {
    const meta = LIVE[courseSlug(c)]
    if (active) {
      const inRoute = meta?.number ? active.courses.includes(meta.number) : !!active.workshops && !!meta
      if (!inRoute) return false
    }
    return !query.trim() || searchMatchesAny([c.name, c.description, meta?.line], query)
  })

  const plannedShown = (list: PlannedCourse[]) =>
    list.filter((p) => !query.trim() || searchMatchesAny([p.title, p.outcome], query))

  const routeCourses = active
    ? plannedShown(active.courses.map((n) => CURRICULUM.find((p) => p.number === n)!).filter(Boolean))
    : []
  const nothing = liveShown.length === 0 && (active ? routeCourses.length === 0 : TRACKS.every((tr) => plannedShown(CURRICULUM.filter((p) => p.track === tr.id)).length === 0))

  return (
    <div className="sx-cat">
      <header className="sx-cat-head">
        <div>
          <h1 className="sx-cat-title">{t('sanx.catalog.title', 'Courses')}</h1>
          <p className="sx-cat-lede">
            {t('sanx.catalog.lede', 'Free courses for every starting point. Start one today; the rest of the curriculum is in production.')}
          </p>
        </div>
        <div className="sx-cat-tools">
          <label className="sx-cat-search">
            <MagnifyingGlass size={16} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              placeholder={t('sanx.catalog.search', 'Search courses')}
              aria-label={t('sanx.catalog.search', 'Search courses')}
            />
            {query && (
              <button type="button" onClick={() => onQuery('')} aria-label={t('sanx.catalog.clear', 'Clear search')}>
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </label>
          {adminSlot}
        </div>
      </header>

      <nav className="sx-cat-routes" aria-label={t('sanx.catalog.routes_label', 'Where are you starting?')}>
        <p className="sx-cat-routes-label">{t('sanx.catalog.routes_label', 'Where are you starting?')}</p>
        <div className="sx-cat-chips">
          <button type="button" aria-pressed={!active} onClick={() => setRoute(null)}>{t('sanx.catalog.all', 'All courses')}</button>
          {ROUTES.map((r) => (
            <button key={r.id} type="button" aria-pressed={route === r.id} onClick={() => setRoute(route === r.id ? null : r.id)}>
              {r.label}
            </button>
          ))}
        </div>
      </nav>

      {/* SanX: pick up the most recent course in one click */}
      {resume && !query.trim() && !active && (
        <section className="sx-cat-resume" aria-label={t('sanx.catalog.resume_label', 'Continue where you left off')}>
          <div className="sx-cat-resume-text">
            <p className="sx-cat-resume-kicker">{t('sanx.catalog.resume_label', 'Continue where you left off')}</p>
            <p className="sx-cat-resume-title">{resume.course?.name}</p>
            <p className="sx-cat-resume-next">
              {nextByCourse[resume.courseUuid]?.activity?.name
                ? t('sanx.catalog.resume_next', { defaultValue: 'Next: {{name}}', name: nextByCourse[resume.courseUuid]?.activity?.name })
                : t('sanx.catalog.resume_done', { defaultValue: '{{done}} of {{total}} done', done: resume.done, total: resume.total })}
            </p>
            <span className="sx-cat-progress" aria-hidden><span style={{ width: `${resume.percent}%` }} /></span>
          </div>
          <Link href={continueHref(resume.courseUuid, getUriWithOrg(orgslug, coursePath(resume.course)))} className="sx-cat-resume-btn">
            {t('sanx.catalog.continue', 'Continue')} <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </section>
      )}

      {/* Open now: the live courses as store cards */}
      {liveShown.length > 0 && (
        <section className="sx-cat-section" aria-labelledby="sx-cat-open">
          <h2 id="sx-cat-open" className="sx-cat-h2">{t('sanx.catalog.open_now', 'Open now')}</h2>
          <div className="sx-cat-grid">
            {liveShown.map((c) => {
              const meta = LIVE[courseSlug(c)]
              const thumb = c.thumbnail_image && orgUuid ? getCourseThumbnailMediaDirectory(orgUuid, c.course_uuid, c.thumbnail_image) : null
              const mine = progressOf(c.course_uuid)
              const state = !mine ? 'new' : mine.completed ? 'done' : 'started'
              const href = state === 'started' ? continueHref(c.course_uuid, getUriWithOrg(orgslug, coursePath(c))) : getUriWithOrg(orgslug, coursePath(c))
              return (
                <Link key={c.course_uuid} href={href} className="sx-cat-card" data-state={state}>
                  <span className="sx-cat-thumb">{thumb ? <img src={thumb} alt="" loading="lazy" /> : null}</span>
                  <span className="sx-cat-card-body">
                    <span className="sx-cat-card-title">{c.name}</span>
                    <span className="sx-cat-card-line">{meta?.line || c.description}</span>
                    {meta && (
                      <span className="sx-cat-facts">
                        <span><Student size={15} aria-hidden="true" />{meta.level}</span>
                        <span><PlayCircle size={15} aria-hidden="true" />{meta.lessons}</span>
                      </span>
                    )}
                  </span>
                  {mine && (
                    <span className="sx-cat-mine">
                      <span className="sx-cat-progress" aria-hidden><span style={{ width: `${mine.percent}%` }} /></span>
                      <span className="sx-cat-mine-text">
                        {mine.completed
                          ? t('sanx.catalog.completed', 'Completed')
                          : t('sanx.catalog.mine_done', { defaultValue: '{{done}} of {{total}} done', done: mine.done, total: mine.total })}
                      </span>
                    </span>
                  )}
                  <span className="sx-cat-card-foot">
                    {state === 'new' ? (
                      <>
                        <strong>{t('sanx.catalog.free', 'Free')}</strong>
                        <span>{t('sanx.catalog.view', 'View course')}</span>
                      </>
                    ) : (
                      <>
                        <strong>{state === 'done' ? t('sanx.catalog.completed', 'Completed') : t('sanx.catalog.in_progress', 'In progress')}</strong>
                        <span className="sx-cat-go">{state === 'done' ? t('sanx.catalog.review', 'Review') : t('sanx.catalog.continue', 'Continue')} <ArrowRight size={14} aria-hidden="true" /></span>
                      </>
                    )}
                  </span>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* The curriculum: by route (in order) or by track */}
      <section className="sx-cat-section" aria-labelledby="sx-cat-curriculum">
        <div className="sx-cat-section-head">
          <h2 id="sx-cat-curriculum" className="sx-cat-h2">
            {active ? t('sanx.catalog.route_title', { defaultValue: 'Your route: {{route}}', route: active.label }) : t('sanx.catalog.curriculum', 'The full curriculum')}
          </h2>
          <p>
            {active
              ? t('sanx.catalog.route_line', 'Take these courses in this order. Each one builds on the last.')
              : t('sanx.catalog.curriculum_line', 'Ten courses in three tracks. Planned courses open as their lessons are ready; no dates yet.')}
          </p>
        </div>
        {active ? (
          <ol className="sx-cat-rows" data-route>
            {routeCourses.map((p, i) => <CourseRow key={p.number} p={p} step={i + 1} orgslug={orgslug} />)}
          </ol>
        ) : (
          TRACKS.map((tr) => {
            const list = plannedShown(CURRICULUM.filter((p) => p.track === tr.id))
            if (!list.length) return null
            return (
              <div key={tr.id} className="sx-cat-track">
                <div className="sx-cat-track-head">
                  <h3>{tr.name}</h3>
                  <p>{tr.line}</p>
                </div>
                <ol className="sx-cat-rows">
                  {list.map((p) => <CourseRow key={p.number} p={p} orgslug={orgslug} />)}
                </ol>
              </div>
            )
          })
        )}
      </section>

      {nothing && (
        <p className="sx-cat-empty">
          {t('sanx.catalog.empty', { defaultValue: 'No course matches “{{query}}”. Try another word, or pick a different route.', query })}
        </p>
      )}
    </div>
  )
}

function CourseRow({ p, step, orgslug }: { p: PlannedCourse; step?: number; orgslug: string }) {
  const { t } = useTranslation()
  const live = !!p.slug
  const body = (
    <>
      <span className="sx-cat-row-num" aria-hidden="true">{p.number}</span>
      <span className="sx-cat-row-main">
        <span className="sx-cat-row-title">
          {step ? <span className="sx-cat-row-step">{t('sanx.catalog.step', { defaultValue: 'Step {{n}}', n: step })}</span> : null}
          {p.title}
        </span>
        <span className="sx-cat-row-line">{p.outcome}</span>
        <span className="sx-cat-facts">
          <span><Student size={15} aria-hidden="true" />{p.level}</span>
          <span><Clock size={15} aria-hidden="true" />{t('sanx.catalog.hours', { defaultValue: '{{h}} h', h: p.hours })}</span>
          <span>{t('sanx.catalog.size', { defaultValue: '{{m}} modules, {{l}} lessons', m: p.modules, l: p.lessons })}</span>
        </span>
      </span>
      <span className={live ? 'sx-cat-status sx-cat-status-live' : 'sx-cat-status'}>
        {live ? <>{t('sanx.catalog.open', 'Open now')}<ArrowRight size={13} weight="bold" aria-hidden="true" /></> : t('sanx.catalog.in_production', 'In production')}
      </span>
    </>
  )
  return (
    <li>
      {live ? (
        <Link href={getUriWithOrg(orgslug, `/course/${p.slug}`)} className="sx-cat-row" data-live="">{body}</Link>
      ) : (
        <div className="sx-cat-row">{body}</div>
      )}
    </li>
  )
}
