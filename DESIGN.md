---
name: SanX Academy
description: The engineering workflow of the AI era, taught in a familiar course platform dressed in the SanX company design system.
---

# Design System: SanX Academy

Adopted 2026-11-24: the academy uses the **SanX company design system** in full (source of truth: sanx.dev `docs/DESIGN_SYSTEM.md`). This file records how it maps onto the academy. When the two disagree, the company system wins.

## Overview

**Creative North Star: "The Well-Run Classroom, printed on SanX paper"**

The course-platform layout learners already know (video, curriculum, tabs, one clear next step), executed at the craft of Frontend Masters, Coursera, Linear and Udemy, and dressed as SanX: warm paper, ink, an editorial serif, near-square corners and editorial artwork. Nothing decorative competes with the lesson.

Voice line: **"Learn to ship software with AI."**

**Key characteristics:**
- Familiar layouts, executed precisely.
- Ink does the work: main actions are ink-filled, secondary actions are underlined links.
- Terracotta is a signal, not a brand wash: current lesson, progress, active state, focus.
- Rules and outlines instead of shadows; corners 3–4px.
- Light by default, dark available and complete.
- Honest content: no invented numbers, ratings, reviews or badges.

## Colors

| Token | Light | Dark | Use |
|---|---|---|---|
| background | `#faf9f5` (warm paper) | `#141413` | page ground |
| surface / muted | `#f0eee6` | `#1b1b1a` | alternate bands, panels |
| foreground (ink) | `#141413` | `#f3f0e8` | text, main buttons |
| muted-foreground | `#605d54` | `#a3a3a0` | secondary text |
| border | `#e1ded5` | `#30302e` | rules, outlines |
| signal (terracotta) | `#a84f35` | `#dc9e83` | current lesson, progress, active, focus |

Where they are set:
- Org theme (`scripts/sanx/apply_theme.py`): `color` `#a84f35`, `accent_color` `#141413` (ink), `dark_accent` `#f3f0e8`, `neutral: "neutral"` (a warm tone is applied inline and stays light in dark mode, so the warmth comes from the homepage doc and emails instead).
- Homepage (`scripts/sanx/apply_home.py`): the doc theme carries the full table above.
- Email (`apps/api/src/services/email/theme.py`): the `INK` tokens.

### Named rules
**The Ink Rule.** The main action is ink (`#141413` fill, warm-white text; inverted in dark). Never terracotta, never blue.
**The Signal Rule.** Terracotta marks where the learner is or what is active. It never fills buttons, headings or backgrounds.
**The No-Blue Rule.** No blue accent anywhere.

## Typography

- **Headings and wordmark:** Newsreader (serif), weight 500 (site uses 460), tight tracking (about −0.04em), line-height about 1.02 on display sizes.
- **Body, UI, buttons, navigation:** Archivo.
- **Mono:** system monospace for durations, counts and code only.

## Layout

App shell: top bar; on learning screens a collapsible curriculum sidebar and a centred lesson column; on phones a drawer, a bottom tab bar and a docked primary action. Homepage: one idea per section, alternating paper and muted bands, soft-black footer (`#141413`) in both themes.

## Elevation & depth

Flat. Structure from 1px rules and tonal bands. Shadows only on overlays (menus, dialogs, drawers, toasts) and the one floating lesson window in the homepage hero (`md`).

## Shapes

- Buttons and workspaces: 4px (`.site-button`). Editorial frames and images: 3px.
- Org theme: `radius: "sharp"`, `button_shape: "square"`, `card_style: "border"`, `elevation: "flat"`.
- Avatars and progress bars may be round.

## Imagery

- Editorial artwork from sanx.dev (`public/editorial`): `learning` (hero plate) and `verification` (the "verify" statement), in `apps/web/public/brand/home/`.
- Real frames from SanX Academy's own lesson videos for the course cards and the hero lesson window.
- No stock photos of people; no AI-generated filler.

## Logo

The angular X mark (ink spine, terracotta wings) plus a Newsreader wordmark. Files in `apps/web/public/brand/` (`sanx-wordmark.*` on light, `sanx-wordmark-white.svg` on dark). The header swaps to the white wordmark in dark mode (`OrgMenu.tsx`, SanX change).

## Do's and Don'ts

### Do
- Keep one ink main action per screen; make the second action an underlined link.
- Show where the learner is (current lesson, progress) in terracotta on every learning screen.
- Keep layouts familiar: a Udemy or Coursera learner should know where everything is.

### Don't
- Don't use blue, gradients, glass effects or heavy shadows.
- Don't round corners past 4px on panels and buttons.
- Don't show fake learner counts, ratings, reviews, testimonials or badges.
- Don't use eyebrow labels above headings.
