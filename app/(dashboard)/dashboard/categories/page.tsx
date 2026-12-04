import { CATEGORIES } from '@/collections/Posts'
import { allPosts, requireUser, slugify } from '@/lib/dash'
import { PageHead } from '@/components/dash/ui'
import DataTable from '@/components/dash/DataTable'

const COLORS = ['#e67e22', '#8e6e53', '#2c3e50', '#27ae60', '#3498db', '#9b59b6', '#e74c3c', '#16a085']
export default async function Categories() {
  const { payload } = await requireUser()
  const docs = await allPosts(payload)
  const rows = CATEGORIES.map((name, i) => ({ id: name, name, slug: slugify(name), color: COLORS[i % COLORS.length], posts: docs.filter((d) => d.category === name).length, parent: '—' }))
  return (
    <>
      <PageHead title="Categories" sub="Organize content with optional hierarchy.">
        <button className="d-btn d-btn--primary" disabled title="The category list is defined in collections/Posts.ts (CATEGORIES)">+ New Category</button>
      </PageHead>
      <DataTable noun="rows" placeholder="Search categories by name" toast={`${rows.length} records loaded successfully`}
        cols={[{ key: 'name', label: 'Name' }, { key: 'slug', label: 'Slug' }, { key: 'color', label: 'Color', type: 'color', sort: false }, { key: 'posts', label: 'Posts', type: 'num' }, { key: 'parent', label: 'Parent', sort: false }]}
        rows={rows} />
    </>
  )
}
