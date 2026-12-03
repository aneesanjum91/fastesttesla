# Fastest Tesla

A car-news and magazine-style website about the fastest Teslas on the road, built with
**Next.js 14 (App Router)**, **React 18** and **TypeScript**. It has a homepage with a
hero slider, news, video, review and racing sections, plus individual story pages.

> **Status:** prototype. Article copy and some images are placeholders (lorem ipsum, sample
> text) waiting for real content.

## Features

- Homepage with hero slider, feature slider, trending list, tabbed news / review / racing blocks and a paginated feed
- Story pages at `/post/[slug]` with headline blocks, pull quotes, floated and wide images, tags, related stories and previous / next links
- Video stories (YouTube, Vimeo, Spotify, SoundCloud embeds) and picture-gallery stories
- Share bar, back-to-top button, sticky sidebars and a newsletter sign-up form
- No database or CMS: all content lives in TypeScript files

## Getting started

**Requirements:** Node.js 18.17 or newer and npm.

```bash
git clone https://github.com/aneesanjum91/fastesttesla.git
cd fastesttesla
npm install
npm run dev
```

Open <http://localhost:3000>.

### Scripts

| Command         | What it does                         |
| --------------- | ------------------------------------ |
| `npm run dev`   | Start the development server         |
| `npm run build` | Create a production build            |
| `npm start`     | Serve the production build           |

## Project structure

```
app/
  layout.tsx          Root layout (fonts, header, footer)
  page.tsx            Homepage
  post/[slug]/        Story page
  globals.css         All site styles
components/           UI components (Header, Hero, Feed, Article, Gallery, ...)
data/
  posts.ts            Story list: titles, categories, dates, thumbnails
  articles.ts         Full story pages: body blocks, author, tags, related stories
public/images/        Photos and ad images
```

## Adding and editing content

1. **Add a story to the lists.** Add an entry to `data/posts.ts` (slug, title, category, date).
   To use a photo instead of the default colour gradient, put the file in `public/images/`
   and set `image: "/images/your-file.jpg"` on the post.
2. **Write the full story.** Add the matching article in `data/articles.ts`. The body is a list
   of blocks (`lead`, `p`, `h2`, `h3`, `quote`, `ol`, `ul`, `float`, `wide`, `newsletter`).
   Inside text you can use `**bold**` and `[link text](https://...)`.
3. For a video or gallery story, set the `video` or `gallery` field on the article.

