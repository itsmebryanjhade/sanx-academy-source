"""Login/sign-up panel text and default SEO description for SanX Academy."""
import sys
sys.path.insert(0, sys.argv[1])
from sanx_admin import Client
c = Client()
oid = c.get("/orgs/slug/default")["id"]
print(c.put(f"/orgs/{oid}/config/auth_branding", {
    "welcome_message": "Learn to ship software with AI.",
    "background_type": "gradient", "background_image": "", "text_color": "light",
    "unsplash_photographer_name": "", "unsplash_photographer_url": "", "unsplash_photo_url": "",
}))
seo = c.get("/orgs/slug/default")["config"]["config"]["customization"]["seo"]
seo.update({
    "default_meta_description": "Free SanX Academy courses: learn to ship software with AI, from AI fluency to planning the change, directing coding agents and verifying what ships.",
    "default_meta_title_suffix": " | SanX Academy",
    "organization_type": seo.get("organization_type") or "",
})
try:
    print(str(c.put(f"/orgs/{oid}/config/seo", seo))[:120])
except SystemExit as e:
    print("seo skipped:", str(e)[:300])
