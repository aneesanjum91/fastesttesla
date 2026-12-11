"""Module 7: how ads render on the public site + schema validation."""
from helpers import *

G = "ads-site"
ctx = bootstrap(need_users=False); admin = ctx["admin"]; anon = client()
_, js, _, _ = req(admin, "GET", "/api/ads?where[slotId][equals]=sticky-footer"); sid = js["docs"][0]["id"]; orig = js["docs"][0]
home = lambda: req(anon, "GET", "/")[2]
patch = lambda d: req(admin, "PATCH", f"/api/ads/{sid}", d)
try:
    patch({"format": "html", "snippet": "<b>HELLO-AD</b>", "mediaUrl": "", "enabled": True}); h = home()
    check(G, "HTML ad is rendered in an iframe", "HELLO-AD" in h and "<iframe" in h)
    m = re.search(r'sandbox="([^"]*)"', h); check(G, "iframe is sandboxed without allow-same-origin", m and "allow-same-origin" not in m.group(1), m and m.group(1))
    patch({"enabled": False}); check(G, "disabled ad is not rendered", "HELLO-AD" not in home())
    patch({"enabled": True, "snippet": "<b>HELLO-AD</b>"})
    req(admin, "POST", "/api/globals/site-settings", {"enableAds": False}); check(G, "global 'enableAds' off hides every ad", "data-ad-slot" not in home())
    req(admin, "POST", "/api/globals/site-settings", {"enableAds": True}); check(G, "global on shows ads again", "data-ad-slot" in home())
    patch({"format": "banner", "mediaUrl": "/images/ads/demo-970x90.png", "clickUrl": "https://example.com/x", "snippet": ""}); h = home()
    check(G, "banner ad: link has rel noopener + sponsored", 'rel="noopener noreferrer sponsored"' in h)
    patch({"showLabel": True, "labelText": "Sponsored by X"}); check(G, "custom label shown", "Sponsored by X" in home())
    patch({"showLabel": False}); check(G, "label can be hidden", "Sponsored by X" not in home())
    patch({"showClose": True}); check(G, "close button rendered when enabled", "Close ad" in home())
    patch({"showClose": False})
    # injection
    patch({"format": "banner", "mediaUrl": "javascript:alert(1)", "clickUrl": "javascript:alert(2)"}); h = home()
    check(G, "SECURITY: javascript: URLs not rendered (banner)", 'href="javascript:' not in h and 'src="javascript:' not in h, "AdSlot.tsx uses ad.clickUrl/mediaUrl directly")
    patch({"format": "native", "native": {"title": "T", "image": "javascript:alert(3)"}, "clickUrl": "javascript:alert(4)"}); h = home()
    check(G, "SECURITY: javascript: URLs not rendered (native)", 'href="javascript:' not in h and 'src="javascript:' not in h)
    patch({"format": "native", "native": {"title": "<script>alert(5)</script>"}, "clickUrl": ""}); check(G, "native title is escaped", "<script>alert(5)" not in home())
    patch({"format": "banner", "mediaUrl": "/images/ads/demo-970x90.png", "clickUrl": ""})
    patch({"appearance": {"borderColor": "red;} body{display:none", "background": "url(javascript:1)"}}); check(G, "CSS injection via appearance not reflected", "display:none" not in home())
    # schema limits
    for name, body in [("padX > 80", {"layout": {"desktop": {"padX": 9999}}}), ("borderWidth > 12", {"appearance": {"borderWidth": 99}}),
                       ("bad format", {"format": "flash"}), ("bad shadow", {"appearance": {"shadow": "huge"}})]:
        check(G, f"{name} rejected by schema", patch(body)[0] in (400, 422))
    s, _, _, _ = req(admin, "POST", "/api/ads", {"name": "dup", "slotId": "sticky-footer", "page": "homepage"}); check(G, "duplicate slotId rejected", s in (400, 422))
    # per-article override
    s, js, _, _ = req(admin, "POST", "/api/posts", post_body("Ad override " + STAMP, adOverrides=[{"slotId": "article-top-leaderboard", "enabled": False}]))
    if s == 201:
        _, _, html, _ = req(anon, "GET", "/post/" + js["doc"]["slug"]); check(G, "article override can switch a slot off for one post", 'data-ad-slot="article-top-leaderboard"' not in html)
    else: info(f"adOverrides create -> {s}")
finally:
    patch({k: orig.get(k) for k in ("format", "snippet", "mediaUrl", "clickUrl", "enabled", "native", "appearance", "showLabel", "labelText", "showClose") if k in orig})
sys.exit(summary())
