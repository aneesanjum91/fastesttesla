"""Module 1: public website + anonymous access to the REST API."""
from helpers import *

G = "public"
anon = client()
for path, exp in [("/", 200), ("/post/welcome-from-the-cms", 200), ("/post/does-not-exist-xyz", 404),
                  ("/category/does-not-exist-xyz", 404), ("/admin/login", 200)]:
    s, _, _, _ = req(anon, "GET", path); check(G, f"GET {path} = {exp}", s == exp, f"got {s}")

s, _, html, _ = req(anon, "GET", "/")
check(G, "homepage contains the site name", "Fastest Tesla" in html)
visible = re.sub(r"<script.*?</script>", "", html, flags=re.S)
check(G, "homepage visible HTML has no 'undefined' / '[object Object]' / 'NaN'", not any(x in visible for x in ("undefined", "[object Object]", ">NaN<")))

# dashboard must require login
for p in ["/dashboard", "/dashboard/posts", "/dashboard/users", "/dashboard/permissions", "/dashboard/tokens",
          "/dashboard/ads", "/dashboard/settings", "/dashboard/categories", "/dashboard/media"]:
    s, _, _, h = req(anon, "GET", p)
    check(G, f"anonymous {p} is redirected to login", s in (302, 307, 308) and "login" in (h.get("location") or ""), f"{s} {h.get('location')}")

# anonymous REST access
s, js, _, _ = req(anon, "GET", "/api/posts"); check(G, "anon /api/posts returns only published", s == 200 and all(d.get("_status") == "published" for d in js["docs"]))
s, _, _, _ = req(anon, "GET", "/api/users"); check(G, "anon /api/users denied", s in (401, 403), s)
s, _, _, _ = req(anon, "POST", "/api/posts", post_body("anon post")); check(G, "anon cannot create posts", s in (401, 403), s)
s, _, _, _ = req(anon, "POST", "/api/ads", {"name": "x", "slotId": "x", "page": "homepage"}); check(G, "anon cannot create ads", s in (401, 403), s)
s, _, _, _ = req(anon, "POST", "/api/categories", {"name": "x"}); check(G, "anon cannot create categories", s in (401, 403), s)
s, _, _, _ = req(anon, "POST", "/api/media", {}); check(G, "anon cannot upload", s in (401, 403), s)
s, _, _, _ = req(anon, "POST", "/api/globals/site-settings", {"siteTitle": "x"}); check(G, "anon cannot change settings", s in (401, 403), s)
s, _, _, _ = req(anon, "GET", "/api/posts/versions"); check(G, "anon cannot read post versions", s in (401, 403), s)

# informational exposure (by design today, review whether you want it)
s, js, _, _ = req(anon, "GET", "/api/ads?limit=1")
check(G, "anon can NOT read ad code/stats (currently ads.read = everyone)", s != 200, "ads collection is world-readable: snippet, click URLs and stats are public")
s, js, _, _ = req(anon, "GET", "/api/globals/site-settings")
info("public site-settings fields: " + str(sorted(js.keys())) if js else "n/a")

# security headers (informational)
_, _, _, h = req(anon, "GET", "/")
for hd in ["x-frame-options", "content-security-policy", "x-content-type-options", "referrer-policy"]:
    check(G, f"security header present: {hd}", h.get(hd) is not None, "missing")

sys.exit(summary())
