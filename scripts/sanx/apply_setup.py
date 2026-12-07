"""Phase 3 org setup: logos, share image, simplified feature set, AI off."""
import sys, pathlib
sys.path.insert(0, sys.argv[1])
from sanx_admin import Client

BRAND = pathlib.Path.home() / "sanx-academy/apps/web/public/brand"
c = Client()
oid = c.get("/orgs/slug/default")["id"]

# Logos (stored in Supabase Storage through the API)
for path, field, f in [
    ("logo", "logo_file", "sanx-wordmark.png"),
    ("square_logo", "square_logo_file", "sanx-icon-512.png"),
    ("favicon", "favicon_file", "sanx-favicon-64.png"),
    ("thumbnail", "thumbnail_file", "sanx-og.png"),
]:
    r = c.upload("PUT", f"/orgs/{oid}/{path}", field, BRAND / f)
    print(f"{path:12} ->", str(r)[:90])

# Simple academy: courses + certificates only
for feat in ["communities", "podcasts", "paths", "boards", "playgrounds", "folders", "live_sessions", "newsletter", "payments"]:
    try:
        r = c.put(f"/orgs/{oid}/config/features/{feat}", enabled="false")
        print(f"off {feat:14}", str(r)[:60])
    except SystemExit as e:
        print(f"skip {feat:13}", str(e)[:120])

print("ai off      ->", str(c.put(f"/orgs/{oid}/config/ai", ai_enabled="false", copilot_enabled="false"))[:80])
