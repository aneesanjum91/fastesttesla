"""Module 4: posts - drafts, slugs, validation, rich text, escaping."""
from helpers import *

G = "posts"
ctx = bootstrap(need_users=False); admin = ctx["admin"]; anon = client()
t1 = "Test Post " + STAMP
s, js, t, _ = req(admin, "POST", "/api/posts", post_body(t1)); check(G, "create published post", s == 201, t[:200])
pid, slug = js["doc"]["id"], js["doc"]["slug"]
check(G, "slug generated from title", slug == "test-post-" + STAMP, slug)
check(G, "published post is public", req(anon, "GET", f"/post/{slug}")[0] == 200)
check(G, "publishedAt auto-set on publish", bool(js["doc"].get("publishedAt")))
check(G, "duplicate slug rejected", req(admin, "POST", "/api/posts", post_body(t1))[0] in (400, 409, 422))

# drafts never leak
s, js, _, _ = req(admin, "POST", "/api/posts?draft=true", post_body("Secret Draft " + STAMP, "draft", slug="secret-" + STAMP)); did = js["doc"]["id"]
check(G, "draft hidden on site", req(anon, "GET", f"/post/secret-{STAMP}")[0] == 404)
s, js, _, _ = req(anon, "GET", f"/api/posts?where[slug][equals]=secret-{STAMP}"); check(G, "draft hidden from REST list", js["totalDocs"] == 0)
check(G, "draft not readable by id", req(anon, "GET", f"/api/posts/{did}")[0] in (403, 404))
s, js, _, _ = req(anon, "GET", f"/api/posts/{did}?draft=true"); check(G, "draft not readable with ?draft=true", s in (403, 404) or not (js and js.get("title")))
s, js, _, _ = req(admin, "PATCH", f"/api/posts/{pid}?draft=true", {"title": "UNPUBLISHED EDIT " + STAMP, "_status": "draft"})
_, _, html, _ = req(anon, "GET", f"/post/{slug}"); check(G, "unpublished edit of a live post does not show on the site", "UNPUBLISHED EDIT" not in html)

# validation
bad = lambda n, body: check(G, n, req(admin, "POST", "/api/posts", body)[0] in (400, 422))
bad("unknown category rejected", post_body("Bad cat " + STAMP, category="Nonexistent"))
bad("missing excerpt/content rejected", {"title": "No excerpt " + STAMP, "category": "Breaking News", "_status": "published"})
bad("score > 10 rejected", post_body("Score " + STAMP, score=11))
bad("score < 0 rejected", post_body("Score- " + STAMP, score=-1))
bad("negative views rejected", post_body("Views " + STAMP, views=-5))
bad("empty title rejected", post_body(""))
bad("whitespace-only title rejected", post_body("   "))
s, js, t, _ = req(admin, "POST", "/api/posts", post_body("Ünïcödé & Spëcial!! ✓ " + STAMP)); check(G, "unicode title accepted", s == 201, t[:150])
if s == 201: info("unicode slug -> " + js["doc"]["slug"])
s, js, t, _ = req(admin, "POST", "/api/posts", post_body("日本語のタイトル " + STAMP))
check(G, "non-latin title yields a usable slug", s == 201 and js["doc"]["slug"].strip("-") != "", f"{s} {t[:150]}")
s, js, t, _ = req(admin, "POST", "/api/posts", post_body("L" * 5000 + STAMP)); info(f"5000-char title -> {s}")

# rendering safety
xss = lexical([{"type": "link", "version": 1, "fields": {"url": "javascript:alert(document.domain)", "linkType": "custom", "newTab": False},
                "direction": "ltr", "format": "", "indent": 0, "children": [text_node("click me")]}])
s, js, _, _ = req(admin, "POST", "/api/posts", post_body("XSS link " + STAMP, content=xss))
_, _, html, _ = req(anon, "GET", f"/post/{js['doc']['slug']}")
check(G, "SECURITY: javascript: link in body is neutralised", 'href="javascript:' not in html, "Article.tsx inline() renders any href")
s, js, _, _ = req(admin, "POST", "/api/posts", post_body("<img src=x onerror=alert(1)> " + STAMP, excerpt="<script>alert(2)</script>"))
_, _, html, _ = req(anon, "GET", f"/post/{js['doc']['slug']}"); check(G, "HTML in title escaped on article page", "<img src=x onerror" not in html)
_, _, html, _ = req(anon, "GET", "/"); check(G, "HTML in excerpt escaped on homepage", "<script>alert(2)" not in html)
_, _, html, _ = req(anon, "GET", f"/post/{slug}"); check(G, "article page has a <title>", "<title>" in html)

# featured -> homepage
s, js, _, _ = req(admin, "POST", "/api/posts", post_body("Featured " + STAMP, featured=True)); fs = js["doc"]["slug"]
_, _, html, _ = req(anon, "GET", "/"); check(G, "featured post appears on homepage", f"/post/{fs}" in html)
s, js, _, _ = req(admin, "POST", "/api/posts", post_body("Not featured " + STAMP)); ns = js["doc"]["slug"]
_, _, html, _ = req(anon, "GET", "/"); check(G, "non-featured post is NOT forced onto the homepage", f"/post/{ns}" not in html)

# views counter
_, js, _, _ = req(admin, "GET", f"/api/posts/{pid}"); v0 = js["views"]
for _ in range(3): req(anon, "GET", f"/post/{slug}")
_, js, _, _ = req(admin, "GET", f"/api/posts/{pid}"); check(G, "visiting a post increments its view counter", js["views"] > v0, f"views stayed {js['views']} (nothing in the code increments it)")
sys.exit(summary())
