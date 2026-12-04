# Fastest Tesla (Next.js + Payload CMS + MongoDB)

    # 1. put your MongoDB connection string in .env  (DATABASE_URI=mongodb+srv://...)
    npm install
    npm run seed     # creates the collections, an admin user and one sample post
    npm run dev

- Site:  http://localhost:3000
- CMS:   http://localhost:3000/admin   (seed login: admin@example.com / change-me-123, change it!)

## How it fits together

    CMS admin (/admin)  ->  Payload  ->  MongoDB  ->  lib/cms.ts  ->  site pages

- `payload.config.ts` - CMS + MongoDB connection (`DATABASE_URI` in `.env`).
- `collections/Posts.ts` - the blog post fields (title, slug, category, author, excerpt, cover image, rich text, tags...).
- `lib/cms.ts` - reads *published* posts from the database and converts them to the shapes your components use.
- `app/(frontend)/page.tsx` and `app/(frontend)/post/[slug]/page.tsx` - show CMS posts first, then the built-in demo content.
- Pages render on request (`force-dynamic`), so a post you publish appears immediately. Drafts never show on the site.

## Writing a blog post
/admin -> Posts -> Create New -> fill in, then press **Publish** (Save Draft keeps it hidden).
New posts appear in the hero slider, Auto News block (+ the tab for their category), Recently News feed and Trending.
The demo posts in `data/posts.ts` still work; delete them whenever you want the CMS to be the only source.

## MongoDB Atlas setup (mongodb.com)
1. Create a free cluster, then **Database Access** -> add a user + password.
2. **Network Access** -> allow your IP (`0.0.0.0/0` only for testing / serverless hosts).
3. **Connect -> Drivers** -> copy the `mongodb+srv://...` string into `DATABASE_URI` in `.env`.
   Add the database name before the `?` (e.g. `.../fastest-tesla?retryWrites=true...`).
4. `npm run seed`, `npm run dev`, open /admin.

## Going live
Set `DATABASE_URI` and a new `PAYLOAD_SECRET` as environment variables on your host.
Uploaded images go to `./media`; on serverless hosts add Payload's S3/Vercel Blob storage plugin.

## Dashboard (v2)
- `/admin` now opens a custom **Overview** page (post totals, drafts, published, recent posts).
- Sidebar: Dashboard, Posts, Media, Users, "View Website".
- Posts list columns: Title, Status, Author, Views, Published At (with search).
- Post fields: **Featured** (tick to show the post in the hero slider and Trending list) and **Views**.
- Homepage rule: unticked posts appear only in Auto News and Recently News; the hero slider and Trending keep your original demo posts.

## Dashboard (v3)

A custom dashboard now lives at **/dashboard** (same layout as the Montelo / Cockpit recordings). The normal Payload editor stays at **/admin** and is used for writing posts, uploading media and inviting users.

After updating:

1. `npm install`
2. `npm run seed` (creates the 4 ad positions and the site settings, safe to run again)
3. `npm run dev`, open http://localhost:3000/dashboard and sign in with your admin account.

Dark is the default; the sun button in the top bar switches to the light (Cockpit) look.
Existing users keep full admin rights. New users start as "Author": change their role in /admin → Users.
