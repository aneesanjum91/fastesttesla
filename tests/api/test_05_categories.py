"""Module 5: categories - tree rules, slugs, rename cascade, delete protection, public pages."""
from helpers import *

G = "categories"
ctx = bootstrap(need_users=False); admin = ctx["admin"]; anon = client()
s, js, t, _ = req(admin, "POST", "/api/categories", {"name": "Cat A " + STAMP}); check(G, "create main category", s == 201, t[:150]); cid = js["doc"]["id"]
check(G, "slug auto-generated", js["doc"]["slug"] == "cat-a-" + STAMP, js["doc"]["slug"])
check(G, "default colour valid hex", re.match(r"^#[0-9a-f]{6}$", js["doc"]["color"], re.I) is not None)
check(G, "duplicate name rejected", req(admin, "POST", "/api/categories", {"name": "Cat A " + STAMP})[0] in (400, 422))
check(G, "invalid colour rejected", req(admin, "POST", "/api/categories", {"name": "Bad " + STAMP, "color": "red"})[0] in (400, 422))
check(G, "empty name rejected", req(admin, "POST", "/api/categories", {"name": ""})[0] in (400, 422))
s, js, _, _ = req(admin, "POST", "/api/categories", {"name": "Child " + STAMP, "parent": cid}); check(G, "create child", s == 201); chid = js["doc"]["id"]
check(G, "grandchild (3rd level) rejected", req(admin, "POST", "/api/categories", {"name": "Grand " + STAMP, "parent": chid})[0] in (400, 422), "only the admin UI filters parents; the API accepts it")
check(G, "category cannot be its own parent", req(admin, "PATCH", f"/api/categories/{cid}", {"parent": cid})[0] in (400, 422))

# public category page
s, _, html, _ = req(anon, "GET", "/category/cat-a-" + STAMP); check(G, "new category page renders", s == 200 and "Cat A " + STAMP in html, s)
s, _, html, _ = req(anon, "GET", "/category/child-" + STAMP); check(G, "child category page renders", s == 200, s)
s, _, html, _ = req(anon, "GET", "/category/tesla-models"); check(G, "seeded category page renders", s == 200, s)

# posts follow rename
s, js, t, _ = req(admin, "POST", "/api/posts", post_body("Rename test " + STAMP, category="Child " + STAMP)); check(G, "post in child category", s == 201, t[:150]); pid = js["doc"]["id"]; pslug = js["doc"]["slug"]
_, _, html, _ = req(anon, "GET", "/category/child-" + STAMP); check(G, "post listed on its category page", f"/post/{pslug}" in html)
req(admin, "PATCH", f"/api/categories/{chid}", {"name": "Child Renamed " + STAMP})
_, js, _, _ = req(admin, "GET", f"/api/posts/{pid}"); check(G, "rename cascades to posts", js["category"] == "Child Renamed " + STAMP, js["category"])
# draft version of a post after rename
s, js, _, _ = req(admin, "PATCH", f"/api/posts/{pid}?draft=true", {"title": "Rename test edited " + STAMP, "_status": "draft"}); check(G, "editing a post after its category was renamed still validates", s == 200, f"{s} {str(js)[:150]}")
check(G, "rename to an existing name rejected", req(admin, "PATCH", f"/api/categories/{chid}", {"name": "Cat A " + STAMP})[0] in (400, 422))

# delete protection
s, js, t, _ = req(admin, "DELETE", f"/api/categories/{cid}"); check(G, "cannot delete category with children", not (js and js.get("docs")), f"{s} {t[:120]}")
s, js, t, _ = req(admin, "DELETE", f"/api/categories/{chid}"); check(G, "cannot delete category that has posts", not (js and js.get("docs")), f"{s} {t[:120]}")
req(admin, "DELETE", f"/api/posts/{pid}")
s, js, t, _ = req(admin, "DELETE", f"/api/categories/{chid}"); check(G, "can delete child once empty", s == 200, f"{s} {t[:150]}")
s, js, t, _ = req(admin, "DELETE", f"/api/categories/{cid}"); check(G, "can delete parent once childless", s == 200, f"{s} {t[:150]}")
check(G, "deleted category page returns 404", req(anon, "GET", "/category/cat-a-" + STAMP)[0] == 404)
sys.exit(summary())
