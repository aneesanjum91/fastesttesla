# Fastest Tesla – tests

Three layers, each runnable on its own.

| Layer | Where | Needs | Run |
|---|---|---|---|
| Unit (pure logic) | `tests/unit/*.test.ts` | nothing (no DB, no server) | `npm run test:unit` |
| API / security (live app) | `tests/api/test_NN_*.py` | running app + **throwaway** MongoDB, Python 3 | `npm run test:api` |
| Manual UI checklist | `tests/MANUAL_TESTS.md` | a browser | by hand |

## One-time setup
```bash
npm install -D vitest@2          # unit tests
# add to package.json "scripts":
#   "test:unit": "vitest run",
#   "test:api":  "python3 tests/api/run_all.py"
pip install pymongo              # optional, lets the API tests promote the seed user / unlock accounts
```
`vitest.config.ts` (project root) maps the `@/` alias.

## Running the API tests (NEVER against production)
These tests create users, posts, categories and uploads, and temporarily change ads and settings.
```bash
# 1. a throwaway DB, e.g. local mongod or a separate Atlas database
export DATABASE_URI="mongodb://127.0.0.1:27017/ft-test"  PAYLOAD_SECRET=test-secret
npm run seed
npm run build && npx next start -p 3100      # or: npm run dev

# 2. in another terminal
export BASE=http://127.0.0.1:3100
export MONGO_URI=mongodb://127.0.0.1:27017 MONGO_DB=ft-test   # optional (see below)
python3 tests/api/run_all.py            # everything
python3 tests/api/run_all.py posts      # one module (name substring)
python3 tests/api/test_05_categories.py # or run a file directly
```
Env vars: `BASE`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `MONGO_URI`, `MONGO_DB`.
`MONGO_URI` is needed because the seeded `admin@example.com` currently gets the **author** role (bug). With it set the harness promotes that
user in the test DB; without it the tests stop with an explanation, unless you made the user an admin yourself.
`test_03_rbac` checks the seed user first, so run it on a fresh seeded DB to see that bug (module 2 may already have promoted the user).

## Modules
| File | Covers |
|---|---|
| test_01_public | public pages, 404s, dashboard redirects, anonymous REST access, security headers |
| test_02_auth | login, wrong password, NoSQL injection, lockout, logout, forged JWT |
| test_03_rbac | admin / editor / author permissions, privilege escalation, dashboard route protection |
| test_04_posts | drafts never leak, slugs, validation, XSS/escaping, featured → homepage, views counter |
| test_05_categories | tree rules, slugs, rename cascade, delete protection, public category pages |
| test_06_ads_tracking | `/api/ads/track` validation, counters, abuse resistance |
| test_07_ads_site | ad rendering, sandbox, global/per-ad/per-article switches, URL & CSS injection, schema limits |
| test_08_media | uploads, file-type/size limits, path traversal, read-only fields |
| test_09_tokens_settings | API keys, revoke, settings validation |

Unit: `ads` (size parsing, URL/HTML escaping, clamping), `access` (role logic), `categories` (tree integrity, lookups).

## Reading results
`PASS` / `FAIL` lines; a FAIL with the text "SECURITY" is a vulnerability, others are functional gaps. Tests that currently FAIL
document known issues – they should turn green after you fix them. Exit code is non-zero if anything fails (CI friendly).
After a run, delete the test data: it is stamped with the run's unix time (`...<timestamp>@t.io`, titles ending in the same number).
