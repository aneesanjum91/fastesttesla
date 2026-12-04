// npm run seed  ->  creates an admin user and one sample post (skips anything that already exists)
import { getPayload } from 'payload'
import config from '../payload.config'

const text = (t: string, format = 0) => ({ type: 'text', version: 1, text: t, format, detail: 0, mode: 'normal', style: '' })
const para = (...kids: object[]) => ({ type: 'paragraph', version: 1, direction: 'ltr', format: '', indent: 0, children: kids })
const head = (tag: string, t: string) => ({ type: 'heading', tag, version: 1, direction: 'ltr', format: '', indent: 0, children: [text(t)] })
const li = (i: number, t: string) => ({ type: 'listitem', value: i, version: 1, direction: 'ltr', format: '', indent: 0, children: [text(t)] })
const list = (items: string[]) => ({ type: 'list', listType: 'bullet', tag: 'ul', start: 1, version: 1, direction: 'ltr', format: '', indent: 0, children: items.map((t, i) => li(i + 1, t)) })
const root = (...children: { type: string; version: number }[]) => ({
  root: { type: 'root', version: 1, direction: 'ltr' as const, format: '' as const, indent: 0, children },
})

const payload = await getPayload({ config })

const email = process.env.SEED_EMAIL || 'admin@example.com'
const password = process.env.SEED_PASSWORD || 'change-me-123'
const users = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })
if (!users.docs.length) {
  await payload.create({ collection: 'users', data: { email, password } })
  console.log(`Created admin user ${email} / ${password}  (change this password!)`)
}

const slug = 'welcome-from-the-cms'
const existing = await payload.find({ collection: 'posts', where: { slug: { equals: slug } }, limit: 1, draft: true })
if (!existing.docs.length) {
  await payload.create({
    collection: 'posts',
    draft: false,
    data: {
      title: 'Welcome from the CMS: this story lives in the database',
      slug,
      category: 'Auto News',
      author: 'Paul Smith',
      excerpt: 'This post was written in the Payload admin, saved to the database and rendered by the Next.js frontend.',
      content: root(
        para(text('This story was created in the CMS admin panel and is stored in the database, not in a code file.')),
        head('h2', 'How it works'),
        para(text('Publish a post at '), text('/admin', 1), text(' and it appears on the homepage straight away.')),
        list(['Write in the admin panel', 'Saved to the database', 'Shown on the site']),
      ),
      tags: [{ tag: 'CMS' }, { tag: 'News' }],
      _status: 'published',
      publishedAt: new Date().toISOString(),
    },
  })
  console.log('Created sample post: /post/' + slug)
}

// default ad positions (slotId must match <AdSlot id="..."> on the site)
const ads = [
  { slotId: 'left-skyscraper', name: 'Left Skyscraper (Desktop 364×1079)', description: 'Left page margin, follows the first section while scrolling', page: 'homepage' },
  { slotId: 'between-review-racing', name: 'Wide Leaderboard (between Review and Racing)', description: 'Full-width banner inside the content column', page: 'homepage' },
  { slotId: 'sidebar-box', name: 'Sidebar Box (571×483)', description: 'Sidebar box next to the news feed', page: 'homepage' },
  { slotId: 'article-sidebar-box', name: 'Article Sidebar Box (571×483)', description: 'Box in the article page sidebar', page: 'article' },
]
for (const a of ads) {
  const found = await (payload as any).find({ collection: 'ads', where: { slotId: { equals: a.slotId } }, limit: 1 })
  if (!found.docs.length) { await (payload as any).create({ collection: 'ads', data: { ...a, format: 'html', enabled: true } }); console.log('Created ad position', a.slotId) }
}
await (payload as any).updateGlobal({ slug: 'site-settings', data: { siteTitle: 'Fastest Tesla', enableAds: true } }).catch(() => {})
process.exit(0)
