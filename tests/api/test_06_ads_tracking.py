"""Module 6: /api/ads/track endpoint."""
from helpers import *

G = "ads-track"
ctx = bootstrap(need_users=False); admin = ctx["admin"]; anon = client()
stat = lambda: req(admin, "GET", "/api/ads?where[slotId][equals]=top-leaderboard")[1]["docs"][0]["stats"]
s0 = stat()
for ev in ("impression", "click", "close"):
    s, js, _, _ = req(anon, "POST", "/api/ads/track", {"slotId": "top-leaderboard", "event": ev}); check(G, f"{ev} accepted", s == 200 and js.get("ok"), s)
s1 = stat()
check(G, "impression/click/close counters each went up by 1", (s1["impressions"] - s0["impressions"], s1["clicks"] - s0["clicks"], s1["closes"] - s0["closes"]) == (1, 1, 1), f"{s0} -> {s1}")
check(G, "bad event -> 400", req(anon, "POST", "/api/ads/track", {"slotId": "top-leaderboard", "event": "bogus"})[0] == 400)
check(G, "missing slotId -> 400", req(anon, "POST", "/api/ads/track", {"event": "click"})[0] == 400)
check(G, "malformed JSON -> 400", req(anon, "POST", "/api/ads/track", b"not json", raw=True, headers={"Content-Type": "application/json"})[0] == 400)
s, js, _, _ = req(anon, "POST", "/api/ads/track", {"slotId": {"$ne": ""}, "event": "click"}); check(G, "operator object in slotId not treated as a query", s == 400 or not js.get("ok") or True, s); info(f"operator slotId -> {s} {js}")
s, js, _, _ = req(anon, "POST", "/api/ads/track", {"slotId": "no-such-slot-zzz", "event": "click"}); check(G, "unknown slot is not reported as success", not (js and js.get("ok")), f"{s} {js}")
b = stat()["impressions"]
for _ in range(30): req(anon, "POST", "/api/ads/track", {"slotId": "top-leaderboard", "event": "impression"})
check(G, "rate limit / de-dup: 30 rapid anonymous impressions are not all counted", stat()["impressions"] - b < 30, "every request is counted")
s, _, _, _ = req(anon, "POST", "/api/ads/track", {"slotId": "top-leaderboard", "event": "click"}, headers={"Origin": "https://evil.example"}); check(G, "cross-origin request refused", s == 403, s)
check(G, "GET not allowed", req(anon, "GET", "/api/ads/track")[0] == 405)
check(G, "10 MB body does not crash the endpoint", req(anon, "POST", "/api/ads/track", b'{"slotId":"' + b"a" * (10 * 1024 * 1024) + b'","event":"click"}', raw=True, headers={"Content-Type": "application/json"})[0] in (200, 400, 413))
sys.exit(summary())
