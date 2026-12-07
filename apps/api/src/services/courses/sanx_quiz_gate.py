# SanX: answer-key lessons open once the learner passes the quiz before them.
#
# A lesson whose name says it explains the answers ("Module 01 scenario quiz: answers
# explained", "... answer key") is held back until the reader has passed the nearest quiz
# (TYPE_ASSIGNMENT) above it in the same chapter. "Passed" is the same verdict the grade
# dialog shows (compute_assignment_grade on the graded submission); an ungraded quiz counts
# once it is handed in. A retry resets the submission, so the answers lock again until the
# new attempt passes.
#
# Admins and course editors always see everything (callers let them through first). The
# lesson is locked the same way a drip lock is (content scrubbed, ``is_locked``), with
# ``drip_reason = "quiz"`` so the client can say what opens it.

import re
from typing import Iterable, Optional, Sequence

from sqlalchemy import func
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from src.db.courses.activities import Activity
from src.db.courses.chapter_activities import ChapterActivity
from src.db.users import AnonymousUser
from src.security.auth import resolve_acting_user_id

QUIZ_GATE_REASON = "quiz"
_ANSWER_KEY = re.compile(r"answers?\s+explained|answer\s+key", re.IGNORECASE)
_QUIZ_TYPE = "TYPE_ASSIGNMENT"


def is_answer_key(name: Optional[str]) -> bool:
    return bool(name and _ANSWER_KEY.search(name))


def _type_of(activity) -> str:
    t = getattr(activity, "activity_type", None)
    return getattr(t, "value", t) or ""


def gate_pairs(ordered: Sequence) -> dict[int, int]:
    """Answer-key activity id -> the id of the nearest quiz above it (one chapter, in order)."""
    pairs: dict[int, int] = {}
    last_quiz: Optional[int] = None
    for a in ordered:
        if _type_of(a) == _QUIZ_TYPE:
            last_quiz = a.id
        elif last_quiz is not None and is_answer_key(a.name):
            pairs[a.id] = last_quiz
    return pairs


async def passed_quiz_activity_ids(user_id: int, quiz_activity_ids: Iterable[int], db_session: AsyncSession) -> set[int]:
    """The quiz activities (by activity id) this user has currently passed."""
    from src.db.courses.assignments import (
        Assignment,
        AssignmentTask,
        AssignmentUserSubmission,
        AssignmentUserSubmissionStatus,
    )
    # Local import: the assignments service imports the access gate that imports us.
    from src.services.courses.activities.assignments import compute_assignment_grade

    ids = list(set(quiz_activity_ids))
    if not ids:
        return set()
    assignments = (await db_session.execute(select(Assignment).where(Assignment.activity_id.in_(ids)))).scalars().all()  # type: ignore
    if not assignments:
        return set()
    by_id = {a.id: a for a in assignments}
    subs = (await db_session.execute(
        select(AssignmentUserSubmission).where(
            AssignmentUserSubmission.user_id == user_id,  # type: ignore
            AssignmentUserSubmission.assignment_id.in_(list(by_id)),  # type: ignore
        )
    )).scalars().all()
    max_rows = (await db_session.execute(
        select(AssignmentTask.assignment_id, func.coalesce(func.sum(AssignmentTask.max_grade_value), 0))
        .where(AssignmentTask.assignment_id.in_(list(by_id)))  # type: ignore
        .group_by(AssignmentTask.assignment_id)
    )).all()
    max_by = {row[0]: int(row[1] or 0) for row in max_rows}

    passed: set[int] = set()
    for sub in subs:
        a = by_id.get(sub.assignment_id)
        if a is None:
            continue
        status = getattr(sub.submission_status, "value", sub.submission_status)
        if getattr(a, "ungraded", False):
            if status in (AssignmentUserSubmissionStatus.SUBMITTED.value, AssignmentUserSubmissionStatus.GRADED.value):
                passed.add(a.activity_id)
            continue
        if status != AssignmentUserSubmissionStatus.GRADED.value:
            continue
        verdict = compute_assignment_grade(
            sub.grade, max_by.get(a.id, 0), a.grading_type,
            pass_threshold_percentage=a.pass_threshold_percentage,
        )
        if verdict.get("passed"):
            passed.add(a.activity_id)
    return passed


async def quiz_gate_locks_activity(activity: Activity, chapter_id: int, current_user, db_session: AsyncSession) -> bool:
    """True when ``activity`` is an answer key whose quiz this reader hasn't passed."""
    if not is_answer_key(activity.name):
        return False
    ordered = (await db_session.execute(
        select(Activity)
        .join(ChapterActivity, ChapterActivity.activity_id == Activity.id)  # type: ignore
        .where(ChapterActivity.chapter_id == chapter_id)
        .order_by(ChapterActivity.order)  # type: ignore
    )).scalars().all()
    quiz_id = gate_pairs(ordered).get(activity.id)
    if quiz_id is None:
        return False
    if isinstance(current_user, AnonymousUser):
        return True
    user_id = resolve_acting_user_id(current_user)
    return quiz_id not in await passed_quiz_activity_ids(user_id, [quiz_id], db_session)


async def apply_quiz_gate_to_chapters(chapters: Sequence, current_user, db_session: AsyncSession) -> None:
    """Course tree: mark answer keys locked until their quiz is passed (caller lets admins/editors through)."""
    pairs: dict[int, int] = {}
    for chapter in chapters:
        pairs.update(gate_pairs(chapter.activities))
    if not pairs:
        return
    passed: set[int] = set()
    if not isinstance(current_user, AnonymousUser):
        passed = await passed_quiz_activity_ids(resolve_acting_user_id(current_user), pairs.values(), db_session)
    for chapter in chapters:
        for activity in chapter.activities:
            quiz_id = pairs.get(activity.id)
            if quiz_id is None or quiz_id in passed or activity.is_locked:
                continue
            activity.is_locked = True
            activity.drip_reason = QUIZ_GATE_REASON
            activity.content = {}
            activity.details = None
