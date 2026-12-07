"""Name and describe the organization as SanX Academy (slug unchanged)."""
import sys
sys.path.insert(0, sys.argv[1])
from sanx_admin import Client

c = Client()
org = c.get("/orgs/slug/default")
r = c.put(f"/orgs/{org['id']}", {
    "name": "SanX Academy",
    "description": "Learn to ship software with AI.",
    "about": "SanX builds software. SanX Academy teaches the engineering workflow behind it: build real software, work with AI, and think like an engineer.",
})
print("name:", r["name"], "| slug:", r["slug"])
