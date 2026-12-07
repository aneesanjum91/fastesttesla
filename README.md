# Fastest Tesla

A car-news website with a built-in CMS. The public site is built with **Next.js 15** and **React 19**, the content lives in **MongoDB**, and editing is done through **Payload CMS 3** (Lexical rich-text editor). There is also a custom dashboard at `/dashboard` for day-to-day management (posts, categories, media, ads, users, permissions, settings).

## Tech stack

| Layer | Tool |
| --- | --- |
| Frontend | Next.js 15 (App Router), React 19, TypeScript |
| CMS / admin | Payload CMS 3.94 + Lexical editor |
| Database | MongoDB (Atlas recommended) via `@payloadcms/db-mongodb` |
| Images | `sharp` |

## Features

- Blog posts written in the CMS, with draft / publish workflow (drafts never appear on the site)
- Homepage hero slider, Auto News block with category tabs, Recently News feed, Trending
- Categories managed from the database
- Ad system with 4 ad positions (HTML, banner, video and native formats) and click tracking
- Site settings global
- Role-based access: **Admin**, **Editor**, **Author**
- Two admin UIs: standard Payload editor at `/admin`, custom dashboard at `/dashboard` (dark by default, light theme toggle)

## Requirements

- Node.js 18.20+ or 20+
- A MongoDB database (a free MongoDB Atlas cluster works fine)

## Getting started

```bash
# 1. Clone and install
git clone <your-repo-url>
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

Default seed login is `admin@example.com` / `change-me-123`. 



## Project structure

```
app/
  (frontend)/     public site (home, post/[slug], category/[slug])
  (payload)/      Payload admin + REST/GraphQL API
  (dashboard)/    custom dashboard (/dashboard/*)
  api/ads/track/  ad click/impression tracking
collections/      Posts, Categories, Media, Users, Ads
globals/          SiteSettings
components/       site, admin and dashboard UI components
lib/              CMS queries, access control (roles), ads and category helpers
data/             built-in demo posts and articles
scripts/          seed, import and image scripts
public/images/    static site images
media/            CMS uploads (git-ignored)
payload.config.ts Payload + MongoDB configuration
```


## Writing a post

Go to `/admin` → Posts → Create New, fill it in and press **Publish** (Save Draft keeps it hidden). Published posts appear in the Auto News block, the Recently News feed and the category tabs. Tick **Featured** to show a post in the hero slider and Trending. Pages render on request, so a published post shows up immediately.


