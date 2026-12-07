/*
 SanX: one number per lesson visit, so a lesson's video autoplays once when the learner
 enters the lesson and never again during that visit (a node view remount, focus mode, a
 re-render). The lesson page calls nextLessonVisit() when the lesson changes; the video
 block asks shouldAutoplayOnce(key). Also remembers, per browser, which videos were
 watched to the end, so coming back doesn't replay a finished video by itself.
*/

let visit = 0
const autoplayed = new Map<string, number>()

export function nextLessonVisit(): number {
  visit += 1
  return visit
}

/** Whether `key` hasn't autoplayed yet in this lesson visit (pure: safe to call during render). */
export function canAutoplay(key: string | undefined): boolean {
  return !!key && autoplayed.get(key) !== visit
}

/** Spend this visit's autoplay for `key` (call from an effect once the player is shown). */
export function markAutoplayed(key: string | undefined): void {
  if (key) autoplayed.set(key, visit)
}

/** Fired on window when a lesson's video plays to the end (the lesson page completes the lesson). */
export const LESSON_VIDEO_ENDED = 'sx:lesson-video-ended'

const DONE_PREFIX = 'sx:video-done:'

export function isVideoFinished(key: string | undefined): boolean {
  if (!key) return false
  try {
    return window.localStorage.getItem(DONE_PREFIX + key) === '1'
  } catch {
    return false
  }
}

export function setVideoFinished(key: string | undefined, done: boolean): void {
  if (!key) return
  try {
    if (done) window.localStorage.setItem(DONE_PREFIX + key, '1')
    else window.localStorage.removeItem(DONE_PREFIX + key)
  } catch {
    /* storage blocked */
  }
}
