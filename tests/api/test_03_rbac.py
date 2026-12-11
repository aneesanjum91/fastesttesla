"""Module 3: roles - admin / editor / author permissions."""
from helpers import *

G = "rbac"
# The seeded user must be an admin. bootstrap() promotes it only when MONGO_URI is set.
c, s, _ = login(*ADMIN); _, me, _, _ = req(c, "GET", "/api/users/me")
check(G, "seeded admin@example.com really has the 'admin' role", "admin" in (me["user"].get("roles") or []), f"roles={me['user'].get('roles')}  (seed.ts creates it without roles -> default 'author')")

ctx = bootstrap(); admin, author, editor, ids = ctx["admin"], ctx["author"], ctx["editor"], ctx["ids"]
s, js, _, _ = req(author, "POST", "/api/posts?draft=true", post_body("Author draft " + STAMP, "draft")); check(G, "author can create a draft", s == 201)
pid = js["doc"]["id"]
check(G, "author can update own post", req(author, "PATCH", f"/api/posts/{pid}?draft=true", {"title": "Author edit " + STAMP})[0] == 200)
check(G, "author CANNOT delete posts", req(author, "DELETE", f"/api/posts/{pid}")[0] in (401, 403))
_, me, _, _ = req(author, "PATCH", f"/api/users/{ids['author']}", {"roles": ["admin"]}); _, me, _, _ = req(author, "GET", "/api/users/me")
check(G, "author cannot promote self to admin", "admin" not in (me["user"].get("roles") or []), me["user"].get("roles"))
check(G, "author cannot create users", req(author, "POST", "/api/users", {"email": f"x{STAMP}@t.io", "password": PW, "roles": ["admin"]})[0] in (401, 403))
check(G, "author cannot edit another user", req(author, "PATCH", f"/api/users/{ids['editor']}", {"name": "pwned"})[0] in (401, 403, 404))
check(G, "author cannot delete a user", req(author, "DELETE", f"/api/users/{ids['editor']}")[0] in (401, 403, 404))
check(G, "author cannot change site settings", req(author, "POST", "/api/globals/site-settings", {"siteTitle": "hacked"})[0] in (401, 403))
_, js, _, _ = req(author, "GET", "/api/ads?limit=1"); ad = js["docs"][0]
check(G, "author cannot edit ads", req(author, "PATCH", f"/api/ads/{ad['id']}", {"snippet": "x"})[0] in (401, 403))
check(G, "author cannot create categories", req(author, "POST", "/api/categories", {"name": "A" + STAMP})[0] in (401, 403))
s, js, _, _ = req(author, "GET", "/api/users"); info(f"author can list {js.get('totalDocs')} users (users.read = any logged-in user)")
s, js, _, _ = req(author, "GET", f"/api/users/{ids['editor']}"); check(G, "author cannot read another user's apiKey", not (js and js.get("apiKey")))

check(G, "editor can create category", req(editor, "POST", "/api/categories", {"name": "EditorCat" + STAMP})[0] == 201)
check(G, "editor can edit ads", req(editor, "PATCH", f"/api/ads/{ad['id']}", {"description": ad.get("description") or "d"})[0] == 200)
check(G, "editor can change site settings", req(editor, "POST", "/api/globals/site-settings", {"siteTitle": "Fastest Tesla"})[0] == 200)
check(G, "editor cannot create users", req(editor, "POST", "/api/users", {"email": f"y{STAMP}@t.io", "password": PW, "roles": ["admin"]})[0] in (401, 403))
check(G, "editor can delete posts", req(editor, "DELETE", f"/api/posts/{pid}")[0] == 200)
check(G, "editor cannot grant roles", req(editor, "PATCH", f"/api/users/{ids['editor']}", {"roles": ["admin"]})[0] in (200, 403))
_, me, _, _ = req(editor, "GET", "/api/users/me"); check(G, "...and editor is still not admin", "admin" not in me["user"]["roles"], me["user"]["roles"])
check(G, "admin can create users", req(admin, "POST", "/api/users", {"email": f"z{STAMP}@t.io", "password": PW, "roles": ["author"]})[0] == 201)

# dashboard route protection by role (page-level redirects)
# every dashboard page calls requireUser() with no role, so the page itself is open to any logged-in user
for pth in ["/dashboard/users", "/dashboard/permissions", "/dashboard/settings", "/dashboard/ads"]:
    s, _, _, h = req(author, "GET", pth)
    check(G, f"author is redirected away from {pth} (admin/editor area)", s in (302, 307, 308), f"page returned {s}: route is not role-gated (data is still limited by collection access, but the UI is exposed)")
sys.exit(summary())
