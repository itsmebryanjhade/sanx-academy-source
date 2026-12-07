import sys
sys.path.insert(0, sys.argv[1])
from sanx_admin import Client
c = Client()
org = c.get("/orgs/slug/default")
print(c.put(f"/orgs/{org['id']}/config/email_sender_name", email_sender_name="SanX Academy"))
