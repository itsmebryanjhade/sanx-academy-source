'use client'
// SanX: the lesson player's course outline, the familiar course-platform sidebar
// (Udemy, Coursera, Frontend Masters): modules as numbered groups, every lesson
// with a done / current / to-do mark, and the course progress on top. The module
// with the current lesson opens by itself; the others stay folded so a beginner
// sees one module at a time. Styles: .sx-lo-* in globals.css.

import Link from 'next/link'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { CaretDown, Check, LockSimple, X } from '@phosphor-icons/react'
import { getUriWithOrg } from '@services/config/config'

const clean = (s?: string, prefix = 'activity_') => (s || '').replace(prefix, '')

/** "Module 1: Before You Prompt" → { n: "1", title: "Before You Prompt" } */
export function sxSplitModule(name: string, index: number): { n: string; title: string } {
  const m = /^\s*module\s+(\d+)\s*[:\-–—·.]\s*(.+)$/i.exec(name || '')
  return m ? { n: m[1], title: m[2] } : { n: String(index + 1), title: name }
}

/** "Before You Prompt: Architecture, …" → head "Before You Prompt", rest "Architecture, …" */
export function sxShort(title: string): { head: string; rest: string } {
  const i = (title || '').indexOf(': ')
  return i >= 6 ? { head: title.slice(0, i), rest: title.slice(i + 2) } : { head: title, rest: '' }
}

/** Inside its module, "Module 01 scenario quiz" reads as "Scenario quiz", and "1.1 What AI…" as "What AI…"
 *  (the outline numbers each row itself, so a lesson's own "1.1" would show twice). */
export function sxLessonName(name: string): string {
  const s = (name || '').replace(/^\s*module\s*\d+\s*[:\-–—·]?\s*/i, '').replace(/^\s*\d+\.\d+\s+/, '')
  return s && s !== name ? s.charAt(0).toUpperCase() + s.slice(1) : name
}

/** Where a lesson sits: its module number and its place inside that module. */
export function sxLessonPlace(course: any, activityId: string): { n: string; pos: number; count: number } | null {
  const chapters: any[] = course?.chapters || []
  for (let ci = 0; ci < chapters.length; ci++) {
    const acts: any[] = chapters[ci].activities || []
    const i = acts.findIndex((a) => clean(a.activity_uuid) === clean(activityId))
    if (i >= 0) return { n: sxSplitModule(chapters[ci].name, ci).n, pos: i + 1, count: acts.length }
  }
  return null
}

/** Completed activity ids of this course, from the learner's trail. */
export function useSxDone(course: any, trailData: any): Set<number> {
  return React.useMemo(() => {
    const id = clean(course?.course_uuid, 'course_')
    const run = trailData?.runs?.find((r: any) => clean(r.course?.course_uuid, 'course_') === id)
    return new Set<number>((run?.steps || []).filter((s: any) => s.complete === true).map((s: any) => s.activity_id))
  }, [course, trailData])
}

export default function SanxLessonOutline({
  course,
  currentActivityId,
  orgslug,
  trailData,
  onClose,
  onNavigate,
  staffView = false,
}: {
  /** SanX: admins/editors bypass locks; mark what learners see locked */
  staffView?: boolean
  course: any
  currentActivityId: string
  orgslug: string
  trailData?: any
  /** Shown as a close button (the phone and tablet drawer). */
  onClose?: () => void
  onNavigate?: () => void
}) {
  const { t } = useTranslation()
  const done = useSxDone(course, trailData)
  const chapters: any[] = course?.chapters || []
  const current = clean(currentActivityId)
  const courseId = clean(course?.course_uuid, 'course_')

  const currentChapter = chapters.findIndex((c) => (c.activities || []).some((a: any) => clean(a.activity_uuid) === current))
  const [open, setOpen] = React.useState<Set<number>>(() => new Set([Math.max(0, currentChapter)]))
  // A new lesson in another module opens that module too.
  React.useEffect(() => {
    if (currentChapter >= 0) setOpen((s) => (s.has(currentChapter) ? s : new Set(s).add(currentChapter)))
  }, [currentChapter])

  const total = chapters.reduce((n, c) => n + (c.activities?.length || 0), 0)
  const doneCount = chapters.reduce((n, c) => n + (c.activities || []).filter((a: any) => done.has(a.id)).length, 0)
  const pct = total ? Math.round((doneCount / total) * 100) : 0

  // Keep the current lesson in view inside the outline's own scroll.
  const listRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const box = listRef.current
    const el = box?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!box || !el) return
    const top = el.offsetTop - box.offsetTop
    if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - 48) box.scrollTop = top - box.clientHeight / 3
  }, [current])

  return (
    <nav className="sx-lo" aria-label={t('sanx.course.content', 'Course content')}>
      <div className="sx-lo-head">
        <div className="sx-lo-head-row">
          <p className="sx-lo-title">{t('sanx.course.content', 'Course content')}</p>
          {onClose && (
            <button type="button" className="sx-lo-close" onClick={onClose} aria-label={t('sanx.lesson.close_outline', 'Close course content')}>
              <X size={18} />
            </button>
          )}
        </div>
        <p className="sx-lo-count">{t('sanx.lesson.done_count', { defaultValue: '{{done}} of {{total}} done', done: doneCount, total })}</p>
        <div className="sx-lo-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={t('sanx.lesson.course_progress', 'Course progress')}>
          <span style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="sx-lo-scroll" ref={listRef}>
        <ol className="sx-lo-mods">
          {chapters.map((chapter, ci) => {
            const { n, title } = sxSplitModule(chapter.name, ci)
            const acts: any[] = chapter.activities || []
            const modDone = acts.filter((a) => done.has(a.id)).length
            const isOpen = open.has(ci)
            const panelId = `sx-lo-mod-${ci}`
            return (
              <li key={chapter.id ?? ci} className="sx-lo-mod" data-current={ci === currentChapter ? '' : undefined}>
                <button
                  type="button"
                  className="sx-lo-mod-head"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen((s) => { const next = new Set(s); if (next.has(ci)) next.delete(ci); else next.add(ci); return next })}
                >
                  <span className="sx-lo-mod-text" title={title}>
                    {/* The short name (before the colon) is shown; the rest stays for screen readers */}
                    <span className="sx-lo-mod-title">
                      <span className="sr-only">{t('sanx.course.module_n', { defaultValue: 'Module {{n}}:', n })} </span>
                      {sxShort(title).head}
                      {sxShort(title).rest && <span className="sr-only">: {sxShort(title).rest}</span>}
                    </span>
                    <span className="sx-lo-mod-count" aria-hidden>
                      {acts.length > 0 && modDone === acts.length && <Check size={12} weight="bold" className="sx-lo-mod-check" />}
                      {t('sanx.lesson.module_meta', { defaultValue: 'Module {{n}} · {{done}}/{{total}}', n, done: modDone, total: acts.length })}
                    </span>
                    <span className="sr-only">{t('sanx.lesson.done_count', { defaultValue: '{{done}} of {{total}} done', done: modDone, total: acts.length })}</span>
                  </span>
                  <CaretDown size={14} className="sx-lo-caret" aria-hidden />
                </button>
                {isOpen && (
                  <ol className="sx-lo-lessons" id={panelId}>
                    {acts.map((a, ai) => {
                      const id = clean(a.activity_uuid)
                      const isCurrent = id === current
                      const isDone = done.has(a.id)
                      const isQuiz = a.activity_type === 'TYPE_ASSIGNMENT'
                      const quizLocked = a.is_locked && a.drip_reason === 'quiz'
                      const staffLocked = staffView && !quizLocked && /answers?\s+explained|answer\s+key/i.test(a.name || '') && acts.slice(0, ai).some((x: any) => x.activity_type === 'TYPE_ASSIGNMENT')
                      return (
                        <li key={a.id}>
                          <Link
                            href={getUriWithOrg(orgslug, '') + `/course/${courseId}/activity/${id}`}
                            prefetch={false}
                            className="sx-lo-lesson"
                            aria-current={isCurrent ? 'page' : undefined}
                            data-done={isDone && !isCurrent ? '' : undefined}
                            onClick={onNavigate}
                          >
                            <span className="sx-lo-mark" data-state={isDone ? 'done' : quizLocked ? 'locked' : isCurrent ? 'current' : 'todo'} aria-hidden>
                              {isDone && <Check size={11} weight="bold" />}
                              {!isDone && quizLocked && <LockSimple size={11} weight="bold" />}
                            </span>
                            <span className="sx-lo-text">
                              <span className="sx-lo-name" dir="auto" title={a.name}>
                                <span className="sx-lo-num">{ai + 1}.</span> {sxLessonName(a.name)}
                              </span>
                              {isQuiz && <span className="sx-lo-type">{t('sanx.lesson.quiz', 'Quiz')}</span>}
                              {quizLocked && <span className="sx-lo-type">{t('sanx.lesson.opens_after_quiz', 'Opens when you pass the quiz')}</span>}
                              {staffLocked && (
                                <span className="sx-lo-type sx-lo-staff"><LockSimple size={11} aria-hidden /> {t('sanx.lesson.locked_for_learners', 'Locked for learners until they pass the quiz')}</span>
                              )}
                            </span>
                            {isDone && <span className="sr-only">{t('sanx.lesson.done', '(done)')}</span>}
                          </Link>
                        </li>
                      )
                    })}
                  </ol>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </nav>
  )
}
