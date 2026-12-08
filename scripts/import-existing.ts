// npm run import:existing
// Copies the built-in demo posts (data/posts.ts + data/articles.ts) into the database,
// so they show up in /dashboard/posts and can be edited in /admin.
// Safe to run again: a slug that already exists in the database is skipped.
// UPDATE=1 npm run import:existing  ->  also refreshes posts that were imported earlier (text, excerpt and picture).
// Stories with a video player or picture gallery are skipped (the CMS has no field for those yet);
// run with IMPORT_ALL=1 to import them too (they will then lose the player/gallery on the site).
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'
import config from '../payload.config'
import { allPosts } from '../data/posts'
import { articles, type Block } from '../data/articles'
import { CATEGORIES } from '../collections/Posts'
import { stories } from '../data/more-stories'
import { LEGACY_TO_TOPIC, SLUG_TOPIC } from '../lib/categories'
import { ensureCategories } from '../lib/seed-categories'

const PUBLIC = path.resolve(process.cwd(), 'public')

// ---- Lexical helpers (same shapes scripts/seed.ts uses) ----
const text = (t: string, format = 0) => ({ type: 'text', version: 1, text: t, format, detail: 0, mode: 'normal', style: '' })
const wrap = (type: string, children: object[], extra: object = {}) => ({ type, version: 1, direction: 'ltr', format: '', indent: 0, children, ...extra })

// "**bold**" and "[label](url)" inside block text -> Lexical inline nodes
function inline(s: string): object[] {
  const out: object[] = []
  const re = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(text(s.slice(last, m.index)))
    if (m[1]) out.push(text(m[1], 1))
    else out.push({ type: 'link', version: 3, direction: 'ltr', format: '', indent: 0, fields: { linkType: 'custom', url: m[3], newTab: false }, children: [text(m[2])] })
    last = m.index + m[0].length
  }
  if (last < s.length) out.push(text(s.slice(last)))
  return out.length ? out : [text(s)]
}

const li = (i: number, t: string) => wrap('listitem', inline(t), { value: i })
const list = (items: string[], ordered: boolean) =>
  wrap('list', items.map((t, i) => li(i + 1, t)), { listType: ordered ? 'number' : 'bullet', tag: ordered ? 'ol' : 'ul', start: 1 })

const payload = await getPayload({ config })
await ensureCategories(payload as any) // posts are checked against the categories saved in the database

// ---- upload a picture from /public once, reuse the media id ----
const mediaCache = new Map<string, number | string>()
const sharper = (src: string) => {
  const f = path.basename(src)
  return !src.startsWith('/images/hd/') && fs.existsSync(path.join(PUBLIC, 'images', 'hd', f)) ? `/images/hd/${f}` : src
}
async function media(orig: string | undefined, alt: string) {
  if (!orig || !orig.startsWith('/images/')) return undefined
  const src = sharper(orig)
  if (mediaCache.has(src)) return mediaCache.get(src)
  try {
    const doc = await (payload as any).create({ collection: 'media', data: { alt: alt || 'Fastest Tesla', source: 'import' }, filePath: path.join(PUBLIC, src) })
    mediaCache.set(src, doc.id)
    return doc.id as number | string
  } catch (e) {
    console.warn('  could not upload', src, (e as Error).message)
    return undefined
  }
}

async function toLexical(blocks: Block[], fallbackText: string) {
  const kids: object[] = []
  for (const b of blocks) {
    switch (b.t) {
      case 'lead':
      case 'p': kids.push(wrap('paragraph', inline(b.text))); break
      case 'h2': kids.push(wrap('heading', inline(b.text), { tag: 'h2' })); break
      case 'h3': kids.push(wrap('heading', inline(b.text), { tag: 'h3' })); break
      case 'quote': kids.push(wrap('quote', inline(b.text))); break
      case 'ol': kids.push(list(b.items, true)); break
      case 'ul': kids.push(list(b.items, false)); break
      case 'float':
      case 'wide': {
        const id = await media(b.src, b.alt)
        if (id) kids.push({ type: 'upload', version: 3, format: '', relationTo: 'media', value: id, fields: null })
        break
      }
      // 'newsletter' block: the site adds its own newsletter form, nothing to import
    }
  }
  if (!kids.length) kids.push(wrap('paragraph', [text(fallbackText)]))
  return { root: { type: 'root', version: 1, direction: 'ltr' as const, format: '' as const, indent: 0, children: kids } }
}

const when = (d: string) => {
  const t = new Date(`${d} UTC`)
  return isNaN(t.getTime()) ? new Date().toISOString() : t.toISOString()
}

// ---- run ----
const seen = new Set<string>()
let created = 0, skipped = 0, existing = 0
const skippedList: string[] = []

for (const p of allPosts) {
  if (seen.has(p.slug)) continue
  seen.add(p.slug)
  if (p.demo) continue // old template filler is not imported

  const art = articles[p.slug]
  if (!process.env.IMPORT_ALL && art && (art.video || art.gallery?.length)) {
    skipped++; skippedList.push(p.slug); continue
  }

  const found = await payload.find({ collection: 'posts', where: { slug: { equals: p.slug } }, limit: 1, draft: true })
  const current = found.docs[0] as { id: number | string } | undefined
  if (current && !process.env.UPDATE) { existing++; continue }

  const category = (CATEGORIES as readonly string[]).includes(p.cat) ? p.cat : 'Breaking News'
  const heroId = await media(p.image || art?.hero, p.title)

  try {
    const data = {
      title: p.title,
      slug: p.slug,
      category,
      author: p.author || art?.author || 'Staff Writer',
      excerpt: stories[p.slug]?.lead ?? p.excerpt,
      content: await toLexical(art?.body ?? [], p.excerpt),
      tags: (art?.tags ?? []).map((tag) => ({ tag })),
      ...(heroId ? { heroImage: heroId } : {}),
      ...(p.video ? { isVideo: true } : {}),
      ...(typeof p.score === 'number' ? { score: p.score } : {}),
      featured: false, // keeps the homepage layout exactly as designed
      _status: 'published',
      publishedAt: when(p.date),
    }
    if (current) {
      await (payload as any).update({ collection: 'posts', id: current.id, draft: false, data })
      created++
      console.log('Updated ', p.slug)
    } else {
      await (payload as any).create({ collection: 'posts', draft: false, data })
      created++
      console.log('Imported', p.slug)
    }
  } catch (e) {
    console.warn('FAILED ', p.slug, (e as Error).message)
  }
}

// Posts still using one of the removed demo categories move to the closest new category
const legacy = await payload.find({ collection: 'posts', where: { category: { in: Object.keys(LEGACY_TO_TOPIC) } }, limit: 500, pagination: false, depth: 0, draft: true })
let moved = 0
const demoSlugs = new Set(allPosts.filter((x) => x.demo).map((x) => x.slug))
for (const d of legacy.docs as any[]) {
  const to = SLUG_TOPIC[d.slug] ?? LEGACY_TO_TOPIC[d.category]
  // an old demo post imported earlier is hidden (set to draft, nothing is deleted); a post you wrote yourself keeps its status
  const published = d._status === 'published' && !demoSlugs.has(d.slug)
  try {
    await (payload as any).update({ collection: 'posts', id: d.id, draft: !published, data: { category: to, ...(published ? { _status: 'published' } : {}) } })
    moved++
    console.log('Moved   ', d.slug, '->', to)
  } catch (e) {
    console.warn('FAILED  ', d.slug, (e as Error).message)
  }
}

console.log(`\nDone. Imported/updated ${created}, already in database ${existing}, skipped ${skipped} (video/gallery stories). Moved ${moved} old-category posts.`)
if (skippedList.length) console.log('Skipped:', skippedList.join(', '))
process.exit(0)
