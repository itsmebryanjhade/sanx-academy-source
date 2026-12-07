"""Build and publish the SanX Academy home page (LearnHouse page builder, lh.page v1).

Redesign 2026-11-23 (impeccable critique + taste), restyled 2026-11-24 to the SanX design
system (sanx.dev docs/DESIGN_SYSTEM.md): Newsreader headings, ink main actions, underlined
secondary links, warm paper surfaces, near-square corners, editorial artwork, soft-black footer.
Terracotta (#a84f35) marks only the current lesson and progress. No eyebrow labels.
Every number comes from the imported courses (no invented figures).
Images ship with the web app in apps/web/public/brand/home/ (relative paths).

    python3 scripts/sanx/apply_home.py scripts/sanx
"""
import itertools, json, sys
sys.path.insert(0, sys.argv[1])
from sanx_admin import Client

C1 = {"slug": "practical-ai-augmented-software-engineering", "title": "Practical AI-Augmented Software Engineering",
      "line": "Take a real problem from the first brief to a verified release, using AI as an engineering partner.",
      "facts": "Workshop · 6 of 16 modules released · 37 lessons", "img": "/brand/home/lesson-riskiest-assumption.webp",
      "alt": "Lesson frame: an evidence board identifying the riskiest assumption", "edge": "#141412"}
# SanX 2026-12-07: Course 01 AI Foundations for Modern Work (replaces AI Fluency; 19 lessons from the team's Drive)
C3 = {"slug": "ai-foundations-for-modern-work", "title": "AI Foundations for Modern Work", "img": "/brand/home/lesson-ai-fluency.webp",
      "alt": "Lesson frame from AI Foundations for Modern Work: can we keep working offline?",
      "line": "Give AI the right context and check what it makes, then turn it into a repeatable workflow. No coding needed.",
      "facts": "Course 01 · Beginner · 19 lessons", "edge": "#f6faf2"}
# SanX 2026-12-07: Course 03 Frontend Development with AI Agents (module 1 of 7 released)
C4 = {"slug": "frontend-development-with-ai-agents", "title": "Frontend Development with AI Agents",
      "line": "Guide a coding agent to build a real app, then verify in the browser what actually works."}
C2 = {"slug": "beyond-vibe-coding-building-high-craft-production-apps-with-ai", "title": "Beyond Vibe Coding",
      "line": "Build a real service-status app with coding agents, then verify and ship it safely.",
      "facts": "Workshop · 6 modules · 18 lessons · final assessment", "img": "/brand/home/lesson-define-the-change.webp",
      "alt": "Lesson frame: defining one small, testable architectural slice"}

_ids = itertools.count(1)
def nid(): return f"sx_{next(_ids):03d}"

def node(t, props=None, style=None, children=None, **extra):
    n = {"id": nid(), "type": t, "props": props or {}}
    if style: n["style"] = style
    if children is not None: n["children"] = children
    n.update(extra)
    return n

def box(children, base=None, mobile=None, tablet=None, hover=None, href=""):
    st = {"base": {"display": "flex", "flexDirection": "column", "gap": 16, **(base or {})}}
    if tablet: st["tablet"] = tablet
    if mobile: st["mobile"] = mobile
    if hover: st["hover"] = hover
    return node("container", {"tag": "div", "href": href, "newTab": False}, st, children)

def wrap(children, gap=48):
    return box(children, {"gap": gap, "width": "100%", "maxWidth": "content", "marginLeft": "auto", "marginRight": "auto"}, mobile={"gap": 32})

def section(name, children, bg="$background", anchor=None, pad=(112, 112), extra=None):
    st = {"base": {"paddingTop": pad[0], "paddingBottom": pad[1], "paddingLeft": 24, "paddingRight": 24, "backgroundColor": bg, **(extra or {})},
          "mobile": {"paddingTop": 64, "paddingBottom": 64, "paddingLeft": 20, "paddingRight": 20}}
    n = node("section", {"tag": "section"}, st, [wrap(children)], name=name)
    if anchor: n["anchor"] = anchor
    return n

def h(text, level=2, size="2.75rem", m="2rem", maxw=None, align=None):
    base = {"fontFamily": "heading", "fontSize": size, "lineHeight": 1.02, "letterSpacing": "-0.04em"}
    if maxw: base["maxWidth"] = maxw
    if align: base["textAlign"] = align
    return node("heading", {"text": text, "level": level}, {"base": base, "mobile": {"fontSize": m}})

def p(text, size="1.125rem", color="$muted", maxw="580px", align=None, weight=None):
    base = {"fontSize": size, "lineHeight": 1.6, "color": color, "maxWidth": maxw}
    if align: base["textAlign"] = align
    if weight: base["fontWeight"] = weight
    return node("text", {"text": text}, {"base": base, "mobile": {"fontSize": "1rem"}})

def small(text, color="$muted", weight="500"):
    return node("text", {"text": text}, {"base": {"fontSize": "0.875rem", "lineHeight": 1.5, "color": color, "fontWeight": weight}})

def btn(label, href, variant="primary", icon="ArrowRight", size="lg"):
    props = {"label": label, "href": href, "variant": variant, "size": size, "newTab": False, "fullWidth": False}
    if icon: props.update({"icon": icon, "iconPosition": "end"})
    return node("button", props, {"base": {"borderRadius": 4}})  # .site-button: 4px

def row(children, gap=12, wrap_=True, align="center"):
    return box(children, {"flexDirection": "row", "flexWrap": "wrap" if wrap_ else "nowrap", "gap": gap, "alignItems": align},
               mobile={"flexDirection": "column", "alignItems": "stretch"})

def img(src, alt, ratio="16/9", radius=8):
    return node("image", {"src": src, "alt": alt, "href": "", "newTab": False, "caption": ""},
                {"base": {"width": "100%", "aspectRatio": ratio, "objectFit": "cover", "borderRadius": radius}})

def icon(name, color="$text", size="1.25rem"):
    px = round(float(size.replace("rem", "")) * 16)  # the icon element sizes its SVG from props.size (px)
    return node("icon", {"name": name, "size": px, "weight": "regular"}, {"base": {"color": color}})

def ul(items, marker="dot"):
    return node("list", {"items": items, "marker": marker})

# SanX 2026-11-26: motion after sanx.dev. "rise" settles content up 10px and "plate" opens artwork
# from the top (builder entrance animations, played once as each block scrolls into view; they
# rest under reduced motion). The course-path scene and scroll rail live in render/sanxScenes.ts.
def anim(n, kind="rise", delay=0, dur=520):
    n["animation"] = {"type": kind, "delay": delay, "duration": dur}
    return n

# SanX 2026-11-26: signed-in visitors see "Continue learning" where guests see sign-up
# (builder visibility: "logged_in" / "logged_out"; My learning lives at /trail).
def vis(n, who):
    n["visibility"] = who
    return n

def cols(children, ratio="equal", stack="tablet"):
    return node("columns", {"ratio": ratio, "stackAt": stack}, None, children)

PANEL = {"backgroundColor": "$background", "borderWidth": 1, "borderStyle": "solid", "borderColor": "$border", "borderRadius": 4}

# ── 1. Hero: the headline + the academy's own orientation film ───────────────
# SanX 2026-11-26 hero v4: no product mock-ups (the certificate design is not final). The visual is
# the real one-minute orientation film ("More people can build"), playable in place, set on the
# sanx.dev "learning" artwork as a mat: the first thing a visitor sees is a real video lesson.
def tiny(text, color="$muted", weight="500", size="0.8125rem", **extra):
    return node("text", {"text": text}, {"base": {"fontSize": size, "lineHeight": 1.4, "color": color, "fontWeight": weight}}, **extra)

def hrow(children, gap=8, justify=None, **st):
    base = {"flexDirection": "row", "gap": gap, "alignItems": "center", **st}
    if justify: base["justifyContent"] = justify
    return box(children, base)

# The full-quality film (a lighter re-encode looked soft). On every page load it plays through once,
# muted, then stops on its last frame (no loop). Its controls show only on hover, focus or tap
# ("autoplay_once" and "controls_on_hover", SanX video options), so nothing distracts while reading.
film = node("video", {"url": "/brand/home/orientation.mp4", "poster": "/brand/home/orientation-poster.webp",
                      "controls": True, "controls_on_hover": True, "autoplay": False, "autoplay_once": True,
                      "loop": False, "muted": False},
            {"base": {"width": "100%", "aspectRatio": "16/9", "borderRadius": 3, "overflow": "hidden",
                      "borderWidth": 1, "borderStyle": "solid", "borderColor": "$border", "boxShadow": "lg"}})
# the video element ignores a negative margin, so a wrapper carries the overhang
film_frame = box([film], {"gap": 0, "marginBottom": "-56px"}, mobile={"marginBottom": "-28px"})

# The artwork shows above and left of the film; the film overhangs the plate's bottom edge.
hero_visual = anim(box([film_frame], {"gap": 0, "backgroundImage": "/brand/home/art-learning.webp", "backgroundSize": "cover",
                           "backgroundPosition": "right", "borderRadius": 3,
                           "paddingTop": 56, "paddingLeft": 56, "paddingRight": 0, "paddingBottom": 0},
                  tablet={"paddingTop": 40, "paddingLeft": 40},
                  mobile={"paddingTop": 20, "paddingLeft": 16}), "plate", 100, 820)

hero = node("section", {"tag": "section"}, {
    "base": {"paddingTop": 96, "paddingBottom": 160, "paddingLeft": 24, "paddingRight": 24, "backgroundColor": "$background", "minHeight": "88vh"},
    "mobile": {"paddingTop": 40, "paddingBottom": 72, "paddingLeft": 20, "paddingRight": 20, "minHeight": "0px"}},
    # no wrap() here (the page builder allows 12 nesting levels; keeps room for richer visuals);
    # the columns carry the content width themselves
    [node("columns", {"ratio": "2:3", "stackAt": "tablet"},
          {"base": {"gap": 64, "width": "100%", "maxWidth": "content", "marginLeft": "auto", "marginRight": "auto",
                    "alignItems": "center"},  # no stretch: the artwork ends where the film overhangs it
           "tablet": {"gap": 56}}, [
        anim(box([h("Learn to ship software with AI.", 1, "4rem", "2.75rem", maxw="520px"),
             # "free" said plainly, in the display face, right under the promise
             node("text", {"text": "Free, from the first lesson to the certificate."},
                  {"base": {"fontFamily": "heading", "fontSize": "1.625rem", "lineHeight": 1.2, "letterSpacing": "-0.02em",
                            "color": "$text", "maxWidth": "440px"}, "mobile": {"fontSize": "1.375rem"}}),
             p("Video courses for every starting point, from your first steps with AI to directing coding agents "
               "on real projects. Learn at your own pace, on laptop or phone.", "1.0625rem", maxw="440px"),
             vis(row([btn("Browse the courses", "#courses"), btn("Create a free account", "/signup", "link", "")], gap=20), "logged_out"),
             vis(row([btn("Continue learning", "/trail"), btn("Browse the courses", "#courses", "link", "")], gap=20), "logged_in"),
             node("divider", {}, {"base": {"marginTop": 4}}),
             # a linked container renders display:block, so the row lives inside the link
             box([box([icon("Compass", "$text", "1.125rem"),
                       tiny("New to AI?", "$muted", "500", "0.9375rem"),
                       tiny("Start with AI Foundations, no coding needed", "$text", "600", "0.9375rem"),
                       icon("ArrowRight", "$text", "0.875rem")],
                      {"flexDirection": "row", "gap": 8, "alignItems": "center", "flexWrap": "wrap"})],
                 {"gap": 0}, hover={"opacity": 0.75}, href=f"/course/{C3['slug']}")],
            {"gap": 22, "justifyContent": "center"})),
        hero_visual,
    ])], name="Hero")

# ── Page structure (SanX 2026-11-26, docs/sanx/ADR-001-information-architecture.md) ──
# The home page orients and converts; it does not hold the catalog. One job per section:
#   Hero          what this is, the product itself, one main action
#   Courses       what you can start today (3 cards) -> /courses for everything else
#   How it works  what learning here is like, from lesson to certificate
#   Tracks        where it is going: three tracks, course titles only (details live in the catalog)
#   Orientation   why SanX Academy exists, the SanX Method, the one-minute film
#   Close         one action
# Removed from the home page: the AI-dependent vs AI-augmented contrast and the engineering loop
# (developer-only content, kept for the workshop course pages), and the full 10-course table
# (it belongs to the catalog at /courses).

def section_head(title, line, link=None):
    """Every section opens the same way: heading and one line on the left, an optional
    'see all' link on the right (the familiar course-platform pattern)."""
    left = box([h(title), p(line, maxw="560px")], {"gap": 12})
    if not link:
        return left
    label, href = link
    go = box([box([tiny(label, "$text", "600", "0.9375rem"), icon("ArrowRight", "$text", "0.875rem")],
                  {"flexDirection": "row", "gap": 6, "alignItems": "center", "textDecoration": "underline"})],
             {"gap": 0}, hover={"opacity": 0.7}, href=href)
    return box([left, go], {"flexDirection": "row", "justifyContent": "space-between", "alignItems": "flex-end", "gap": 24},
               mobile={"flexDirection": "column", "alignItems": "flex-start", "gap": 16})

# ── 2. Courses you can start today ──────────────────────────────────────────
# SanX 2026-11-26 v3: the familiar course-store card (Coursera/Udemy anatomy) in the SanX system.
# Each card: the course's own thumbnail (copied from the course into brand/home/course-*.webp,
# 960x540), title, one line, level and lessons, then a ruled footer with "Free" where a price
# would sit. Footers line up across the row. Beginner course first.
COURSE_CARDS = [
    (C3, "/brand/home/course-ai-fluency.webp", "Beginner, no coding", "19 lessons"),
    (C4, "/brand/home/course-frontend-ai-agents.webp", "Beginner, course 01 first", "4 lessons so far"),
    (C2, "/brand/home/course-beyond-vibe-coding.webp", "For developers", "18 lessons"),
    (C1, "/brand/home/course-practical-ai-augmented.webp", "For developers", "37 lessons"),
]

def fact(icon_name, text):
    return hrow([icon(icon_name, "$muted", "0.9375rem"), tiny(text, "$muted", "500", "0.8125rem")], gap=6)

def course_card(c, thumb, level, lessons):
    body = box([
        h(c["title"], 3, "1.25rem", "1.25rem"),
        p(c["line"], "0.9375rem", maxw="100%"),
        box([fact("Student", level), fact("PlayCircle", lessons)],
            {"flexDirection": "row", "flexWrap": "wrap", "gap": 16}),
    ], {"gap": 10, "flexGrow": 1, "paddingTop": 18, "paddingRight": 20, "paddingBottom": 18, "paddingLeft": 20})
    footer = box([
        tiny("Free", "$text", "700", "1rem"),
        tiny("View course", "$text", "600", "0.875rem"),
    ], {"flexDirection": "row", "justifyContent": "space-between", "alignItems": "center",
        "paddingTop": 14, "paddingRight": 20, "paddingBottom": 16, "paddingLeft": 20})
    # a linked container renders display:block, so the card's column lives inside the link
    inner = box([
        img(thumb, f"{c['title']} course thumbnail", radius=0),
        body,
        node("divider", {}, {"base": {"marginTop": 0, "marginBottom": 0, "marginLeft": 20, "marginRight": 20}}),
        footer,
    ], {"gap": 0, "height": "100%"})
    return box([inner], {**PANEL, "gap": 0, "overflow": "hidden", "height": "100%"},
               hover={"borderColor": "$text", "boxShadow": "md"}, href=f"/course/{c['slug']}")

courses = section("Courses", [
    anim(section_head("Start learning today",
                 "Four free courses are open now. New to AI? Begin with AI Foundations for Modern Work.",
                 ("All courses", "/courses"))),
    node("columns", {"ratio": "equal", "stackAt": "tablet"}, {"base": {"gap": 24}},
         [anim(course_card(*c), "rise", 70 * i) for i, c in enumerate(COURSE_CARDS)]),
], bg="$surface", anchor="courses")

# ── 3. How every course works: lesson to certificate ────────────────────────
# SanX 2026-11-26 v3, in sanx.dev's "How we build your software" language: a large two-line
# heading with the intro beside it, a numbered list with serif step names on hairlines, and
# an editorial plate (art-course-path.svg, the academy's redraw of sanx.dev's process plate:
# one route through four stops, the certificate ringed) with a caption bar under it.
STEPS = [
    ("01", "Watch", "A short narrated lesson explains one idea and shows it on a real task."),
    ("02", "Practise", "Do the same task yourself with free tools. Every lesson has a full transcript."),
    ("03", "Check", "Verify your result with evidence, then pass the module quiz."),
    ("04", "Earn the certificate", "Finish every module. The certificate records the course and the skills you showed."),
]

def step_row(n, title, line, extra=None):
    return box([
        node("text", {"text": n}, {"base": {"fontFamily": "System Mono", "fontSize": "0.75rem", "lineHeight": 1,
                                            "color": "$accent", "paddingTop": 12, "minWidth": "28px"}}),
        box([node("text", {"text": title}, {"base": {"fontFamily": "heading", "fontSize": "1.75rem", "lineHeight": 1.15,
                                                    "letterSpacing": "-0.03em", "color": "$text"},
                                           "mobile": {"fontSize": "1.5rem"}}),
             p(line, "0.9375rem", maxw="460px")] + (extra or []),
            {"gap": 6, "flexGrow": 1}),
    ], {"flexDirection": "row", "gap": 14, "alignItems": "flex-start", "paddingTop": 18, "paddingBottom": 18,
        "paddingLeft": 12, "paddingRight": 12})

def rule():
    return node("divider", {}, {"base": {"marginTop": 0, "marginBottom": 0}})

verify_link = box([box([tiny("Verify a certificate", "$text", "600", "0.875rem"), icon("ArrowRight", "$text", "0.8125rem")],
                       {"flexDirection": "row", "gap": 6, "alignItems": "center", "textDecoration": "underline"})],
                  {"gap": 0, "paddingTop": 4}, hover={"opacity": 0.7}, href="/certificates/verify")

steps_list = box([rule()] + [x for s in STEPS[:3] for x in (step_row(*s), rule())]
                 + [step_row(*STEPS[3], extra=[verify_link]), rule()], {"gap": 0})
steps_list["anchor"] = "sx-steps"  # SanX scroll scene: the steps being read

plate = box([
    img("/brand/home/art-course-path.svg", "A route through four stops, from the first lesson to the certificate",
        ratio="16/9", radius=0),
    box([
        hrow([node("text", {"text": "From first lesson to certificate"},
                   {"base": {"fontFamily": "heading", "fontSize": "1.5rem", "lineHeight": 1.15, "letterSpacing": "-0.03em",
                             "color": "$text"}, "mobile": {"fontSize": "1.25rem"}}, anchor="sx-phase"),
              node("text", {"text": "4 steps"}, {"base": {"fontFamily": "System Mono", "fontSize": "0.75rem",
                                                         "color": "$muted"}}, hidden={"mobile": True}, anchor="sx-count")],
             justify="space-between", gap=16),
        box([], {"gap": 0, "height": "2px", "width": "100%", "backgroundColor": "$accent"}) | {"anchor": "sx-bar"},
    ], {"gap": 14, "paddingTop": 18, "paddingRight": 20, "paddingBottom": 0, "paddingLeft": 20}),
], {**PANEL, "gap": 0, "overflow": "hidden"})
plate["anchor"] = "sx-plate"  # SanX scroll scene: the route draws as the steps are read
anim(plate, "plate", 0, 700)

how = section("How it works", [
    anim(box([h("How every course works", 2, "3.5rem", "2.25rem", maxw="460px"),
         p("A clear rhythm from the first video to the certificate, so you always know what comes next.",
           maxw="380px")],
        {"flexDirection": "row", "justifyContent": "space-between", "alignItems": "flex-end", "gap": 32},
        mobile={"flexDirection": "column", "alignItems": "flex-start", "gap": 16})),
    node("columns", {"ratio": "equal", "stackAt": "tablet"}, {"base": {"gap": 48, "alignItems": "flex-start"}, "tablet": {"gap": 32}},
         [steps_list, plate]),
], anchor="how-it-works")

# ── 4. Tracks: the course map (titles only; details live in the catalog) ────
# SanX 2026-12-07: titles follow Curriculum v7 (same as components/SanX/Catalog/catalog.ts).
# SanX 2026-11-26 v2: one row per track, its courses as numbered tiles on a shared 4-column grid
# so the whole curriculum reads as one map. Live course: solid tile, terracotta number, link.
# Planned courses: dashed outline (not built yet), "In production", no link, no date.
TRACKS = [
    ("Foundations", "For anyone starting out. No coding needed to begin.",
     [("01", "AI Foundations for Modern Work", C3["slug"]), ("02", "Product Discovery and Prototyping", None),
      ("03", "Frontend Development with AI Agents", C4["slug"])]),
    ("Engineering", "Build, design, test and ship real apps with coding agents.",
     [("04", "Full-Stack Development with AI Agents", None), ("05", "Design Systems and UI Engineering", None),
      ("06", "Software Testing and Security with AI", None), ("07", "Deployment, Operations and Product Analytics", None)]),
    ("Specializations", "Automation, AI inside your apps, and media production.",
     [("08", "Workflow Automation with AI", None), ("09", "LLM Application Development: RAG, MCP and Evals", None),
      ("10", "AI Video Production", None)]),
]

def course_tile(num, title, slug):
    live = slug is not None
    status = (hrow([tiny("Out now", "$text", "600", "0.8125rem"), icon("ArrowRight", "$text", "0.75rem")], gap=6) if live
              else tiny("In production", "$muted", "500", "0.8125rem"))
    inner = box([
        node("text", {"text": num}, {"base": {"fontFamily": "heading", "fontSize": "1.75rem", "lineHeight": 1,
                                             "letterSpacing": "-0.03em", "color": "$accent" if live else "$muted"}}),
        box([tiny(title, "$text" if live else "$muted", "600", "0.9375rem"), status], {"gap": 6}),
    ], {"gap": 18, "justifyContent": "space-between", "height": "100%", "minHeight": "148px",
        "paddingTop": 16, "paddingRight": 16, "paddingBottom": 16, "paddingLeft": 16},
        mobile={"minHeight": "128px"})
    frame = {"gap": 0, "borderRadius": 4, "borderWidth": 1, "height": "100%",
             "borderStyle": "solid" if live else "dashed", "borderColor": "$text" if live else "$border",
             "backgroundColor": "$background" if live else "$surface"}
    if live:  # a linked container renders display:block, so the tile's column lives inside the link
        return box([inner], frame, hover={"boxShadow": "md"}, href=f"/course/{slug}")
    return box([inner], frame)

def track_row(name, line, items):
    return node("columns", {"ratio": "1:3", "stackAt": "tablet"},
                {"base": {"gap": 32, "paddingTop": 28, "paddingBottom": 28, "alignItems": "flex-start"},
                 "tablet": {"gap": 16}}, [
        box([h(name, 3, "1.5rem", "1.375rem"), p(line, "0.9375rem", maxw="260px")], {"gap": 8}),
        box([course_tile(*i) for i in items], {"display": "grid", "gridColumns": 4, "gap": 12},
            tablet={"gridColumns": 3}, mobile={"gridColumns": 2, "gap": 10}),
    ])

def map_rule():
    return node("divider", {}, {"base": {"marginTop": 0, "marginBottom": 0}})

tracks = section("Tracks", [
    anim(section_head("Ten courses, three tracks",
                 "Start where you are and keep going. Courses open one by one as their lessons are ready.",
                 ("All courses", "/courses"))),
    box([map_rule()] + [x for i, t in enumerate(TRACKS) for x in (anim(track_row(*t), "rise", 70 * i), map_rule())], {"gap": 0}),
], bg="$surface", anchor="tracks")

# ── 5. Why SanX Academy exists: the statement band ──────────────────────────
# SanX 2026-11-26 v2: the page's one dark band (fixed ink in both themes, like the footer), a pause
# between the course sections and the close. The orientation's founding line set large, then the
# SanX Method (Curriculum Handbook v4.0) as a five-step strip. Words only, no artwork.
INK, PAPER, INK_MUTED, INK_RULE, SIGNAL_ON_INK = "#141413", "#faf9f5", "#a3a3a0", "#3a3a37", "#dc9e83"
METHOD = [
    ("01", "Understand", "the problem"),
    ("02", "Choose", "suitable tools"),
    ("03", "Build", "a useful solution"),
    ("04", "Verify", "the result"),
    ("05", "Improve", "using evidence"),
]

def method_step(n, verb, rest):
    return box([
        node("divider", {}, {"base": {"marginTop": 0, "marginBottom": 10, "borderColor": INK_RULE}}),
        node("text", {"text": n}, {"base": {"fontFamily": "System Mono", "fontSize": "0.75rem", "color": SIGNAL_ON_INK}}),
        node("text", {"text": verb}, {"base": {"fontFamily": "heading", "fontSize": "1.625rem", "lineHeight": 1.1,
                                              "letterSpacing": "-0.03em", "color": PAPER}, "mobile": {"fontSize": "1.375rem"}}),
        tiny(rest, INK_MUTED, "500", "0.9375rem"),
    ], {"gap": 6}, mobile={"gap": 4})

why = node("section", {"tag": "section"}, {
    "base": {"paddingTop": 128, "paddingBottom": 128, "paddingLeft": 24, "paddingRight": 24, "backgroundColor": INK},
    "mobile": {"paddingTop": 72, "paddingBottom": 72, "paddingLeft": 20, "paddingRight": 20}},
    [wrap([
        box([
            # the quote is the section's heading (h2), so the page outline stays whole
            node("heading", {"text": "“More people can build software now. That means more people get to decide what’s worth building.”", "level": 2},
                 {"base": {"fontFamily": "heading", "fontSize": "3.25rem", "lineHeight": 1.08, "letterSpacing": "-0.035em",
                           "color": PAPER, "maxWidth": "980px"},
                  "tablet": {"fontSize": "2.5rem"}, "mobile": {"fontSize": "1.875rem"}}),
            tiny("Why we started SanX Academy, from the orientation film", INK_MUTED, "500", "0.9375rem"),
        ], {"gap": 20}) | {"animation": {"type": "rise", "delay": 0, "duration": 600}},
        box([
            box([node("text", {"text": "The SanX Method"},
                      {"base": {"fontFamily": "heading", "fontSize": "1.5rem", "lineHeight": 1.15, "color": PAPER}}),
                 tiny("How we work at SanX, and how every course teaches you to work.", INK_MUTED, "500", "0.9375rem")],
                {"gap": 6}),
            box([anim(method_step(*m), "rise", 70 * i) for i, m in enumerate(METHOD)], {"display": "grid", "gridColumns": 5, "gap": 20},
                tablet={"gridColumns": 3}, mobile={"gridColumns": 1, "gap": 16}),
        ], {"gap": 24}),
    ], gap=72)], name="Why", anchor="why")

# ── 6. Close: the first lesson, made concrete ───────────────────────────────
# SanX 2026-11-26 v2: the invitation on the left (one ink action), and on the right an "up next"
# card for the real first lesson (Course 01 lesson 1.1, 4:19 video; import_courses.py course01), the
# familiar LMS "continue" pattern. Its play block is drawn in ink (no image: the course thumbnail
# already appears in the courses section). The card opens the course.
def first_lesson_card():
    play = box([icon("PlayCircle", "$background", "2.5rem"),
                node("text", {"text": "4:19"}, {"base": {"fontFamily": "System Mono", "fontSize": "0.8125rem", "color": "$background"}})],
               {"gap": 8, "alignItems": "center", "justifyContent": "center", "backgroundColor": "$text",
                "width": "34%", "minWidth": "34%", "minHeight": "176px"},
               mobile={"width": "100%", "minWidth": "100%", "minHeight": "140px"})
    text = box([
        tiny("Course 01, lesson 1.1", "$muted", "500", "0.875rem"),
        node("text", {"text": "What AI can and cannot do"},
             {"base": {"fontFamily": "heading", "fontSize": "1.625rem", "lineHeight": 1.15, "letterSpacing": "-0.03em", "color": "$text"},
              "mobile": {"fontSize": "1.375rem"}}),
        p("How language models produce answers, what they are useful for, and why their output still needs your judgment.",
          "0.9375rem", maxw="100%"),
        box([fact("Student", "Beginner, no coding"), fact("Clock", "4 min video")],
            {"flexDirection": "row", "flexWrap": "wrap", "gap": 16, "paddingTop": 2}),
    ], {"gap": 8, "flexGrow": 1, "justifyContent": "center", "paddingTop": 22, "paddingRight": 24, "paddingBottom": 22, "paddingLeft": 24})
    # a linked container renders display:block, so the row lives inside the link
    inner = box([play, text], {"flexDirection": "row", "gap": 0, "alignItems": "stretch"},
                mobile={"flexDirection": "column"})
    return box([inner], {**PANEL, "gap": 0, "overflow": "hidden", "boxShadow": "md"},
               hover={"borderColor": "$text", "boxShadow": "lg"}, href=f"/course/{C3['slug']}")

close = section("Start", [
    node("columns", {"ratio": "2:3", "stackAt": "tablet"}, {"base": {"gap": 56, "alignItems": "center"}, "tablet": {"gap": 32}}, [
        anim(box([
            vis(box([h("Start with the first lesson", maxw="420px"),
                 p("Free, at your own pace, on laptop or phone. Your progress is saved as you go.", maxw="400px"),
                 box([btn("Create a free account", "/signup"), btn("Browse the courses", "#courses", "link", "")],
                     {"flexDirection": "row", "gap": 20, "alignItems": "center", "flexWrap": "wrap", "paddingTop": 8},
                     mobile={"flexDirection": "column", "alignItems": "stretch"})],
                {"gap": 16}), "logged_out"),
            vis(box([h("Pick up where you left off", maxw="420px"),
                 p("Your progress is saved on laptop and phone. Continue your course, or start the next one.", maxw="400px"),
                 box([btn("Continue learning", "/trail"), btn("Browse the courses", "#courses", "link", "")],
                     {"flexDirection": "row", "gap": 20, "alignItems": "center", "flexWrap": "wrap", "paddingTop": 8},
                     mobile={"flexDirection": "column", "alignItems": "stretch"})],
                {"gap": 16}), "logged_in"),
        ], {"gap": 0})),
        anim(first_lesson_card(), "rise", 90),
    ]),
], bg="$surface", pad=(120, 120))

# ── 7. Footer ───────────────────────────────────────────────────────────────
# SanX 2026-11-26 v2: built from plain blocks instead of the stock footer element. A sign-off line
# in the display face, then the brand (mark + name + one line) beside four link groups, then a
# bottom bar with the copyright line. Fixed ink in both
# themes. The copyright carries no year so it never goes stale (the stock element filled it in).
F_INK, F_PAPER, F_MUTED, F_RULE = "#141413", "#faf9f5", "#a3a3a0", "#30302e"

def flink(label, href, external=False):
    n = box([tiny(label, F_MUTED, "500", "0.9375rem")], {"gap": 0}, hover={"opacity": 0.65}, href=href)
    if external:
        n["props"]["newTab"] = True
    return n

FOOTER_VIS = {"/login": "logged_out", "/signup": "logged_out", "/trail": "logged_in"}

def fcol(title, links):
    items = []
    for l in links:
        n = flink(*l)
        if l[1] in FOOTER_VIS:  # sign-in links for guests, My learning for members
            n["visibility"] = FOOTER_VIS[l[1]]
        items.append(n)
    return box([tiny(title, F_PAPER, "600", "0.9375rem")] + items, {"gap": 10})

def frule():
    return node("divider", {}, {"base": {"marginTop": 0, "marginBottom": 0, "borderColor": F_RULE}})

footer = node("section", {"tag": "footer"}, {
    "base": {"paddingTop": 96, "paddingBottom": 40, "paddingLeft": 24, "paddingRight": 24, "backgroundColor": F_INK, "color": F_PAPER},
    "mobile": {"paddingTop": 64, "paddingBottom": 32, "paddingLeft": 20, "paddingRight": 20}},
    [wrap([
        node("text", {"text": "Learn to ship software with AI."},
             {"base": {"fontFamily": "heading", "fontSize": "4rem", "lineHeight": 1.02, "letterSpacing": "-0.04em",
                       "color": F_PAPER, "maxWidth": "1000px"},
              "tablet": {"fontSize": "3rem"}, "mobile": {"fontSize": "2.25rem"}}),
        frule(),
        node("columns", {"ratio": "1:2", "stackAt": "tablet"}, {"base": {"gap": 56}, "tablet": {"gap": 32}}, [
            box([
                hrow([node("image", {"src": "/brand/sanx-mark-white-tight.svg", "alt": "", "href": "", "newTab": False, "caption": ""},
                           {"base": {"width": "24px", "aspectRatio": "1/1", "objectFit": "contain"}}),
                      node("text", {"text": "SanX Academy"}, {"base": {"fontFamily": "heading", "fontSize": "1.5rem",
                                                                       "letterSpacing": "-0.02em", "color": F_PAPER}})], gap=10),
                tiny("The learning side of SanX, a software studio in Isabela, Philippines. Every course is free.",
                     F_MUTED, "500", "0.9375rem"),
            ], {"gap": 14}),
            box([
                fcol("Courses", [(C3["title"], f"/course/{C3['slug']}"), (C4["title"], f"/course/{C4['slug']}"),
                                 (C2["title"], f"/course/{C2['slug']}"),
                                 ("Practical AI-Augmented Engineering", f"/course/{C1['slug']}"), ("All courses", "/courses")]),
                fcol("Academy", [("How every course works", "#how-it-works"), ("The course map", "#tracks"),
                                 ("Verify a certificate", "/certificates/verify"),
                                 ("Terms of Service", "/terms"), ("Privacy Policy", "/privacy"),
                                 # SanX: AGPL-3.0 s.13, the running code for learners
                                 ("Source code", "https://github.com/itsmebryanjhade/sanx-academy-source", True)]),
                fcol("Account", [("Sign in", "/login"), ("Create an account", "/signup"), ("My learning", "/trail")]),
                fcol("SanX", [("sanx.dev", "https://www.sanx.dev", True), ("Toolkit", "https://www.sanx.dev/tools", True),
                              ("BuildLab", "https://www.sanx.dev/buildlab", True)]),
            ], {"display": "grid", "gridColumns": 4, "gap": 24}, tablet={"gridColumns": 4}, mobile={"gridColumns": 2, "gap": 28}),
        ]),
        frule(),
        box([
            tiny("© SanX. All courses are free.", F_MUTED, "500", "0.875rem"),
            # SanX 2026-11-26: the open-source (AGPL-3.0) footer link was removed at the user's request,
            # after the licence trade-off was explained. The repository LICENSE file is unchanged.
        ], {"flexDirection": "row", "justifyContent": "space-between", "alignItems": "center", "gap": 16, "flexWrap": "wrap"},
            mobile={"flexDirection": "column", "alignItems": "flex-start"}),
    ], gap=48)], name="Footer")

doc = {
    "schema": "lh.page", "version": 1,
    "theme": {"colors": {"primary": "#141413", "secondary": "#141413", "accent": "#a84f35", "background": "#faf9f5",
                         "surface": "#f0eee6", "text": "#141413", "muted": "#605d54", "border": "#e1ded5"},
              "fonts": {"heading": "brand", "body": "brand"}, "radius": "sm", "buttonStyle": "solid",
              "width": "normal", "density": "comfortable", "headingWeight": "500",
              "dark": {"primary": "#f3f0e8", "background": "#141413", "surface": "#1b1b1a", "text": "#f3f0e8",
                       "muted": "#a3a3a0", "border": "#30302e"}},
    "page": {}, "symbols": {}, "root": [hero, courses, how, tracks, why, close, footer],
}

if __name__ == "__main__":
    c = Client()
    oid = c.get("/orgs/slug/default")["id"]
    home = next(pg for pg in c.get(f"/landing/org/{oid}")["pages"] if pg["is_home"])
    page = c.get(f"/landing/pages/{home['page_uuid']}")
    d = c.put(f"/landing/pages/{home['page_uuid']}/draft", {"doc": doc, "base_revision": page["draft_revision"]})
    print("draft saved, revision", d.get("draft_revision"))
    r = c._raw("POST", f"/landing/pages/{home['page_uuid']}/publish",
               json.dumps({"label": "SanX Academy home v3", "base_revision": d.get("draft_revision")}).encode(),
               {"Content-Type": "application/json"})
    print("published version", r.get("published_version"))
