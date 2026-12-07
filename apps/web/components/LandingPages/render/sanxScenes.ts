/**
 * SanX: scroll scenes for the SanX Academy home page, after sanx.dev's motion
 * (frontend/components/site-scroll.tsx and home/process-scene.tsx):
 *
 *  · Scroll rail: a 2px terracotta line across the top that tracks reading progress.
 *  · Course path: while the visitor scrolls through the steps list (#sx-steps), the
 *    current step is marked, the route on the plate (#sx-plate, art-course-path.svg)
 *    draws itself, its stops light up, and the caption (#sx-phase, #sx-count, #sx-bar)
 *    follows along.
 *
 * Opt-in by content: each scene only runs when its anchors exist on the page, so other
 * landing pages are untouched. Public mode only. Under prefers-reduced-motion nothing
 * runs and the page keeps its finished, static state.
 */

const STEP_LINE = 0.55 // a step is "current" when it crosses 55% of the viewport height

function clamp(n: number, lo = 0, hi = 1) {
  return Math.min(hi, Math.max(lo, n))
}

function mountRail(): () => void {
  const rail = document.createElement('div')
  rail.className = 'sx-scroll-rail'
  rail.setAttribute('aria-hidden', 'true')
  document.body.appendChild(rail)
  let frame = 0
  const update = () => {
    frame = 0
    const max = document.documentElement.scrollHeight - window.innerHeight
    rail.style.transform = `scaleX(${max > 0 ? clamp(window.scrollY / max) : 0})`
  }
  const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
  update()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  return () => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    if (frame) cancelAnimationFrame(frame)
    rail.remove()
  }
}

/** Swap the plate's <img> for the same SVG inline, so its route and stops can move. */
async function inlinePlate(plate: HTMLElement): Promise<SVGSVGElement | null> {
  const img = plate.querySelector('img')
  if (!img?.src) return null
  const res = await fetch(img.src)
  if (!res.ok) return null
  const parsed = new DOMParser().parseFromString(await res.text(), 'image/svg+xml')
  const svg = parsed.documentElement
  if (!(svg instanceof SVGSVGElement) || parsed.querySelector('parsererror')) return null
  const node = document.importNode(svg, true) as SVGSVGElement
  node.removeAttribute('width')
  node.removeAttribute('height')
  node.setAttribute('class', `${img.className} sx-plate-svg`)
  img.replaceWith(node)
  return node
}

function mountCoursePath(root: HTMLElement): () => void {
  const steps = root.querySelector<HTMLElement>('#sx-steps')
  const plate = root.querySelector<HTMLElement>('#sx-plate')
  if (!steps || !plate) return () => {}
  const rows = Array.from(steps.children).filter((el) => el.classList.contains('lhp-container')) as HTMLElement[]
  if (!rows.length) return () => {}
  const titles = rows.map((row) => (row.children[1]?.children[0]?.textContent || '').trim())
  const phase = root.querySelector<HTMLElement>('#sx-phase')
  const count = root.querySelector<HTMLElement>('#sx-count')
  const bar = root.querySelector<HTMLElement>('#sx-bar')
  const restingPhase = phase?.textContent || ''
  const restingCount = count?.textContent || ''
  const total = String(rows.length).padStart(2, '0')

  let svg: SVGSVGElement | null = null
  let cancelled = false
  let frame = 0
  let current = -1

  const update = () => {
    frame = 0
    const box = steps.getBoundingClientRect()
    const line = window.innerHeight * STEP_LINE
    const progress = clamp((line - box.top) / box.height)
    const step = Math.min(Math.floor(progress * rows.length), rows.length - 1)
    if (step !== current) {
      current = step
      rows.forEach((row, i) => row.toggleAttribute('data-sx-active', i === step))
      if (phase) {
        phase.textContent = titles[step] || restingPhase
        phase.classList.remove('sx-phase-in')
        void phase.offsetWidth // restart the caption's settle animation
        phase.classList.add('sx-phase-in')
      }
      if (count) count.textContent = `${String(step + 1).padStart(2, '0')} / ${total}`
      svg?.querySelectorAll<SVGGElement>('.sx-stop').forEach((stop) => {
        const i = Number(stop.dataset.i)
        stop.toggleAttribute('data-reached', i <= step)
        stop.toggleAttribute('data-current', i === step)
      })
    }
    if (bar) bar.style.transform = `scaleX(${progress})`
    const route = svg?.querySelector<SVGPathElement>('.sx-route')
    if (route) route.style.strokeDashoffset = String(0.96 * (1 - clamp(progress / 0.93)))
  }
  const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }

  plate.setAttribute('data-sx-live', '')
  inlinePlate(plate)
    .then((node) => {
      if (cancelled) return
      svg = node
      current = -1
      update()
    })
    .catch(() => {})
  update()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  return () => {
    cancelled = true
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    if (frame) cancelAnimationFrame(frame)
    rows.forEach((row) => row.removeAttribute('data-sx-active'))
    plate.removeAttribute('data-sx-live')
    if (phase) phase.textContent = restingPhase
    if (count) count.textContent = restingCount
    if (bar) bar.style.transform = ''
  }
}

/** Mounts the scenes this page's content asks for; returns their cleanup. */
export function mountSanxScenes(root: HTMLElement): () => void {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return () => {}
  const isSanxHome = !!root.querySelector('#sx-steps, #how-it-works')
  if (!isSanxHome) return () => {}
  const cleanups = [mountRail(), mountCoursePath(root)]
  return () => cleanups.forEach((fn) => fn())
}
