'use client'
import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, CheckCircle, PlayCircle, Student } from '@phosphor-icons/react'
import { getUriWithOrg } from '@services/config/config'
import { getCourseThumbnailMediaDirectory } from '@services/media/media'
import { coursePath } from '@/lib/seo/paths'
import { useCourses } from '@/hooks/queries/useCourses'
import type { RunSummary } from '@components/Pages/Trail/trailStats'
import type { NextActivity } from '@components/Pages/Trail/useNextActivity'
import { LIVE } from '@components/SanX/Catalog/catalog'

/**
 * SanX: the learner's home ("My learning", /trail), in the familiar LMS shape (Coursera /
 * Udemy): tabs for In progress, Completed and Explore, and one course card per course with
 * its next lesson, a progress bar and a Continue button. Built on LearnHouse's own trail
 * summaries, next-activity lookup and course list, so progress and links match the app.
 */
interface Props {
  orgslug: string
  orgUuid?: string
  firstName?: string
  summaries: RunSummary[] // most recently active first
  nextByCourse: Record<string, NextActivity | null>
  loading: boolean
  lessonsDone: number
  streak: number
  certificates: number | null
  /** Quiz results and certificates (LearnHouse sections), shown in the Progress tab. */
  achievements?: React.ReactNode
}

type Tab = 'progress' | 'completed' | 'explore' | 'stats'
const pl = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

export default function SanxMyLearning({ orgslug, orgUuid, firstName, summaries, nextByCourse, loading, lessonsDone, streak, certificates, achievements }: Props) {
  const { data: allCourses } = useCourses(orgslug, {})
  const inProgress = summaries.filter((s) => !s.completed)
  const completed = summaries.filter((s) => s.completed)
  const started = new Set(summaries.map((s) => s.courseUuid.replace('course_', '')))
  const explore = (Array.isArray(allCourses) ? allCourses : [])
    .filter((c: any) => !started.has(String(c.course_uuid).replace('course_', '')))
    .sort((a: any, b: any) => (LIVE[a.slug]?.number ? 0 : 1) - (LIVE[b.slug]?.number ? 0 : 1))
  // Open on the tab that has something in it
  const [tab, setTab] = useState<Tab | null>(null)
  const active: Tab = tab ?? (inProgress.length ? 'progress' : completed.length ? 'completed' : 'explore')

  const thumb = (c: any) => (c?.thumbnail_image && orgUuid ? getCourseThumbnailMediaDirectory(orgUuid, c.course_uuid, c.thumbnail_image) : null)
  const courseHref = (c: any) => getUriWithOrg(orgslug, coursePath(c))
  const nextHref = (s: RunSummary) => {
    const next = nextByCourse[s.courseUuid]
    return next ? getUriWithOrg(orgslug, `/course/${s.courseUuid.replace('course_', '')}/activity/${next.activityId}`) : courseHref(s.course)
  }

  const facts = [
    lessonsDone > 0 ? pl(lessonsDone, 'lesson done', 'lessons done') : null,
    streak > 0 ? `${pl(streak, 'day', 'days')} in a row` : null,
    certificates ? pl(certificates, 'certificate', 'certificates') : null,
  ].filter(Boolean) as string[]

  const tabs: { id: Tab; label: string; count: number | null }[] = [
    { id: 'progress', label: 'In progress', count: inProgress.length },
    { id: 'completed', label: 'Completed', count: completed.length },
    { id: 'explore', label: 'Explore', count: explore.length },
    // Achievements live in their own tab so the default view stays just the courses
    { id: 'stats', label: 'Progress', count: null },
  ]

  return (
    <div className="sx-ml">
      <header className="sx-ml-head">
        <h1 className="sx-ml-title">My learning</h1>
        <p className="sx-ml-lede">
          {firstName ? `Welcome back, ${firstName}.` : 'Welcome back.'}
          {facts.length > 0 && <span className="sx-ml-facts"> {facts.join(' · ')}</span>}
        </p>
      </header>

      <div className="sx-ml-tabs" role="tablist" aria-label="My learning">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            type="button"
            role="tab"
            id={`sx-ml-tab-${tb.id}`}
            aria-selected={active === tb.id}
            aria-controls="sx-ml-panel"
            onClick={() => setTab(tb.id)}
          >
            {tb.label}
            {tb.count !== null && <span className="sx-ml-count">{tb.count}</span>}
          </button>
        ))}
      </div>

      <div id="sx-ml-panel" role="tabpanel" aria-labelledby={`sx-ml-tab-${active}`} className="sx-ml-panel">
        {loading ? (
          <div className="sx-ml-grid" aria-busy="true">
            {[0, 1, 2].map((i) => <div key={i} className="sx-ml-skeleton" />)}
          </div>
        ) : active === 'stats' ? (
          <>
            <Progress lessonsDone={lessonsDone} streak={streak} coursesDone={completed.length} certificates={certificates ?? 0} />
            {achievements}
          </>
        ) : active === 'explore' ? (
          explore.length ? (
            <div className="sx-ml-grid">
              {explore.map((c: any) => {
                const meta = LIVE[c.slug]
                return (
                  <Link key={c.course_uuid} href={courseHref(c)} className="sx-ml-card">
                    <span className="sx-ml-thumb">{thumb(c) ? <img src={thumb(c)!} alt="" loading="lazy" /> : null}</span>
                    <span className="sx-ml-card-body">
                      <span className="sx-ml-card-title">{c.name}</span>
                      <span className="sx-ml-card-line">{meta?.line || c.description}</span>
                      {meta && (
                        <span className="sx-cat-facts">
                          <span><Student size={15} aria-hidden="true" />{meta.level}</span>
                          <span><PlayCircle size={15} aria-hidden="true" />{meta.lessons}</span>
                        </span>
                      )}
                    </span>
                    <span className="sx-ml-card-foot">
                      <span className="sx-ml-free">Free</span>
                      <span className="sx-ml-go">Start course <ArrowRight size={14} weight="bold" aria-hidden="true" /></span>
                    </span>
                  </Link>
                )
              })}
            </div>
          ) : (
            <Empty title="You have started every open course." line="New courses open as their lessons are ready." orgslug={orgslug} />
          )
        ) : (active === 'progress' ? inProgress : completed).length ? (
          <div className="sx-ml-grid">
            {(active === 'progress' ? inProgress : completed).map((s) => {
              const next = nextByCourse[s.courseUuid]?.activity?.name
              return (
                <Link key={s.courseUuid} href={s.completed ? courseHref(s.course) : nextHref(s)} className="sx-ml-card">
                  <span className="sx-ml-thumb">{thumb(s.course) ? <img src={thumb(s.course)!} alt="" loading="lazy" /> : null}</span>
                  <span className="sx-ml-card-body">
                    <span className="sx-ml-card-title">{s.course?.name}</span>
                    {!s.completed && next && <span className="sx-ml-next"><span>Next</span> {next}</span>}
                    <span className="sx-ml-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={s.percent} aria-label="Course progress">
                      <span style={{ width: `${s.percent}%` }} />
                    </span>
                    <span className="sx-ml-percent">{s.completed ? 'Completed' : `${s.percent}% complete`}</span>
                  </span>
                  <span className="sx-ml-card-foot">
                    <span className="sx-ml-done">{s.done} of {s.total} done</span>
                    {s.completed
                      ? <span className="sx-ml-go"><CheckCircle size={15} weight="fill" aria-hidden="true" /> Review</span>
                      : <span className="sx-ml-go sx-ml-go-primary">{s.done > 0 ? 'Continue' : 'Start'} <ArrowRight size={14} weight="bold" aria-hidden="true" /></span>}
                  </span>
                </Link>
              )
            })}
          </div>
        ) : active === 'progress' ? (
          <Empty title="No courses in progress." line="Start a course and it will show up here, with your next lesson one click away." orgslug={orgslug} cta />
        ) : (
          <Empty title="No completed courses yet." line="Finish every lesson in a course and it moves here, with your certificate below." orgslug={orgslug} />
        )}
      </div>

    </div>
  )
}

/**
 * "Your progress": honest milestones from the learner's own trail. Reached ones get a
 * terracotta check; only the next one is highlighted, with how close it is, so there is
 * always one achievable target and never a list of what is missing. A new learner sees
 * just their first milestone.
 */
function Progress({ lessonsDone, streak, coursesDone, certificates }: { lessonsDone: number; streak: number; coursesDone: number; certificates: number }) {
  const milestones = [
    { id: 'first', title: 'First lesson', reached: lessonsDone >= 1, togo: 'Finish your first lesson.' },
    { id: 'ten', title: '10 lessons', reached: lessonsDone >= 10, togo: `${Math.max(0, 10 - lessonsDone)} to go.` },
    { id: 'course', title: 'First course finished', reached: coursesDone >= 1, togo: 'Finish every lesson in one course.' },
    { id: 'cert', title: 'First certificate', reached: certificates >= 1, togo: 'Pass the final check of a full course.' },
  ]
  const next = milestones.find((m) => !m.reached) || null
  const started = lessonsDone > 0

  if (!started) {
    return (
      <section className="sx-ml-progress-section" aria-label="Your progress">
        <div className="sx-ml-first">
          <span className="sx-ml-mark" data-next="" aria-hidden="true">1</span>
          <div>
            <p className="sx-ml-first-title">Your first milestone: finish your first lesson.</p>
            <p>Most lessons take a few minutes. Your progress is saved as you go.</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="sx-ml-progress-section" aria-label="Your progress">
      <div className="sx-ml-progress-grid">
        <dl className="sx-ml-stats">
          <div><dt>Lessons done</dt><dd>{lessonsDone}</dd></div>
          <div><dt>Day streak</dt><dd>{streak}</dd></div>
        </dl>
        <ol className="sx-ml-milestones">
          {milestones.map((m, i) => {
            const isNext = next?.id === m.id
            return (
              <li key={m.id} data-reached={m.reached || undefined} data-next={isNext || undefined}>
                <span className="sx-ml-mark" aria-hidden="true">{m.reached ? <CheckCircle size={18} weight="fill" /> : i + 1}</span>
                <span className="sx-ml-milestone-title">{m.title}</span>
                <span className="sx-ml-milestone-note">{m.reached ? 'Reached' : isNext ? `Next: ${m.togo}` : ''}</span>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

function Empty({ title, line, orgslug, cta }: { title: string; line: string; orgslug: string; cta?: boolean }) {
  return (
    <div className="sx-ml-empty">
      <p className="sx-ml-empty-title">{title}</p>
      <p>{line}</p>
      {cta && (
        <div className="sx-ml-actions">
          <Link href={getUriWithOrg(orgslug, '/course/ai-foundations-for-modern-work')} className="sx-btn sx-ml-cta">
            Start with AI Foundations <ArrowRight size={15} weight="bold" aria-hidden="true" />
          </Link>
          <Link href={getUriWithOrg(orgslug, '/courses')} className="sx-ml-link">See all courses</Link>
        </div>
      )}
    </div>
  )
}
