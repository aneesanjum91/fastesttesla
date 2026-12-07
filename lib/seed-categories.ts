// Creates the categories of lib/categories.ts in the database (skips any that already exist).
// Used by `npm run seed` and `npm run import:existing`. Plain relative imports: it also runs outside Next.js.
import { CATEGORY_TREE } from './categories'

export const CATEGORY_COLORS = ['#e67e22', '#2c3e50', '#27ae60', '#3498db', '#9b59b6', '#e74c3c', '#16a085', '#8e6e53']

export async function ensureCategories(payload: any): Promise<number> {
  const have = await payload.find({ collection: 'categories', limit: 500, pagination: false, depth: 0, overrideAccess: true })
  const idOf = new Map<string, string>(have.docs.map((d: any) => [d.slug, String(d.id)]))
  let created = 0
  for (const [i, p] of CATEGORY_TREE.entries()) {
    if (!idOf.has(p.slug)) {
      const doc = await payload.create({
        collection: 'categories',
        data: { name: p.name, slug: p.slug, short: p.short, description: p.desc, color: CATEGORY_COLORS[i % CATEGORY_COLORS.length], order: i * 100 },
      })
      idOf.set(p.slug, String(doc.id))
      created++
    }
    for (const [j, c] of p.children.entries()) {
      if (idOf.has(c.slug)) continue
      const doc = await payload.create({
        collection: 'categories',
        data: { name: c.name, slug: c.slug, description: c.desc, color: CATEGORY_COLORS[i % CATEGORY_COLORS.length], parent: idOf.get(p.slug), order: i * 100 + j + 1 },
      })
      idOf.set(c.slug, String(doc.id))
      created++
    }
  }
  return created
}
