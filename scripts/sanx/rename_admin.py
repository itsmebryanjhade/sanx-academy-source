"""Show the admin account (the author of every course) as "SanX Academy" instead of "admin".

Sets first/last name (what course pages and search show), the username (the "@..." line)
and the SanX icon as its picture. Sign-in uses the email, which is not changed.
"""
import sys
sys.path.insert(0, sys.argv[1])
from sanx_admin import Client

NAME = {"first_name": "SanX", "last_name": "Academy", "username": "sanx"}
ICON = sys.argv[1] + "/../../apps/web/public/brand/sanx-icon-512.png"

c = Client()
me = c.get("/users/profile")
body = {"username": NAME["username"], "first_name": NAME["first_name"], "last_name": NAME["last_name"],
        "email": me["email"], "bio": me.get("bio") or "SanX Academy teaches people to ship software with AI."}
u = c.put(f"/users/{me['id']}", body)
print("name:", u["first_name"], u["last_name"], "| username:", u["username"])
a = c.upload("PUT", f"/users/update_avatar/{me['id']}", "avatar_file", ICON, "image/png")
print("avatar:", "set" if a.get("avatar_image") else a)
