"""Author art-course-path.svg: the academy's version of the sanx.dev process plate
(SanX-Company-2/frontend/components/art/process-plate.tsx): same paper, grid, sage field,
orbit lines and terracotta route, redrawn for the four steps of every course (watch,
practise, check, certificate), static, with the paper grain embedded so it works as <img>.

    python make_course_path.py <paper-grain.png> <out.svg>
"""
import base64, sys

grain_png, out = sys.argv[1], sys.argv[2]
grain = base64.b64encode(open(grain_png, "rb").read()).decode()

route = "M70 246C122 246 150 186 214 194S300 238 372 160 468 98 530 102"
stops = [(70, 246), (214, 194), (372, 160), (530, 102)]

# Each stop is a <g class="sx-stop"> so the homepage scroll scene (SanxScenes) can mark it reached
# or current once the SVG is inlined; as a plain <img> it shows the finished state below.
dots = []
for i, (x, y) in enumerate(stops):
    last = i == len(stops) - 1
    g = [f'<g class="sx-stop" data-i="{i}">',
         f'<circle class="sx-ring" cx="{x}" cy="{y}" r="13" fill="none" stroke="#963f2a" stroke-width="1.4" opacity="{1 if last else .55}"/>']
    if last:  # the destination: a second ring and a filled centre
        g.append(f'<circle class="sx-ring-outer" cx="{x}" cy="{y}" r="21" fill="none" stroke="#963f2a" stroke-width="1" opacity=".5"/>')
    g.append(f'<circle class="sx-dot" cx="{x}" cy="{y}" r="5.5" fill="{"#963f2a" if last else "#fbf8f0"}" stroke="#554935" stroke-width="1.2"/>')
    g.append('</g>')
    dots.append(''.join(g))

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 596 336" role="img" aria-label="A route through four stops, from the first lesson to the certificate">
<!-- SanX Academy: the course path. Redrawn from the sanx.dev process plate (components/art/process-plate.tsx); scripts/sanx (see apply_home.py). -->
<defs>
<pattern id="g" width="23" height="23" patternUnits="userSpaceOnUse"><path d="M23 0H0V23" fill="none" stroke="#514e3b" stroke-opacity=".28" stroke-width=".85"/></pattern>
<pattern id="f" width="90" height="90" patternUnits="userSpaceOnUse"><image width="90" height="90" href="data:image/png;base64,{grain}" xlink:href="data:image/png;base64,{grain}"/></pattern>
</defs>
<path fill="#e8dcc0" d="M0 0H596V336H0Z"/>
<path fill="#b4ba9b" d="M359 0H596V336H291L324 218 330 154Z"/>
<path fill="url(#g)" d="M0 0H596V336H0Z"/>
<path d="M32 31H564V306H32Z" fill="none" stroke="#57523d" stroke-width="1" opacity=".55"/>
<g transform="rotate(-16 303 171)" fill="none" stroke="#494d37" opacity=".42">
<ellipse cx="303" cy="171" rx="192" ry="101" stroke-width="1.35"/>
<ellipse cx="303" cy="171" rx="176" ry="86" stroke-width=".7"/>
<ellipse cx="303" cy="171" rx="200" ry="109" stroke-width=".74" stroke-dasharray="2 4"/>
</g>
<path fill="url(#f)" opacity=".82" d="M0 0H596V336H0Z"/>
<path d="{route}" fill="none" stroke="#5a5d48" stroke-width="2" stroke-dasharray="3 6" opacity=".6"/>
<path class="sx-route" d="{route}" pathLength="1" stroke-dasharray="1 1" fill="none" stroke="#963f2a" stroke-width="3.4" stroke-linecap="round"/>
{''.join(dots)}
<path d="M515 267v17m-9-8h18M71 61v17m-9-8h18" fill="none" stroke="#62523e" stroke-width="1.3" opacity=".65"/>
</svg>
'''
open(out, "w", encoding="utf-8").write(svg)
print("wrote", out, len(svg), "bytes")
