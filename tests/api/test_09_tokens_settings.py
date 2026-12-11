"""Module 9: API keys (Dashboard -> Tokens) and Site settings."""
from helpers import *

G = "tokens"
ctx = bootstrap(); admin, author = ctx["admin"], ctx["author"]
_, me, _, _ = req(admin, "GET", "/api/users/me"); uid = me["user"]["id"]; KEY = "k" * 48
auth = lambda: req(client(), "GET", "/api/users/me", headers={"Authorization": "users API-Key " + KEY})[1]
check(G, "admin can enable an API key for self", req(admin, "PATCH", f"/api/users/{uid}", {"enableAPIKey": True, "apiKey": KEY})[0] == 200)
check(G, "API key authenticates requests", bool(auth() and auth().get("user")))
s, js, _, _ = req(client(), "POST", "/api/posts?draft=true", post_body("via key " + STAMP, "draft"), headers={"Authorization": "users API-Key " + KEY}); check(G, "API key can perform the role's actions", s == 201, s)
check(G, "wrong key rejected", not (req(client(), "GET", "/api/users/me", headers={"Authorization": "users API-Key nope"})[1] or {}).get("user"))
req(admin, "PATCH", f"/api/users/{uid}", {"enableAPIKey": False}); check(G, "revoked key stops working", not (auth() or {}).get("user"))
s, js, _, _ = req(author, "GET", "/api/users/me"); aid = js["user"]["id"]
check(G, "author can create own key", req(author, "PATCH", f"/api/users/{aid}", {"enableAPIKey": True, "apiKey": "a" * 48})[0] == 200)
s, js, _, _ = req(author, "GET", f"/api/users/{uid}"); check(G, "author cannot read admin's apiKey", not (js and js.get("apiKey")))

G = "settings"
s, js, _, _ = req(admin, "GET", "/api/globals/site-settings"); orig = js
check(G, "admin can update settings", req(admin, "POST", "/api/globals/site-settings", {"siteTitle": "T " + STAMP})[0] == 200)
check(G, "metaTitle > 60 chars rejected", req(admin, "POST", "/api/globals/site-settings", {"metaTitle": "x" * 61})[0] in (400, 422))
check(G, "metaDescription > 160 chars rejected", req(admin, "POST", "/api/globals/site-settings", {"metaDescription": "x" * 161})[0] in (400, 422))
req(admin, "POST", "/api/globals/site-settings", {"siteTitle": orig.get("siteTitle") or "Fastest Tesla"})
sys.exit(summary())
