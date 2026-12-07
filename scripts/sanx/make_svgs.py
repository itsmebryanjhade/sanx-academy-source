"""Build SanX Academy brand SVGs from the SanX design system (2026-11: angular X mark).

Mark geometry: sanx.dev frontend/lib/brand-mark.mjs (viewBox 0 0 32 32, an ink spine and two accent wings).
Wordmark: Newsreader (the editorial/wordmark face), converted to outlines so it renders the same in <img> tags.
"""
import io, sys, urllib.request, pathlib
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
FONT_URL = "https://github.com/google/fonts/raw/main/ofl/newsreader/Newsreader%5Bopsz,wght%5D.ttf"
cache = OUT.parent / "Newsreader.ttf"
if not cache.exists():
    cache.write_bytes(urllib.request.urlopen(FONT_URL, timeout=60).read())
font = instantiateVariableFont(TTFont(io.BytesIO(cache.read_bytes())), {"wght": 460, "opsz": 72})
gs, cmap, hmtx = font.getGlyphSet(), font.getBestCmap(), font["hmtx"]
UPM = font["head"].unitsPerEm
CAP = font["OS/2"].sCapHeight
DESC = abs(font["OS/2"].sTypoDescender)

# SanX design system tokens
INK, INK_DARK = "#141413", "#f3f0e8"          # --foreground light / dark
WING, WING_DARK = "#a34e35", "#dc9e83"        # --logo-accent light / dark
MUTED, MUTED_DARK = "#605d54", "#a3a3a0"      # --muted-foreground
PAPER = "#faf9f5"                              # --background
SIGNAL = "#a84f35"                             # --signal
SPINE = "M4 4h5.75L28 22.25V28h-5.75L4 9.75Z"
WINGS = ["M22.25 4H28v5.75l-4.8 4.8-5.75-5.75Z", "M4 22.25l4.8-4.8 5.75 5.75L9.75 28H4Z"]

def text_path(s, size, x0, baseline, tracking=-0.02):
    scale = size / UPM; x = x0; pen = SVGPathPen(gs)
    for ch in s:
        g = cmap[ord(ch)]
        gs[g].draw(TransformPen(pen, (scale, 0, 0, -scale, x, baseline)))
        x += hmtx[g][0] * scale + tracking * size
    return pen.getCommands(), x

def mark(spine, wing, tx=0, ty=0, k=1.0):
    return (f'<g transform="translate({tx} {ty}) scale({k})"><path d="{SPINE}" fill="{spine}"/>'
            + "".join(f'<path d="{w}" fill="{wing}"/>' for w in WINGS) + "</g>")

def svg(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" fill="none">\n{body}\n</svg>\n'

def write(name, content):
    (OUT / name).write_text(content, encoding="utf-8"); print("wrote", name)

# 1) Mark only, padded to 2:1 (LearnHouse's lrn.svg slots are 304x152)
for name, s, w in [("sanx-mark.svg", INK, WING), ("sanx-mark-white.svg", INK_DARK, WING_DARK)]:
    k = 152 / 32 * 0.86
    write(name, svg(304, 152, mark(s, w, tx=(304 - 32 * k) / 2, ty=(152 - 32 * k) / 2, k=k)))

# 2) Wordmark: mark + "SanX" + "Academy" in Newsreader
def wordmark(spine, wing, t1, t2):
    size = 132
    k = (CAP * size / UPM) * 1.18 / 32          # mark slightly taller than the capitals
    m = 32 * k
    baseline = m / 2 + (CAP * size / UPM) / 2 + 6
    d1, x = text_path("SanX", size, m + 0.34 * size, baseline)
    d2, x = text_path("Academy", size, x + 0.24 * size, baseline)
    h = int(baseline + DESC * size / UPM + 8)
    body = mark(spine, wing, 0, baseline - (CAP * size / UPM) / 2 - m / 2, k) + f'\n<path d="{d1}" fill="{t1}"/>\n<path d="{d2}" fill="{t2}"/>'
    return svg(int(x + 8), h, body)

write("sanx-wordmark.svg", wordmark(INK, WING, INK, MUTED))
write("sanx-wordmark-white.svg", wordmark(INK_DARK, WING_DARK, INK_DARK, MUTED_DARK))
GREY = "#a3a3a0"
write("sanx-wordmark-grey.svg", wordmark(GREY, GREY, GREY, GREY))

# 3) Share card (1200x630): paper, wordmark, the academy line in Newsreader, artwork slot on the right (composited later)
def og():
    W, H = 1200, 630
    k = 1.45
    tag, _ = text_path("SanX Academy", 52, 64 + 32 * k + 22, 108)
    t1, _ = text_path("Learn to ship", 60, 64, 300, tracking=-0.045)
    t2, _ = text_path("software with AI.", 60, 64, 368, tracking=-0.045)
    foot, _ = text_path("ACADEMY.SANX.DEV", 18, 64, 590, tracking=0.12)
    body = (f'<rect width="{W}" height="{H}" fill="{PAPER}"/>' + mark(INK, WING, 64, 112 - 23 - 16 * k + 8, k)
            + f'<path d="{tag}" fill="{INK}"/><path d="{t1}" fill="{INK}"/><path d="{t2}" fill="{INK}"/>'
            + f'<rect x="64" y="556" width="434" height="1" fill="#cec9bd"/><path d="{foot}" fill="{MUTED}"/>')
    return svg(W, H, body)
write("sanx-og-base.svg", og())
