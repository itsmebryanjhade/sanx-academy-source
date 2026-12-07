"""Give every course certificate the SanX Academy design (style "sanx").

Only the style changes; names, descriptions and signers stay as they are.
Already-issued certificates follow automatically, because a certificate is
drawn from its course's certification settings when it is viewed.

Usage (app running): python3 scripts/sanx/apply_certificates.py scripts/sanx [org_slug]
Safe to re-run.
"""
import json, sys, pathlib

sys.path.insert(0, sys.argv[1] if len(sys.argv) > 1 else str(pathlib.Path(__file__).parent))
from sanx_admin import Client

SLUG = sys.argv[2] if len(sys.argv) > 2 else "default"
STYLE = "sanx"

c = Client()
org = c.get(f"/orgs/slug/{SLUG}")
courses = c.get(f"/courses/org_slug/{SLUG}/page/1/limit/100")
for course in courses:
    certs = c.get(f"/certifications/course/{course['course_uuid']}?org_id={org['id']}") or []
    if not certs:
        print(f"- {course['name']}: no certificate configured")
    for cert in certs:
        config = dict(cert.get("config") or {})
        if config.get("certificate_pattern") == STYLE:
            print(f"= {course['name']}: already {STYLE}")
            continue
        config["certificate_pattern"] = STYLE
        c._raw(
            "PUT",
            f"/certifications/{cert['certification_uuid']}",
            json.dumps({"config": config}).encode(),
            {"Content-Type": "application/json"},
        )
        print(f"+ {course['name']}: style set to {STYLE}")
