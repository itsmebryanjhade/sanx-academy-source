# SanX Academy scripts

Run from Ubuntu (WSL) in `~/sanx-academy` with the app running (`npm run dev`).
Python scripts take their own folder as the first argument, e.g.
`python3 scripts/sanx/apply_theme.py scripts/sanx`. All are safe to re-run.

| Script | What it does |
|---|---|
| `build-brand.sh` | Rebuilds the SanX logos, favicon, email marks and share image from the sanx.dev mark (Archivo 600 outlines) into `apps/web/public`. |
| `apply_theme.py` | Org theme = SanX company design system (ink main actions, terracotta #a84f35 signal, Newsreader headings, Archivo body, sharp corners). |
| `import_courses.py` | Imports a course: `course1`, `course2` (workshops, from sanx.dev via `sanx-render/run_import.sh`), `course01` AI Foundations for Modern Work and `course03` Frontend Development with AI Agents (videos from the team's Google Drive, staged by `scripts/sanx/stage_lessons.mjs` into `sanx-render/lessons/`, full quality). `--replace` swaps an existing copy (course01 also removes the old AI Fluency). Don't start the app a second time while it runs. Videos over 9 minutes are cut (lossless, at chapter boundaries) into 4–8 minute parts, one page each ("1.4 … · Part 1 of 4"); objective, sources and worksheets sit on part 1. No quiz after each lesson; each module ends with one 10-question graded test (questions in `docs/sanx/quizzes/`, see its README). |
| `apply_org.py` | Org name and description. |
| `rename_admin.py` | Shows the admin account (author of every course) as "SanX Academy" (@sanx) with the SanX icon, instead of "admin". Sign-in email unchanged. |
| `apply_setup.py` | Uploads logo, square logo, favicon, share image; turns off extra features and AI. |
| `apply_home.py` | Builds and publishes the home page (copy from sanx.dev `lib/academy.ts`). |
| `apply_auth_seo.py` | Login/sign-up panel text and default SEO description. |
| `sender_name.py` | Email sender name "SanX Academy". |
| `watermark_off.py` | Hides the "Made with" badge. |
| `copy_storage_to_r2.py` | Copies every stored file (logos, thumbnails, lesson videos) from the current storage to Cloudflare R2 and checks each arrived with the same size. Reads `R2_*` keys from `apps/api/.env`, prints no secrets; `--dry-run` only counts. Run with `apps/api/.venv/bin/python -I`. |
| `empty_old_storage.py` | After the move to R2: deletes files from the old storage (the `#old:` lines in `apps/api/.env`) that are safely in R2 with the same size; lists anything else and keeps it. Reports only unless `--delete`. Used once on 2026-12-07 (old Supabase bucket emptied). |
| `apply_certificates.py` | Gives every course certificate the SanX Academy design (style `sanx`); other settings unchanged. |

`sanx_admin.py` logs in with `LEARNHOUSE_INITIAL_ADMIN_EMAIL` / `_PASSWORD` from `apps/api/.env`.
