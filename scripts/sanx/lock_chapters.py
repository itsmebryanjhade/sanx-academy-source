"""Make every chapter of every SanX course members-only (signed-in learners).
Course overview pages stay public; lessons need an account.
    python3 scripts/sanx/lock_chapters.py scripts/sanx"""
import sys
sys.path.insert(0, sys.argv[1])
from sanx_admin import Client

c = Client()
for co in c.get("/courses/org_slug/default/page/1/limit/100"):
    meta = c.get(f"/courses/{co['course_uuid']}/meta")
    for ch in meta.get("chapters", []):
        if ch.get("lock_type") != "authenticated":
            c.put(f"/chapters/{ch['id']}", {"lock_type": "authenticated"})
    print(f"{co['name'][:50]}: {len(meta.get('chapters', []))} chapters members-only")
