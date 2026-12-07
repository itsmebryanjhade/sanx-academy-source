"""Import the SanX Academy courses (from sanx.dev) into LearnHouse through the API.

    python3 scripts/sanx/import_courses.py scripts/sanx <course1|course2> \
        --content /mnt/c/Users/Bryan/sanx-render/content.json \
        --site-media "/mnt/c/Users/Bryan/OneDrive/Documents/GitHub/SanX-Company-2/frontend/public/academy" \
        --rendered /mnt/c/Users/Bryan/sanx-render/out [--replace]

content.json comes from sanx-render/export-content.ts (a copy of sanx.dev lib/academy).
Lesson = one page: hosted video block, lesson text, transcript, quick-check quiz.
Module quizzes / final assessment = graded quiz assignments (they gate the certificate).
"""
import argparse, json, pathlib, sys, uuid

sys.path.insert(0, sys.argv[1])
from sanx_admin import Client  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("scripts_dir"); ap.add_argument("which", choices=["course1", "course2", "course01", "course03"])
ap.add_argument("--lessons-dir", default="/mnt/c/Users/Bryan/sanx-render/lessons")  # SanX: courses 01/03 (Drive videos)
ap.add_argument("--content", required=True); ap.add_argument("--site-media", required=True)
ap.add_argument("--rendered", required=True); ap.add_argument("--replace", action="store_true")
ap.add_argument("--test", action="store_true", help="Course 1 module 01 only, as an unpublished '(test)' course")
args = ap.parse_args()
DATA = json.loads(pathlib.Path(args.content).read_text(encoding="utf-8"))
SITE = pathlib.Path(args.site_media); RENDERED = pathlib.Path(args.rendered)

# ── Tiptap document helpers ─────────────────────────────────────────────────
def txt(s, marks=None):
    n = {"type": "text", "text": s}
    if marks: n["marks"] = marks
    return n
def para(*parts):
    content = [txt(x) if isinstance(x, str) else x for x in parts if x]
    return {"type": "paragraph", "content": content} if content else {"type": "paragraph"}
def heading(s, level=2): return {"type": "heading", "attrs": {"level": level}, "content": [txt(s)]}
def bullets(items, ordered=False):
    return {"type": "orderedList" if ordered else "bulletList",
            "content": [{"type": "listItem", "content": [i if isinstance(i, dict) else para(i)]} for i in items]}
def code(s, lang="", filename=""):
    attrs = {"language": lang or None}
    if filename: attrs["filename"] = filename
    return {"type": "codeBlock", "attrs": attrs, "content": [txt(s)] if s else []}
def callout(kind, *blocks): return {"type": "callout", "attrs": {"type": kind, "dismissible": False}, "content": list(blocks)}
def link(label, href): return txt(label, [{"type": "link", "attrs": {"href": href, "target": "_blank"}}])
def bold(s): return txt(s, [{"type": "bold"}])
def doc(*blocks): return {"type": "doc", "content": [b for b in blocks if b]}
def guess_lang(name, body):
    n = (name or "").lower()
    for ext, lang in ((".ts", "typescript"), (".tsx", "tsx"), (".js", "javascript"), (".sql", "sql"), (".md", "markdown"),
                      (".json", "json"), (".py", "python"), (".yml", "yaml"), (".yaml", "yaml"), (".sh", "bash"), (".css", "css")):
        if n.endswith(ext): return lang
    return "bash" if (body or "").lstrip().startswith(("$", "npm ", "npx ", "pnpm ", "git ", "supabase ")) else ""

def quiz_block(practice, key):
    """One ungraded quick-check question (sanx.dev lesson 'practice')."""
    return {"type": "blockQuiz", "attrs": {"quizId": f"quiz_{key}", "questions": [{
        "question_id": "q1", "question": practice["question"], "type": "multiple_choice", "response_type": "single",
        "explanation": practice.get("explanation", ""),
        "answers": [{"answer_id": f"a{i+1}", "answer": o, "correct": i == practice["correct"]} for i, o in enumerate(practice["options"])],
    }], "settings": {"passMark": 100, "maxAttempts": 0, "shuffleAnswers": False, "showCorrectAnswers": True, "showExplanations": True}}}


# ── API ─────────────────────────────────────────────────────────────────────
c = Client()
ORG_ID = c.get("/orgs/slug/default")["id"]

def post_json(path, obj): return c._raw("POST", path, json.dumps(obj).encode(), {"Content-Type": "application/json"})

def multipart(method, path, fields, files):
    b = uuid.uuid4().hex; parts = []
    for k, v in fields.items():
        parts.append(f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode())
    for k, (p, ctype) in files.items():
        p = pathlib.Path(p)
        parts.append(f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"; filename=\"{p.name}\"\r\nContent-Type: {ctype}\r\n\r\n".encode() + p.read_bytes() + b"\r\n")
    parts.append(f"--{b}--\r\n".encode())
    return c._raw(method, path, b"".join(parts), {"Content-Type": f"multipart/form-data; boundary={b}"})

def existing_courses(name):
    try:
        lst = c.get(f"/courses/org_slug/default/page/1/limit/100?include_unpublished=true")
    except SystemExit:
        return []
    items = lst if isinstance(lst, list) else lst.get("courses", lst.get("items", []))
    return [x for x in items if x.get("name") == name]

def create_course(name, description, about, learnings, tags, thumb):
    for old in existing_courses(name):
        if not args.replace: raise SystemExit(f"Course already exists: {name} ({old['course_uuid']}). Use --replace.")
        c._raw("DELETE", f"/courses/{old['course_uuid']}"); print("deleted old", old["course_uuid"])
    fields = {"name": name, "description": description, "public": "false", "about": about,
              "learnings": json.dumps(learnings), "tags": tags, "thumbnail_type": "image"}
    co = multipart("POST", f"/courses/?org_id={ORG_ID}", fields, {"thumbnail": (thumb, "image/jpeg")})
    print("course", co["course_uuid"], name); return co

def chapter(course, name, description):
    # Members-only: guests can browse the course overview but lessons need an account.
    ch = post_json("/chapters/", {"name": name, "description": description, "course_id": course["id"], "org_id": ORG_ID,
                                  "lock_type": "authenticated"})
    print("  chapter", name); return ch

def page(ch, name, content_fn, video=None, pdfs=None):
    """Create a page; if `video` given, upload it as a hosted video block placed first. Each of `pdfs`
    ((label, path) pairs) is uploaded as a PDF block and the blocks are handed to `content_fn` to place."""
    act = post_json("/activities/", {"name": name, "chapter_id": ch["id"], "activity_type": "TYPE_DYNAMIC",
                                     "activity_sub_type": "SUBTYPE_DYNAMIC_PAGE", "content": doc(para("")), "published": False})
    blocks = []
    if video:
        blk = multipart("POST", "/blocks/video", {"activity_uuid": act["activity_uuid"]}, {"file_object": (video, "video/mp4")})
        blocks.append({"type": "blockVideo", "attrs": {"blockObject": blk}})
    if pdfs is not None:
        pdf_nodes = [(label, {"type": "blockPDF", "attrs": {"blockObject": multipart(
            "POST", "/blocks/pdf", {"activity_uuid": act["activity_uuid"]}, {"file_object": (path, "application/pdf")})}})
            for label, path in pdfs]
        body = content_fn(pdf_nodes)
    else:
        body = content_fn()
    c.put(f"/activities/{act['activity_uuid']}", {"content": doc(*blocks, *body["content"]), "published": True})
    print("    page", name, "(video)" if video else "", f"({len(pdfs)} pdf)" if pdfs else ""); return act

def graded_quiz(course, ch, title, description, questions, pass_pct):
    """Auto-graded multiple-choice quiz assignment (counts toward the certificate)."""
    act = post_json("/activities/", {"name": title, "chapter_id": ch["id"], "activity_type": "TYPE_ASSIGNMENT",
                                     "activity_sub_type": "SUBTYPE_ASSIGNMENT_ANY", "published": False})
    asg = post_json("/assignments/", {"title": title, "description": description, "grading_type": "PERCENTAGE",
                                      "auto_grading": True, "show_correct_answers": True, "allow_retries": True, "max_retries": 0,
                                      "pass_threshold_percentage": pass_pct, "org_id": ORG_ID, "course_id": course["id"],
                                      "chapter_id": ch["id"], "activity_id": act["id"]})
    qs = [{"questionUUID": f"question_{i+1}", "questionText": q["prompt"], "response_type": "single",
           "options": [{"optionUUID": f"option_{j+1}", "text": o, "type": "text", "fileID": "", "assigned_right_answer": j == q["correct"]}
                       for j, o in enumerate(q["options"])]} for i, q in enumerate(questions)]
    post_json(f"/assignments/{asg['assignment_uuid']}/tasks", {
        "title": title, "description": description, "hint": "", "assignment_type": "QUIZ", "max_grade_value": 100,
        "contents": {"grading_mode": "partial_credit", "questions": qs}})
    c.put(f"/activities/{act['activity_uuid']}", {"published": True})
    print(f"    quiz {title} ({len(qs)} questions, pass {pass_pct}%)"); return act

def certification(course, name, description):
    try:
        post_json(f"/certifications/?org_id={ORG_ID}", {"course_id": course["id"], "config": {
            "certification_name": name, "certification_description": description, "certification_type": "completion",
            "certificate_pattern": "minimal", "certificate_instructor": "SanX"}})
        print("  certificate configured")
    except SystemExit as e:
        print("  certificate NOT configured:", str(e)[:200])

def publish(course):
    c.put(f"/courses/{course['course_uuid']}", {"published": True, "public": True}); print("published", course["course_uuid"])

def review_answers_page(questions):
    """Explanations from sanx.dev, shown after the graded quiz (the quiz type has no per-question explanation)."""
    return lambda: doc(*[x for i, q in enumerate(questions) for x in (
        heading(f"{i+1}. {q['prompt']}", 3), para(bold("Answer: "), q["options"][q["correct"]]), para(q.get("explanation", "")))])

# ── Course 1: Practical AI-Augmented Software Engineering (modules 01-06) ────
def course1():
    d = DATA["course1"]; meta = d["course"]
    released = {m["index"]: m for m in d["releasedModules"]}
    later = [m for m in d["modules"] if m["index"] not in released]
    about = "\n\n".join([
        meta["subtitle"],
        f"{meta['promise']['negative']} {meta['promise']['positive']}",
        f"{meta['isAbout']['title']}: {meta['isAbout']['body']} " + ", ".join(meta["isAbout"]["items"]) + ".",
        f"{meta['notAbout']['title']}: {meta['notAbout']['body']}",
        f"Available now: modules 01-{max(released):s} ({sum(len(m['lessons']) for m in released.values())} lessons). "
        "Coming next: " + "; ".join(f"{m['index']} {m['title']}" for m in later) + ".",
    ])
    learnings = [{"id": f"l{i}", "text": p["outcome"], "emoji": "✅"} for i, p in enumerate(d["coursePhases"], 1)]
    co = create_course(meta["titlePlain"] + (" (test)" if args.test else ""), meta["subtitle"], about, learnings,
                       "AI engineering,Software engineering,Code review,Testing", SITE / "full-stack-course.jpg")
    summary = {m["index"]: m for m in d["modules"]}
    for idx in sorted(released)[:1] if args.test else sorted(released):
        m = released[idx]
        ch = chapter(co, f"Module {int(idx)}: {m['title']}", summary.get(idx, {}).get("summary", ""))
        for L in m["lessons"]:
            folder, slug = L["media"].split("/")[-2], L["media"].split("/")[-1]
            video = SITE / folder / f"{slug}.mp4"
            if not video.exists(): video = RENDERED / "course1" / f"{slug}.mp4"
            if not video.exists(): raise SystemExit(f"missing video for {slug}")
            def body(L=L):
                out = [para(L["description"]), para(L["intro"])]
                for st in L["steps"]:
                    out += [heading(st["title"])] + [para(s) for s in st["narration"]]
                out += [callout("success", para(bold("Takeaway: "), L["takeaway"])),
                        heading("Quick check"), quiz_block(L["practice"], L["slug"]), para(L["handoff"])]
                return doc(*out)
            page(ch, L["title"], body, video)
        pr = d["practices"].get(idx)
        if pr: page(ch, f"Practice: {pr['title']}", practice_doc(pr))
        mq = d["moduleQuizzes"][idx]
        qs = mq["questions"]
        graded_quiz(co, ch, f"Module {int(idx)} quiz", mq.get("scenario", ""), qs, 80)
        page(ch, f"Module {int(idx)} quiz: answers explained", review_answers_page(qs))
    if args.test:
        certification(co, "Test", "Test"); print("TEST course", co["course_uuid"], "(left unpublished)"); return
    if d["practices"].get("final"):
        ch = chapter(co, "Final case study", "Review an AI-assisted change and decide when it is ready to release.")
        page(ch, d["practices"]["final"]["title"], practice_doc(d["practices"]["final"]))
    certification(co, "Practical AI-Augmented Software Engineering",
                  "Completed every released lesson and passed each module quiz of SanX Academy's Practical AI-Augmented Software Engineering.")
    publish(co)

def practice_doc(pr):
    def body():
        out = [para(pr["scenario"])]
        if pr.get("evidence"):
            out += [heading("Evidence")] + [para(bold(e["label"] + ": "), e["text"]) for e in pr["evidence"]]
        for p_ in pr.get("prompts", []):
            out += [heading(p_["label"]), para(p_.get("guidance", "")),
                    callout("tip", para(bold("Worked example: "), p_.get("example", "")))]
        if pr.get("reuse"): out += [callout("info", para(bold("Reuse it: "), pr["reuse"]))]
        out += [para("Write your own answer first, then compare it with the worked example.")]
        return doc(*out)
    return body

# ── Course 2: Beyond Vibe Coding ─────────────────────────────────────────────
BEATS = ["The everyday problem", "Why the agent got it wrong", "The tool and technique",
         "On screen in the status app", "What to watch for", "How you know it worked"]

def course2():
    d = DATA["course2"]; meta = d["deliveryCourse"]; mods = d["deliveryModules"]
    about = meta["description"] + "\n\n" + "\n".join(f"Module {int(m['index'])}: {m['title']}. {m['summary']}" for m in mods)
    learnings = [{"id": f"l{i}", "text": m["outcome"], "emoji": "✅"} for i, m in enumerate(mods, 1)]
    co = create_course(meta["title"], meta["description"], about, learnings,
                       "AI coding agents,Full-stack,Production,Verification", SITE / "delivery-course.jpg")
    for m in mods:
        intro = m.get("intro") or {}
        ch = chapter(co, f"Module {int(m['index'])}: {m['title']}", m["summary"])
        for L in m["lessons"]:
            video = RENDERED / "delivery" / f"{L['slug']}.mp4"
            if not video.exists(): raise SystemExit(f"missing video for {L['slug']}")
            def body(L=L):
                out = [para(L["description"])]
                for i, beat in enumerate(L.get("beats", [])):
                    out += [heading(BEATS[i] if i < len(BEATS) else f"Part {i+1}")] + [para(s) for s in beat]
                ex = L.get("example")
                if ex:
                    out += [heading(f"Example: {ex.get('file', '')}".rstrip(": ")),
                            para(bold("Before")), code(ex.get("before", ""), guess_lang(ex.get("file"), ex.get("before")), ex.get("file", "")),
                            para(bold("After")), code(ex.get("after", ""), guess_lang(ex.get("file"), ex.get("after")), ex.get("file", ""))]
                t = d["lessonTechniques"].get(L["slug"])
                sources = list(L.get("source") or [])
                if t:
                    out += [heading(f"Technique: {t['title']}"), para(t["walkthrough"])]
                    if t.get("example"): out += [code(t["example"], guess_lang("", t["example"]))]
                    if t.get("verify"): out += [callout("tip", para(bold("How to verify: "), t["verify"]))]
                    sources += list(t.get("sources") or [])
                seen, links = set(), []
                for s in sources:
                    label, href = (s[0], s[1]) if isinstance(s, (list, tuple)) else (s.get("label", s.get("title", "")), s.get("url", s.get("href", "")))
                    if href and href not in seen: seen.add(href); links.append(para(link(label or href, href)))
                if links: out += [heading("Sources")] + [bullets(links)]
                scenes = d["deliveryWalkthroughs"].get(L["slug"], [])
                if scenes:
                    out += [heading("Narration transcript")]
                    for sc in scenes:
                        out += [heading(sc["title"], 3)] + [para(t_["speech"]) for t_ in sc.get("turns", [])]
                return doc(*out)
            page(ch, L["title"], body, video)
        a = d["deliveryAssessments"][m["index"]]
        graded_quiz(co, ch, a["title"], intro.get("keyDeliverable", "") if isinstance(intro, dict) else "",
                    a["questions"], round(100 * a["pass"] / len(a["questions"])))
        page(ch, f"{a['title']}: answers explained", review_answers_page(a["questions"]))
    fa = d["deliveryAssessments"]["final"]
    ch = chapter(co, "Final assessment", "Bring the whole workflow together.")
    graded_quiz(co, ch, fa["title"], "Pass to earn your certificate.", fa["questions"], int(100 * fa["pass"] / len(fa["questions"])))
    certification(co, "Beyond Vibe Coding",
                  "Completed every lesson and passed all module quizzes and the final assessment of SanX Academy's Beyond Vibe Coding.")
    publish(co)

# ── Courses 01 and 03 from the staged Drive download (scripts/sanx/stage_lessons.mjs, 2026-12-07) ──
# lessons/content.json holds sanx.dev's lesson lists, transcripts and quiz banks; the videos are the team's
# Google Drive originals (repacked, not re-encoded). Each lesson page: video, objective, then a Resources
# section (sources, worksheet PDFs, credits) and a Transcript section, the parts the SanX lesson screen reads.
MUSIC_CREDIT = [para("Music excerpt by Scott Buckley, faded and mixed under narration. ",
                     link("In This Moment", "https://www.scottbuckley.com.au/library/in-this-moment/"), " · ",
                     link("CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"), ".")]

def clock(s): s = int(s); return f"{s // 60}:{s % 60:02d}"

def practice_materials(items):
    """Course practice files (served by the academy from apps/web/public/learn/), as one linked list."""
    return [para(bold("Practice materials")), bullets([para(link(label, href)) for label, href in items])]

def transcript(chapters, start=0):
    merged = []  # sanx.dev splits a long chapter in two; show it once
    for c_ in chapters:
        if merged and merged[-1]["title"] == c_["title"]: merged[-1]["lines"] += c_["lines"]
        else: merged.append({"title": c_["title"], "seconds": c_["seconds"], "lines": list(c_["lines"])})
    out = [heading("Transcript")]
    for c_ in merged:
        out += [heading(f"{clock(c_['seconds'] - start)} · {c_['title']}", 3)] + [para(s) for s in c_["lines"]]
    return out

def staged_lesson(ch, L, base):
    parts = L.get("parts") or [None]
    for p in parts:
        first = p is None or p["n"] == 1
        def body(pdf_nodes=(), p=p, first=first):
            out = [para(L["objective"])] if first else []
            if not L["video"]:
                out.append(callout("info", para("The video for this lesson is in production. The full lesson is in the transcript below.")))
            elif p: out.append(para(f"Part {p['n']} of {p['of']} · video {clock(p['end'] - p['start'])}."))
            else: out.append(para(f"Video {clock(L['duration'])}."))
            res = []
            if first:
                if L["sources"]: res += [para(bold("Sources")), bullets([para(link(lbl, url)) for lbl, url in L["sources"]])]
                for label, node in pdf_nodes: res += [para(bold(label)), node]
                if L.get("materials"): res += practice_materials(L["materials"])
            if L["credit"]: res += MUSIC_CREDIT
            if res: out += [heading("Resources")] + res
            return doc(*out, *(transcript(p["chapters"], p["start"]) if p else transcript(L["chapters"])))
        pdfs = [(w["label"], base / w["file"]) for w in L["worksheets"]] if first else []
        name = f"{L['number']} {L['title']}" + (f" · Part {p['n']} of {p['of']}" if p else "")
        video = base / (p["video"] if p else L["video"]) if L["video"] else None
        page(ch, name, body, video, pdfs or None)

def staged_course(key, tags, certificate=None, retire=()):
    base = pathlib.Path(args.lessons_dir)
    d = json.loads((base / "content.json").read_text(encoding="utf-8"))[key]
    for old_name in retire:  # the course this one replaces
        for old in existing_courses(old_name):
            if not args.replace: raise SystemExit(f"Course '{old_name}' still exists ({old['course_uuid']}). Use --replace to remove it.")
            c._raw("DELETE", f"/courses/{old['course_uuid']}"); print("deleted", old_name, old["course_uuid"])
    lessons = [L for m in d["modules"] for L in m["lessons"]]
    planned = d.get("modulesPlanned")
    about = "\n\n".join([d["description"]] + [f"Module {m['number']}: {m['title']}. {m['description']}" for m in d["modules"]]
                         + ([f"Modules {len(d['modules']) + 1}-{planned} are in production."] if planned and planned > len(d["modules"]) else []))
    learnings = [{"id": f"l{i}", "text": m["description"], "emoji": "✅"} for i, m in enumerate(d["modules"], 1)]
    co = create_course(d["title"], d["description"], about, learnings, tags, base / d["thumbnail"])
    for m in d["modules"]:
        ch = chapter(co, f"Module {m['number']}: {m['title']}", m["description"])
        for L in m["lessons"]:
            staged_lesson(ch, L, base)
        q = m.get("quiz")
        if q:
            graded_quiz(co, ch, q["title"], f"Pass with {q['pass']}% or more. Retry as often as you like.", q["questions"], q["pass"])
            page(ch, f"{q['title']}: answers explained", review_answers_page(q["questions"]))
    if certificate: certification(co, *certificate)
    publish(co)
    print(f"{d['title']}: {len(lessons)} lessons, {sum(len(L.get('parts') or [1]) for L in lessons if L['video'])} videos")

def course01():
    staged_course("course01", "AI foundations,Beginner,Context engineering,AI workflows",
                  ("AI Foundations for Modern Work",
                   "Completed every lesson and passed the Module 1, 2 and 3 assessments of SanX Academy's AI Foundations for Modern Work."),
                  retire=["AI Fluency"])

def course03():
    staged_course("course03", "Frontend,AI coding agents,Browser verification,Beginner")

{"course1": course1, "course2": course2, "course01": course01, "course03": course03}[args.which]()
print("done")
