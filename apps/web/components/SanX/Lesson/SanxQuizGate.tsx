'use client'
// SanX: shown instead of an answer-key lesson until the learner passes the quiz before it
// (the server rule is apps/api/src/services/courses/sanx_quiz_gate.py, drip_reason "quiz").
// Encouraging, not a wall: it says why, and the one action goes straight to the quiz.

import Link from 'next/link'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { LockSimple } from '@phosphor-icons/react'
import { getUriWithOrg } from '@services/config/config'

const clean = (s?: string, p = 'activity_') => (s || '').replace(p, '')

/** Same naming rule as the server (sanx_quiz_gate.py): lessons that explain a quiz's answers. */
export const sxIsAnswerKey = (name?: string) => /answers?\s+explained|answer\s+key/i.test(name || '')

/** The nearest quiz above this lesson in its chapter. */
export function sxGateQuiz(course: any, activityId: string): any | null {
  for (const ch of course?.chapters || []) {
    const acts: any[] = ch.activities || []
    const i = acts.findIndex((a) => clean(a.activity_uuid) === clean(activityId))
    if (i < 0) continue
    for (let j = i - 1; j >= 0; j--) if (acts[j].activity_type === 'TYPE_ASSIGNMENT') return acts[j]
    return null
  }
  return null
}

export default function SanxQuizGate({ course, activityId, orgslug, courseHref, name }: {
  course: any
  activityId: string
  orgslug: string
  courseHref: string
  name: string
}) {
  const { t } = useTranslation()
  const quiz = sxGateQuiz(course, activityId)
  const quizHref = quiz
    ? getUriWithOrg(orgslug, '') + `/course/${clean(course?.course_uuid, 'course_')}/activity/${clean(quiz.activity_uuid)}`
    : courseHref
  return (
    <div className="sx-gate">
      <div className="sx-gate-card">
        <span className="sx-gate-mark" aria-hidden><LockSimple size={22} /></span>
        <p className="sx-gate-name">{name}</p>
        <h1 className="sx-gate-title">{t('sanx.gate.title', 'Pass the quiz to see the answers')}</h1>
        <p className="sx-gate-text">
          {t('sanx.gate.body', 'This lesson walks through every answer. It opens once you pass the quiz, so you get to try it on your own first.')}
        </p>
        <div className="sx-gate-actions">
          <Link href={courseHref} className="sx-dialog-link">{t('course.back_to_course', 'Back to course')}</Link>
          <Link href={quizHref} className="sx-dialog-btn">
            {t('sanx.gate.go', 'Take the quiz')}
          </Link>
        </div>
      </div>
    </div>
  )
}
