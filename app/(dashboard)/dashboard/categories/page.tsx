import { allPosts, getP, requireUser } from '@/lib/dash'
import { hasRole } from '@/lib/access'
import { PageHead } from '@/components/dash/ui'
import CategoriesTable, { type CatRow } from '@/components/dash/CategoriesTable'
import { deleteCategories, saveCategory } from '../../actions'

export default async function Categories() {
  const { payload, user } = await requireUser()
  const [cats, posts] = await Promise.all([
    (await getP()).find({ collection: 'categories', limit: 500, pagination: false, depth: 0, sort: 'order' }),
    allPosts(payload),
  ])
  const docs = cats.docs as any[]
  const pid = (d: any) => (d.parent && typeof d.parent === 'object' ? d.parent.id : d.parent) || null
  const byName = new Map<string, number>()
  for (const p of posts) byName.set(p.category, (byName.get(p.category) || 0) + 1)
  const own = (d: any) => byName.get(d.name) || 0

  // Only the main categories are listed here. Child categories are not shown as rows.
  // A main category's post count includes the posts of its child categories.
  const mains = docs.filter((d) => !pid(d))
  const rows: CatRow[] = mains.map((d) => {
    const kids = docs.filter((c) => pid(c) === d.id)
    return {
      id: String(d.id), name: d.name, slug: d.slug, color: d.color || '#3498db', parentId: null,
      parent: '—', description: d.description || '',
      posts: own(d) + kids.reduce((n, c) => n + own(c), 0),
      hasChildren: kids.length > 0, subs: kids.length,
    }
  })
  const parents = mains.map((d) => ({ id: String(d.id), name: d.name }))
  return (
    <>
      <PageHead title="Categories" sub="Main categories of the website." />
      <CategoriesTable rows={rows} parents={parents} canEdit={hasRole(user, 'admin', 'editor')} save={saveCategory} remove={deleteCategories} />
    </>
  )
}
