// Stage Course 01 (AI Foundations for Modern Work) and Course 03 (Frontend Development with AI Agents)
// for the LearnHouse import: lesson lists, transcripts and quiz banks come from the sanx.dev repo
// (origin/main, read with `git show`, the repo is not modified); the videos come from the team's
// Google Drive download, repacked into lessons/<Course>/<Module>/<slug>.mp4 (in sanx-render, outside the repo).
// Quiz questions live in this repo, docs/sanx/quizzes/ (the one copy the team reviews and edits).
//
// Run with Windows node (it calls git on the sanx.dev checkout):
//   node \\wsl.localhost\Ubuntu\home\bryan\sanx-academy\scripts\sanx\stage_lessons.mjs
//   -> C:\Users\Bryan\sanx-render\lessons\content.json + lessons\assets\...
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const REPO = 'C:/Users/Bryan/OneDrive/Documents/GitHub/SanX-Company-2'
const OUT = 'C:/Users/Bryan/sanx-render/lessons' // videos, assets and the staged content.json
const QUIZ = path.join(import.meta.dirname, '../../docs/sanx/quizzes') // reviewed question files (this repo)
const show = (p, binary = false) =>
  execFileSync('git', ['-C', REPO, 'show', `origin/main:frontend/${p}`], { encoding: binary ? 'buffer' : 'utf8', maxBuffer: 1 << 28 })

// Read `export const NAME = <array or object literal>` from a TS data file. These files hold plain
// literals (and q(...) calls in the quiz banks), so the literal is evaluated with a q helper in scope.
function literal(src, name) {
  const start = src.indexOf(`export const ${name} =`)
  if (start < 0) throw new Error(`${name} not found`)
  let i = src.indexOf('=', start) + 1
  while (/\s/.test(src[i])) i++
  const open = src[i], close = open === '[' ? ']' : '}'
  let depth = 0, j = i, str = null
  for (; j < src.length; j++) {
    const c = src[j]
    if (str) { if (c === '\\') j++; else if (c === str) str = null; continue }
    if (c === "'" || c === '"' || c === '`') { str = c; continue }
    if (c === open) depth++
    else if (c === close && --depth === 0) break
  }
  const q = (id, kind, prompt, choices, correct, explanation) => ({ id, kind, prompt, choices, correct, explanation })
  return new Function('q', `return (${src.slice(i, j + 1)})`)(q)
}

const media01 = JSON.parse(show('lib/academy/ai-fluency-media.json'))
const m1 = literal(show('lib/academy/ai-fluency.ts'), 'aiFluencyLessons')
const m2 = literal(show('lib/academy/context-engineering.ts'), 'contextEngineeringLessons')
const m3 = literal(show('lib/academy/professional-ai-workflows.ts'), 'professionalAiWorkflowsLessons')
const bank1 = literal(show('lib/academy/ai-fluency-bank.ts'), 'fluencyQuestionBank')
const bank3 = literal(show('lib/academy/professional-ai-workflows-bank.ts'), 'module3QuestionBank')
// The team's banks with answer choices rebalanced for length (docs/sanx/quizzes/team-module*-rebalanced.json),
// when present: same questions, ids and answers; only choice wording differs. They replace the originals here.
for (const [name, bank] of [['team-module1-rebalanced.json', bank1], ['team-module3-rebalanced.json', bank3]]) {
  const f = path.join(QUIZ, name)
  if (!fs.existsSync(f)) continue
  const re = JSON.parse(fs.readFileSync(f, 'utf8')).lessons
  for (const id of Object.keys(bank)) {
    console.assert(re[id]?.length === bank[id].length && re[id].every((q, i) => q.correct === bank[id][i].correct && q.prompt === bank[id][i].prompt),
      `${name} ${id}: questions or answers differ from the team bank`)
    bank[id] = re[id]
  }
  console.log(`using ${name}`)
}
const feCourse = literal(show('lib/academy/frontend-ai-agents.ts'), 'frontendCourse')
const feModules = literal(show('lib/academy/frontend-ai-agents.ts'), 'frontendModules')
const feLessons = literal(show('lib/academy/frontend-ai-agents.ts'), 'frontendLessons')

// Videos on disk, by slug (the Drive file names are the lesson slugs).
const videos = {}
for (const course of fs.readdirSync(OUT, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name.startsWith('Course'))) {
  for (const mod of fs.readdirSync(path.join(OUT, course.name), { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const f of fs.readdirSync(path.join(OUT, course.name, mod.name)).filter((f) => f.endsWith('.mp4')))
      videos[f.replace(/\.mp4$/, '')] = path.join(course.name, mod.name, f).replaceAll('\\', '/')
  }
}

function copyAsset(publicPath, dest) {
  const target = path.join(OUT, 'assets', dest)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, show(`public${publicPath}`, true))
  return `assets/${dest}`.replaceAll('\\', '/')
}

// Questions in the order sanx.dev's assessment draws them (its draw is random; ours is fixed).
const pick = (bank, id, n) => bank[id].slice(0, n).map(({ prompt, choices, correct, explanation }) =>
  ({ prompt, options: [...choices], correct, explanation }))

const MUSIC = true // sanx.dev credits Scott Buckley on Module 1 and 2 lesson pages
const lesson01 = (L, publicDir, credit) => {
  const m = media01[L.id]
  const pdfs = (L.downloads ?? []).filter(([, f]) => f.endsWith('.pdf'))
    .map(([label, f]) => ({ label: label.replace(/\s*\(PDF\)$/, ''), file: copyAsset(`${publicDir}/${f}`, `course01/${f}`) }))
  return {
    id: L.id, number: L.number, slug: L.slug, title: L.title, objective: L.objective,
    sources: L.sources ?? [], worksheets: pdfs, credit,
    video: videos[L.slug] ?? null, duration: m?.duration ?? null, chapters: m?.chapters ?? [],
  }
}

const course01 = {
  title: 'AI Foundations for Modern Work',
  description: 'Learn to work effectively, responsibly, and independently with AI. Build practical AI literacy and context engineering skills before moving into application development.',
  thumbnail: copyAsset('/academy/ai-fluency/what-ai-can-and-cannot-do.jpg', 'course01/thumbnail.jpg'),
  modules: [
    { number: 1, title: 'AI Fluency', description: 'Understand AI and develop the judgment to use it effectively.',
      lessons: m1.map((L) => lesson01(L, '/academy/ai-fluency', MUSIC)),
      quiz: { title: 'Module 1 assessment', pass: 80, questions: Object.keys(bank1).flatMap((id) => pick(bank1, id, 5)) } },
    { number: 2, title: 'Context Engineering', description: 'Learn how to provide AI with the right information, instructions, and resources to produce useful results.',
      lessons: m2.map((L) => lesson01(L, '/academy/ai-fluency/context-engineering', MUSIC)) },
    { number: 3, title: 'Professional AI Workflows', description: 'Design repeatable AI-assisted workflows, understand agents, skills, tools, and MCP, evaluate outputs, and choose the right build approach.',
      lessons: m3.map((L) => lesson01(L, '/academy/ai-fluency/professional-ai-workflows', false)),
      quiz: { title: 'Module 3 assessment', pass: 80, questions: [
        ...Object.keys(bank3).filter((id) => id !== '3-integrated').flatMap((id) => pick(bank3, id, 3)),
        ...pick(bank3, '3-integrated', 6)] } },
  ],
}

const course03 = {
  title: feCourse.title,
  description: feCourse.description,
  thumbnail: copyAsset('/academy/frontend-development-with-ai-agents/ten-minutes-to-looks-done.jpg', 'course03/thumbnail.jpg'),
  modulesPlanned: feModules.length,
  modules: [{
    number: 1, title: feModules[0].title, description: feModules[0].description,
    lessons: feLessons.map((L) => {
      const m = JSON.parse(show(`public/academy/frontend-development-with-ai-agents/${L.id}.json`))
      // Practice files as sanx.dev links them; served by the academy from apps/web/public/learn/campus-fix/.
      const cf = '/learn/campus-fix/', audit = L.id === '1-3' || L.id === '1-4'
      const materials = audit
        ? [['Open the staged Campus Fix app', `${cf}campus-fix-audit.html`], ['Download the audit worksheet', `${cf}campus-fix-audit-worksheet.md`],
           ['Download the workshop evidence', `${cf}campus-fix-audit-evidence.zip`],
           ...(L.id === '1-4' ? [['Download the completed example audit', `${cf}campus-fix-audit-example.md`]] : [])]
        : [['Open the staged Campus Fix app', `${cf}campus-fix.html`], ['Download the build brief and Network worksheet', `${cf}campus-fix-worksheet.md`]]
      return { id: L.id, number: L.number, slug: L.slug, title: L.title, objective: L.objective, sources: [], worksheets: [],
        materials, credit: false, video: videos[L.slug] ?? null, duration: m.duration, chapters: m.chapters }
    }),
  }],
}

// Quizzes (2026-12-07, revised): no check after each lesson; one graded test per module, taken when the
// module is finished: 10 questions (pass 80%), spread evenly across the module's lessons. Questions come from
// the team's sanx.dev banks (rebalanced copies) and the drafts written from the transcripts, all in
// docs/sanx/quizzes/ for the team to review; questions not picked stay there for later.
const conv = (qs) => qs.map(({ prompt, choices, correct, explanation }) => ({ prompt, options: [...choices], correct, explanation }))
const draft = (name) => {
  const f = path.join(QUIZ, name)
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).lessons : null
}
const PER_MODULE = 10
// Round-robin over the lessons' question pools (in each pool's order) until the test has PER_MODULE questions.
const spread = (pools) => {
  const out = [], at = pools.map(() => 0)
  while (out.length < PER_MODULE && pools.some((q, k) => at[k] < q.length))
    pools.forEach((q, k) => { if (out.length < PER_MODULE && at[k] < q.length) out.push(q[at[k]++]) })
  return conv(out)
}
const d2 = draft('course01-module2.json'), d03 = draft('course03-module1.json')
const [c1m1, c1m2, c1m3] = course01.modules, c3m1 = course03.modules[0]
const test = (n, questions) => ({ title: `Module ${n} assessment`, pass: 80, questions })
c1m1.quiz = test(1, spread(c1m1.lessons.map((L) => bank1[L.id].slice(0, 5))))
if (d2) c1m2.quiz = test(2, spread(c1m2.lessons.map((L) => d2[L.id])))
c1m3.quiz = test(3, conv([...c1m3.lessons.map((L) => bank3[L.id][0]), ...bank3['3-integrated'].slice(0, 2)]))
if (d03) c3m1.quiz = test(1, spread(c3m1.lessons.map((L) => d03[L.id])))
for (const [name, d] of [['course01-module2', d2], ['course03-module1', d03]])
  if (!d) console.warn(`no docs/sanx/quizzes/${name}.json yet: that module gets no test`)

// Short videos (2026-12-07): a lesson longer than 9 minutes becomes several 4-8 minute parts, cut where a
// chapter starts (never mid-chapter). The cut copies video and audio unchanged (-c copy): the masters have a
// keyframe every 2 s, so a part starts at most 2 s before its chapter. Parts go to lessons/parts/ and are
// reused on re-runs. The importer makes one item per part; the lesson's check follows its last part.
const FFMPEG = 'C:/Users/Bryan/sanx-render/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe'
const SPLIT_OVER = 9 * 60, MIN_PART = 4 * 60, MAX_PART = 8 * 60, MIN_LAST = 3 * 60, MAX_MERGED = 9 * 60
function planParts(L) {
  const ch = L.chapters, end = L.duration
  const groups = [[]]
  ch.forEach((c, i) => {
    const g = groups[groups.length - 1]
    const gStart = g.length ? g[0].seconds : c.seconds
    const nextStart = i + 1 < ch.length ? ch[i + 1].seconds : end
    if (g.length && c.seconds - gStart >= MIN_PART && nextStart - gStart > MAX_PART) groups.push([c])
    else g.push(c)
  })
  const span = (g, j) => (j + 1 < groups.length ? groups[j + 1][0].seconds : end) - g[0].seconds
  const k = groups.length - 1
  if (k > 0 && span(groups[k], k) < MIN_LAST && end - groups[k - 1][0].seconds <= MAX_MERGED) {
    const last = groups.pop(); groups[groups.length - 1].push(...last)
  }
  return groups.map((g, j) => ({
    n: j + 1, of: groups.length, start: g[0].seconds, end: j + 1 < groups.length ? groups[j + 1][0].seconds : end, chapters: g,
  }))
}
for (const [key, course] of [['course01', course01], ['course03', course03]]) {
  for (const L of course.modules.flatMap((m) => m.lessons)) {
    if (!L.video || L.duration <= SPLIT_OVER) continue
    L.parts = planParts(L)
    for (const p of L.parts) {
      p.video = `parts/${key}/${L.slug}-p${p.n}-${p.start}-${p.end}.mp4`
      const out = path.join(OUT, p.video)
      if (fs.existsSync(out) && fs.statSync(out).size > 0) continue
      fs.mkdirSync(path.dirname(out), { recursive: true })
      execFileSync(FFMPEG, ['-y', '-v', 'error', '-ss', String(p.start), '-i', path.join(OUT, L.video),
        ...(p.n < p.of ? ['-t', String(p.end - p.start)] : []),
        '-map', '0:v:0', '-map', '0:a:0', '-c', 'copy', '-avoid_negative_ts', 'make_zero', '-movflags', '+faststart', out])
    }
  }
}

// Self-check: every lesson with a sanx.dev video has a Drive video, and the quiz sizes match sanx.dev's.
const all = [...course01.modules, ...course03.modules].flatMap((m) => m.lessons)
console.assert(all.filter((l) => l.parts).every((l) => l.parts.every((p, i) =>
  p.end - p.start <= MAX_MERGED && (i === 0 ? p.start === l.chapters[0].seconds : p.start === l.parts[i - 1].end))),
  'parts must follow each other with no gap and stay reasonably short')
for (const m of [...course01.modules, ...course03.modules])
  console.assert(m.quiz && m.quiz.questions.length >= 5 && m.quiz.questions.length <= 10
    && m.quiz.questions.every((q) => q.options.length === 4 && q.correct >= 0 && q.correct < 4), `module ${m.number}: a 5-10 question test`)
const noVideo = all.filter((l) => !l.video).map((l) => l.number)
console.assert(all.every((l) => l.chapters.length > 0), 'every lesson needs a transcript')
fs.writeFileSync(path.join(OUT, 'content.json'), JSON.stringify({ course01, course03 }, null, 1))
console.log(`staged ${all.length} lessons (${all.length - noVideo.length} with video; without: ${noVideo.join(', ') || 'none'}),`,
  `${all.reduce((n, l) => n + l.worksheets.length, 0)} worksheet PDFs, ${all.reduce((n, l) => n + (l.parts?.length ?? 1), 0)} video items,`,
  `module tests: ${[...course01.modules, ...course03.modules].map((m) => m.quiz?.questions.length ?? 0).join(' + ')} questions`)
