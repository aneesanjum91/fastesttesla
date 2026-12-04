import { allPosts, fmtDate, requireUser } from '@/lib/dash'
import { Btn, PageHead } from '@/components/dash/ui'
import DataTable from '@/components/dash/DataTable'
import { deleteDoc } from '../../actions'

export default async function Posts({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  const { payload } = await requireUser()
  const docs = await allPosts(payload)
  const rows = docs.map((d) => ({
    id: String(d.id), title: d.title, sub: `/${d.slug}`, edit: `/admin/collections/posts/${d.id}`,
    view: d._status === 'published' ? `/post/${d.slug}` : undefined,
    status: d._status === 'published' ? 'Published' : 'Draft', author: d.author || '—', views: d.views || 0,
    date: fmtDate(d.publishedAt || d.createdAt),
  }))
  return (
    <>
      <PageHead title="Posts" sub="Create, edit, schedule, and publish your content."><Btn href="/admin/collections/posts/create" kind="primary">+ New Post</Btn></PageHead>
      <DataTable noun="posts" placeholder="Search posts by title" initialQuery={q} toast={`${rows.length} records loaded successfully`} editBase="/admin/collections/posts"
        deleteAction={deleteDoc.bind(null, 'posts')}
        cols={[{ key: 'title', label: 'Title', type: 'title' }, { key: 'status', label: 'Status', type: 'pill' }, { key: 'author', label: 'Author' }, { key: 'views', label: 'Views', type: 'num' }, { key: 'date', label: 'Date' }]}
        rows={rows} />
    </>
  )
}
