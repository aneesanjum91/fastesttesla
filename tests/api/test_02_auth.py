"""Module 2: login, lockout, sessions, logout."""
from helpers import *

G = "auth"
ctx = bootstrap()
admin = ctx["admin"]
s, js, _, _ = req(client(), "POST", "/api/users/login", {"email": ADMIN[0], "password": "definitely-wrong"})
check(G, "wrong password rejected", s in (400, 401), s)
s, js, _, _ = req(client(), "POST", "/api/users/login", {"email": "nobody@nowhere.io", "password": "x"})
check(G, "unknown email rejected", s in (400, 401), s)
s, js, t, _ = req(client(), "POST", "/api/users/login", {"email": {"$ne": ""}, "password": {"$ne": ""}})
check(G, "NoSQL operator injection in login rejected", s in (400, 401), f"{s} {t[:100]}")
s, js, _, _ = req(admin, "GET", "/api/users/me"); check(G, "/api/users/me returns the user", s == 200 and js.get("user"))
check(G, "password hash/salt not returned by /me", js and "hash" not in js["user"] and "salt" not in js["user"])

# lockout on the throw-away editor account
email = f"editor{STAMP}@t.io"
for i in range(8): login(email, "nope%d" % i)
_, s_ok, _ = login(email, PW)
check(G, "lockout: correct password refused after repeated failures", s_ok != 200, f"status {s_ok}")
db = mongo()
if db is not None:
    db.users.update_one({"email": email}, {"$set": {"loginAttempts": 0, "lockUntil": None}})
    _, s_ok, _ = login(email, PW); check(G, "account usable again after unlock", s_ok == 200, s_ok)

# logout
c, s, _ = login(f"author{STAMP}@t.io", PW)
s, _, _, _ = req(c, "POST", "/api/users/logout"); s2, js, _, _ = req(c, "GET", "/api/users/me")
check(G, "logout clears the session", not (js and js.get("user")), s2)

# token tampering
c2 = client()
s, js, _, _ = req(c2, "GET", "/api/users/me", headers={"Authorization": "JWT not.a.real.token"})
check(G, "forged JWT is not accepted", not (js and js.get("user")), s)
check(G, "seed password is still the documented default (CHANGE IT before production)", ADMIN[1] != "change-me-123", "default credentials in use")
sys.exit(summary())
