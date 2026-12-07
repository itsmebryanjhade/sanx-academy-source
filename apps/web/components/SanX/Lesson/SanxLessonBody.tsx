'use client'
// SanX: the watch-page layout for a lesson page (TYPE_DYNAMIC canvas), shaped like Coursera:
// the video first, the title and the lesson under it, and on laptops a slim tool rail on the
// right (Overview · Transcript · Notes · Resources) that opens a side panel beside the video.
// The panel can be resized with its handle (drag, or the arrow keys), so the learner decides
// how much room the video gets; the width is remembered. On phones the same parts are tabs
// under the video. The stored lesson is not changed: its document is split for display only.
// Styles: .sx-watch-* in globals.css.

import React, { Suspense, lazy } from 'react'
import { useTranslation } from 'react-i18next'
import { useMediaQuery } from 'usehooks-ts'
import { BookOpenText, ClosedCaptioning, NotePencil, Paperclip, X } from '@phosphor-icons/react'
import { closeNotes, openNotes, useNotesState } from '@/lib/notes/notesBus'

const NotesPanel = lazy(() => import('@components/Objects/Activities/Notes/NotesPanel'))

type Doc = { type: 'doc'; content: any[] }
export type SanxLessonParts = { video: Doc | null; overview: Doc; transcript: Doc | null; sources: Doc | null }

const textOf = (node: any): string =>
  node?.text ?? (Array.isArray(node?.content) ? node.content.map(textOf).join('') : '')

const TRANSCRIPT = /transcript/i
const SOURCES = /^\s*(sources|references|resources|further reading)\s*$/i

/** Splits a lesson document: the video near the top, the transcript and sources sections, the rest. */
export function splitSanxLesson(raw: any): SanxLessonParts | null {
  let doc: any = raw
  try { doc = typeof raw === 'string' ? JSON.parse(raw) : raw } catch { return null }
  const nodes: any[] = Array.isArray(doc?.content) ? doc.content : []
  if (!nodes.length) return null

  const vi = nodes.findIndex((n, i) => i <= 2 && n?.type === 'blockVideo')
  const video = vi >= 0 ? nodes[vi] : null
  const rest = vi >= 0 ? nodes.filter((_, i) => i !== vi) : nodes

  const buckets: Record<'overview' | 'transcript' | 'sources', any[]> = { overview: [], transcript: [], sources: [] }
  let bucket: keyof typeof buckets = 'overview'
  for (const n of rest) {
    if (n?.type === 'heading' && (n.attrs?.level ?? 1) <= 2) {
      const title = textOf(n)
      if (TRANSCRIPT.test(title)) { bucket = 'transcript'; continue }
      if (SOURCES.test(title)) { bucket = 'sources'; continue }
      bucket = 'overview'
    }
    buckets[bucket].push(n)
  }
  if (!video && !buckets.transcript.length && !buckets.sources.length) return null
  const asDoc = (c: any[]): Doc => ({ ...doc, type: 'doc', content: c })
  return {
    video: video ? asDoc([video]) : null,
    overview: asDoc(buckets.overview),
    transcript: buckets.transcript.length ? asDoc(buckets.transcript) : null,
    sources: buckets.sources.length ? asDoc(buckets.sources) : null,
  }
}

type Tool = 'overview' | 'transcript' | 'notes' | 'sources'
const W_KEY = 'sx:lesson-panel-w'
const W_DEFAULT = 400
const W_MIN = 300

export default function SanxLessonBody({
  parts,
  activity,
  courseUuid,
  orgUuid,
  title,
  Canva,
}: {
  parts: SanxLessonParts
  activity: any
  courseUuid?: string
  orgUuid?: string
  /** The lesson title row, shown under the video. */
  title: React.ReactNode
  Canva: React.ComponentType<any>
}) {
  const { t } = useTranslation()
  // Read the screen size on the first client render and show nothing before that, so the
  // video mounts once in the right layout (its one-time autoplay isn't spent on a layout
  // that is about to be replaced).
  const wide = useMediaQuery('(min-width: 1024px)', { initializeWithValue: true })
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => { setMounted(true) }, [])
  const { open: notesOpen } = useNotesState()

  const has = (d: Doc | null) => !!d && d.content.length > 0
  const tools = ([
    { key: 'overview', label: t('sanx.lesson.tab_overview', 'Overview'), Icon: BookOpenText, show: has(parts.overview) },
    { key: 'transcript', label: t('sanx.lesson.tab_transcript', 'Transcript'), Icon: ClosedCaptioning, show: has(parts.transcript) },
    { key: 'notes', label: t('notes.button', 'Notes'), Icon: NotePencil, show: true },
    { key: 'sources', label: t('sanx.lesson.tab_resources', 'Resources'), Icon: Paperclip, show: has(parts.sources) },
  ] as { key: Tool; label: string; Icon: any; show: boolean }[]).filter((x) => x.show)
  // Laptops: the rail holds what you use while watching (Transcript, Notes); what you read
  // (Overview, Resources) sits under the video as tabs.
  const railTools = tools.filter((x) => x.key === 'transcript' || x.key === 'notes')
  const readTabs = tools.filter((x) => x.key === 'overview' || x.key === 'sources') as { key: Exclude<Tool, 'notes'>; label: string }[]

  // The side panel (laptops). Notes follow the shared notes switch, so the N key, "Add to
  // notes" on a selection and the video's note button all open it here.
  const [panel, setPanel] = React.useState<'transcript' | null>(null)
  const current: Tool | null = notesOpen ? 'notes' : panel
  const pick = (k: Tool) => {
    if (k === current) { close(); return }
    if (k === 'notes') { setPanel(null); openNotes() } else if (k === 'transcript') { closeNotes(); setPanel(k) }
  }
  const close = () => { closeNotes(); setPanel(null) }
  React.useEffect(() => { setPanel(null) }, [activity?.activity_uuid])

  // Phones: tabs under the video (notes keep their own sheet).
  const [tab, setTab] = React.useState<Exclude<Tool, 'notes'>>('overview')
  React.useEffect(() => { setTab('overview') }, [activity?.activity_uuid])

  // Panel width: drag the handle or use the arrow keys; remembered per browser.
  const [w, setW] = React.useState(W_DEFAULT)
  const rootRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    try { const v = Number(localStorage.getItem(W_KEY)); if (v >= W_MIN) setW(v) } catch { /* private mode */ }
  }, [])
  const maxW = () => Math.max(W_MIN, Math.min(760, (rootRef.current?.clientWidth || 1200) * 0.6))
  const commit = (v: number) => {
    const next = Math.round(Math.min(maxW(), Math.max(W_MIN, v)))
    setW(next)
    try { localStorage.setItem(W_KEY, String(next)) } catch { /* private mode */ }
  }
  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    const handle = e.currentTarget
    handle.setPointerCapture(e.pointerId)
    const startX = e.clientX
    const startW = w
    const rtl = document.documentElement.dir === 'rtl'
    document.body.classList.add('sx-resizing')
    const move = (ev: PointerEvent) => commit(startW + (rtl ? ev.clientX - startX : startX - ev.clientX))
    const up = () => {
      document.body.classList.remove('sx-resizing')
      handle.removeEventListener('pointermove', move)
      handle.removeEventListener('pointerup', up)
      handle.removeEventListener('pointercancel', up)
    }
    handle.addEventListener('pointermove', move)
    handle.addEventListener('pointerup', up)
    handle.addEventListener('pointercancel', up)
  }
  const onHandleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); commit(w + 32) }
    else if (e.key === 'ArrowRight') { e.preventDefault(); commit(w - 32) }
    else if (e.key === 'Home') { e.preventDefault(); commit(W_DEFAULT) }
  }

  const doc = (k: Exclude<Tool, 'notes'>) => (k === 'overview' ? parts.overview : k === 'transcript' ? parts.transcript : parts.sources)
  const canva = (k: Exclude<Tool, 'notes'>, inPanel: boolean) => (
    <div className="sx-watch-doc" data-panel={k}>
      <Canva content={doc(k)} activity={activity} courseUuid={courseUuid} orgUuid={orgUuid} hideTableOfContents={inPanel || k !== 'overview'} />
    </div>
  )

  if (!mounted) return <div className="sx-watch" aria-busy="true" />

  const video = parts.video && (
    <div className="sx-watch-stage">
      <div className="sx-watch-player">
        <Canva content={parts.video} activity={activity} courseUuid={courseUuid} orgUuid={orgUuid} hideTableOfContents theme="dark" />
      </div>
    </div>
  )

  if (!wide) {
    const phoneTabs = tools.filter((x) => x.key !== 'notes') as { key: Exclude<Tool, 'notes'>; label: string }[]
    return (
      <div className="sx-watch">
        {video}
        <div className="sx-watch-title">{title}</div>
        {phoneTabs.length > 1 && (
          <div className="sx-watch-tabs" role="tablist" aria-label={t('sanx.lesson.tabs', 'Lesson')}>
            {phoneTabs.map((x) => (
              <button key={x.key} type="button" role="tab" aria-selected={tab === x.key} className="sx-watch-tab" onClick={() => setTab(x.key)}>
                {x.label}
              </button>
            ))}
          </div>
        )}
        {phoneTabs.map((x) => (
          <div key={x.key} role="tabpanel" hidden={tab !== x.key} className="sx-watch-panel" data-panel={x.key}>
            {canva(x.key, false)}
          </div>
        ))}
      </div>
    )
  }

  const panelTool = railTools.find((x) => x.key === current)
  return (
    <div className="sx-watch" data-wide="" data-panel-open={current ? '' : undefined} ref={rootRef} style={{ ['--sx-panel-w' as any]: `${w}px` }}>
      <div className="sx-watch-main">
        {video}
        <div className="sx-watch-title">{title}</div>
        {readTabs.length > 1 && (
          <div className="sx-watch-tabs" role="tablist" aria-label={t('sanx.lesson.tabs', 'Lesson')}>
            {readTabs.map((x) => (
              <button key={x.key} type="button" role="tab" aria-selected={tab === x.key} className="sx-watch-tab" onClick={() => setTab(x.key)}>
                {x.label}
              </button>
            ))}
          </div>
        )}
        {readTabs.map((x) => (
          <div key={x.key} role={readTabs.length > 1 ? 'tabpanel' : undefined} hidden={readTabs.length > 1 && tab !== x.key} className="sx-watch-panel" data-panel={x.key}>
            {canva(x.key, false)}
          </div>
        ))}
      </div>

      {current && panelTool && (
        <div className="sx-watch-side">
          <div
            className="sx-watch-handle"
            role="separator"
            aria-orientation="vertical"
            aria-label={t('sanx.lesson.resize', 'Resize the panel')}
            aria-valuemin={W_MIN}
            aria-valuemax={760}
            aria-valuenow={w}
            tabIndex={0}
            onPointerDown={startDrag}
            onKeyDown={onHandleKey}
            onDoubleClick={() => commit(W_DEFAULT)}
            title={t('sanx.lesson.resize_hint', 'Drag to resize · double-click to reset')}
          />
          <section className="sx-watch-sheet" aria-label={panelTool.label}>
            <header className="sx-watch-sheet-head">
              <h2 className="sx-watch-sheet-title">{panelTool.label}</h2>
              <button type="button" className="sx-watch-close" onClick={close} aria-label={t('sanx.lesson.close_panel', 'Close panel')}>
                <X size={18} />
              </button>
            </header>
            <div className="sx-watch-sheet-body">
              {current === 'notes' ? (
                <Suspense fallback={<div className="h-full animate-pulse" />}>
                  <NotesPanel activity={activity} variant="side" />
                </Suspense>
              ) : (
                canva(current, true)
              )}
            </div>
          </section>
        </div>
      )}

      <nav className="sx-watch-rail" aria-label={t('sanx.lesson.tools', 'Lesson tools')}>
        {railTools.map(({ key, label, Icon }) => (
          <button key={key} type="button" className="sx-watch-tool" aria-pressed={current === key} onClick={() => pick(key)}>
            <Icon size={20} weight={current === key ? 'fill' : 'regular'} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
