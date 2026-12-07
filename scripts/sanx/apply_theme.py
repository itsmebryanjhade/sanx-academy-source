"""Apply the SanX design system (2026-11, sanx.dev docs/DESIGN_SYSTEM.md) as the organization theme.

Main actions are ink (the company's .site-button: --foreground fill), headings are Newsreader,
corners stay close to square. The terracotta signal (#a84f35) is the org brand colour; it marks
active states, not buttons.
"""
import json, sys
sys.path.insert(0, sys.argv[1])
from sanx_admin import Client

THEME = {
    "color": "#a84f35",          # --signal (light): active states, arrows, diagram accents
    "font": "Archivo",           # body, UI, buttons, navigation
    "theme": {
        "preset": "custom",
        "accent_mode": "custom",
        "accent_color": "#141413",  # --foreground: filled main actions and progress (ink)
        "dark_accent": "#f3f0e8",   # --foreground (dark)
        "header_style": "white",
        "radius": "sharp",          # editorial frames 3px, workspaces 4px
        "heading_font": "Newsreader",  # editorial headings and wordmark
        "heading_weight": "500",    # closest step to the site's 460
        "button_style": "solid",
        "button_shape": "square",
        "card_style": "border",     # rules and outlines, not shadows
        "elevation": "flat",
        "density": "comfortable",
        "background": "plain",
        "secondary_color": "#a84f35",
        "neutral": "neutral",       # no inline page tone: a warm/cool tone stays light in dark mode
        "type_scale": "default",
        "link_style": "underline",  # .site-link: underlined secondary actions
        "header_layout": "standard",
        "footer_style": "simple",
        "image_style": "framed",
        "public_scheme": "visitor",
    },
}

c = Client()
org = c.get("/orgs/slug/default")
print(json.dumps(c.put(f"/orgs/{org['id']}/config/theme", THEME))[:200])
t = c.get("/orgs/slug/default")["config"]["config"]["customization"]
print("color:", t["general"]["color"], "font:", t["general"]["font"], "heading:", t["theme"]["heading_font"], "accent:", t["theme"]["accent_color"])
