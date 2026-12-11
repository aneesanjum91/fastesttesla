# Fastest Tesla

A car-news website with a built-in CMS. The public site is built with **Next.js 15** and **React 19**, the content lives in **MongoDB**, and editing is done through **Payload CMS 3** (Lexical rich-text editor). There is also a custom dashboard at `/dashboard` for day-to-day management (posts, categories, media, ads, users, permissions, settings).

## Tech stack

| Layer | Tool |
| --- | --- |
| Frontend | Next.js 15 (App Router), React 19, TypeScript |
| CMS / admin | Payload CMS 3.94 + Lexical editor |
| Database | MongoDB (Atlas recommended) via `@payloadcms/db-mongodb` |
| Images | `sharp` |
| Tests | Vitest (unit), Python scripts (API / security) |

## Features

- Blog posts written in the CMS, with draft / publish workflow (drafts never appear on the site)
- Homepage hero slider, Auto News block with category tabs, Recently News feed, Trending
- Categories managed from the database (two levels: main category and child)
- Ads Manager with ad positions across the homepage, article and category pages. Formats: HTML code, image banner, video and native. Per-device sizes, padding, border and shadow, plus impression / click / close tracking
- Site settings global (including an on/off switch for all ads)
- Role-based access: **Admin**, **Editor**, **Author**
- Two admin UIs: standard Payload editor at `/admin`, custom dashboard at `/dashboard`

## Requirements

- Node.js 22.23.5+ or 24.22.3+ (Payload 3.94 prints an engine warning on older versions)
- A MongoDB database (a free MongoDB Atlas cluster works fine)
- Python 3 with `pymongo` (only for the API tests)

## Getting started

```bash
# 1. Clone and install
git clone <repo-url>
cd fastest-tesla
npm install

# 2. Create your environment file
cp .env.example .env
# then edit .env: set DATABASE_URI and PAYLOAD_SECRET

# 3. Seed the database (admin user, categories, ad positions, site settings, 1 sample post)
npm run seed

# 4. (Optional) copy the built-in demo posts into the database
npm run import:existing

# 5. Run it
npm run dev
```

| URL | What |
| --- | --- |
| http://localhost:3000 | Public website |
| http://localhost:3000/dashboard | Custom dashboard |
| http://localhost:3000/admin | Payload admin (write posts, upload media, manage users) |

The seed creates the first user as **admin**: `admin@example.com` / `change-me-123`.


## Roles

| Role | Can do |
| --- | --- |
| Admin | Everything, including users and roles |
| Editor | Manage posts, categories, ads and site settings. Cannot create users or grant roles |
| Author | Write and edit own posts, upload media. No access to users, permissions, settings or ads pages |

## Project structure

```
app/
  (frontend)/     public site (home, post/[slug], category/[slug])
  (payload)/      Payload admin + REST/GraphQL API
  (dashboard)/    custom dashboard (/dashboard/*)
  api/ads/track/  ad impression / click / close tracking
collections/      Posts, Categories, Media, Users, Ads
globals/          SiteSettings
components/       site, admin and dashboard UI components
lib/              CMS queries, access control (roles), ads and category helpers
data/             built-in demo posts and articles
scripts/          seed, import and image scripts
tests/            unit tests, API / security tests, manual checklist
public/images/    static site images
media/            CMS uploads (git-ignored)
payload.config.ts Payload + MongoDB configuration
```

## Writing a post

Go to `/admin` → Posts → Create New, fill it in and press **Publish** (Save Draft keeps it hidden). Published posts appear in the Auto News block, the Recently News feed and the category tabs. Tick **Featured** to show a post in the hero slider and Trending. Pages render on request, so a published post shows up immediately.

## Testing

```bash
npm install -D vitest@2      # once
npm run test:unit            # unit tests, no database or server needed
```

The API / security tests run against a **running app and a throwaway database**.

> **Warning:** these tests create users, posts, categories and uploads, change ads and site settings, and lock an account. Never run them against production or against your real data.
>
> The app reads `DATABASE_URI` from `.env` unless the variable is set in your terminal. So **always run the test server in its own terminal with `DATABASE_URI` pointing at a separate database (for example `ft-test`)**, and do your normal development in a different terminal with no exports. Before the tests, check which database the server will use: `echo $DATABASE_URI` must show the test database.

```bash
# Terminal 1 (TEST): app on a test database (these override .env)
export DATABASE_URI="mongodb+srv://USER:PASSWORD@HOST/ft-test?retryWrites=true&w=majority"
export PAYLOAD_SECRET=test-secret
npm run seed
npm run dev

# Terminal 2 (TEST): tests
export BASE=http://localhost:3000
export MONGO_URI="mongodb+srv://USER:PASSWORD@HOST/?retryWrites=true&w=majority"
export MONGO_DB=ft-test
pip install pymongo
npm run test:api             # or: python3 tests/api/run_all.py
```

Each run leaves test data (posts, users, categories) in the test database. That does not affect the real site. When it gets full, drop the test database and run `npm run seed` again.

| File | Covers |
| --- | --- |
| `test_01_public` | public pages, 404s, anonymous access, security headers |
| `test_02_auth` | login, lockout, forged tokens, injection |
| `test_03_rbac` | admin / editor / author permissions, dashboard role gates |
| `test_04_posts` | drafts, slugs, validation, XSS, view counter |
| `test_05_categories` | tree rules, rename cascade, delete protection |
| `test_06_ads_tracking` | tracking endpoint and abuse resistance |
| `test_07_ads_site` | ad rendering, on/off switches, URL and CSS injection |
| `test_08_media` | uploads, file-type and size limits, path traversal |
| `test_09_tokens_settings` | API keys and site settings |

`tests/MANUAL_TESTS.md` is a checklist for things that need a browser (layout on desktop / tablet / phone, dashboard screens per role, behaviour when MongoDB is down).

Known expected results: the `content-security-policy` header check fails while the policy is in Report-Only mode, and the "default seed password" check fails until the password is changed.

