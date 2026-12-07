"""Small admin client for the local SanX Academy API (stdlib only).
Reads admin email/password from apps/api/.env; never prints them."""
import json, sys, pathlib, urllib.request, urllib.parse, urllib.error

API = "http://localhost:1338/api/v1"
ENV = pathlib.Path.home() / "sanx-academy/apps/api/.env"

def env():
    out = {}
    for line in ENV.read_text(encoding="utf-8-sig").splitlines():
        if line.strip() and not line.lstrip().startswith("#") and "=" in line:
            k, v = line.split("=", 1); out[k.strip()] = v.strip()
    return out

class Client:
    def __init__(self):
        self.login()

    def login(self):
        e = env()
        body = urllib.parse.urlencode({"username": e["LEARNHOUSE_INITIAL_ADMIN_EMAIL"], "password": e["LEARNHOUSE_INITIAL_ADMIN_PASSWORD"]}).encode()
        r = self._raw("POST", "/auth/login", body, {"Content-Type": "application/x-www-form-urlencoded"}, auth=False)
        tok = r.get("tokens", {}).get("access_token") or r.get("access_token")
        if not tok: raise SystemExit("login: no access token in response keys " + ",".join(r.keys()))
        self.token = tok

    def _raw(self, method, path, data=None, headers=None, auth=True, _retry=True):
        h = dict(headers or {})
        if auth: h["Authorization"] = "Bearer " + self.token
        req = urllib.request.Request(API + path, data=data, method=method, headers=h)
        try:
            with urllib.request.urlopen(req, timeout=1800) as resp:  # SanX: big lesson videos go on to R2 within the request
                txt = resp.read().decode() or "null"
                return json.loads(txt) if txt[:1] in "{[n\"tf0123456789-" else txt
        except urllib.error.HTTPError as err:
            if err.code == 401 and auth and _retry:  # access token expired mid-run: log in again once
                self.login()
                return self._raw(method, path, data, headers, auth, _retry=False)
            raise SystemExit(f"{method} {path} -> {err.code}: {err.read().decode()[:400]}")

    def upload(self, method, path, field, file_path, content_type="image/png"):
        """multipart/form-data with one file field."""
        import uuid
        p = pathlib.Path(file_path); b = uuid.uuid4().hex
        body = (f"--{b}\r\nContent-Disposition: form-data; name=\"{field}\"; filename=\"{p.name}\"\r\n"
                f"Content-Type: {content_type}\r\n\r\n").encode() + p.read_bytes() + f"\r\n--{b}--\r\n".encode()
        return self._raw(method, path, body, {"Content-Type": f"multipart/form-data; boundary={b}"})

    def get(self, path): return self._raw("GET", path)
    def put(self, path, obj=None, **q):
        qs = ("?" + urllib.parse.urlencode(q)) if q else ""
        data = json.dumps(obj).encode() if obj is not None else None
        return self._raw("PUT", path + qs, data, {"Content-Type": "application/json"} if data else {})

if __name__ == "__main__":
    c = Client()
    org = c.get("/orgs/slug/" + (sys.argv[1] if len(sys.argv) > 1 else "default"))
    print(json.dumps({"id": org["id"], "slug": org["slug"], "name": org["name"],
                      "customization": org.get("config", {}).get("config", {}).get("customization", {})}, indent=1)[:3000])
