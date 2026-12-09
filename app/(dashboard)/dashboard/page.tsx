import Link from 'next/link'
import { allPosts, fmt, requireUser } from '@/lib/dash'
import { Btn, PageHead, Pill } from '@/components/dash/ui'
import { Toast } from '@/components/dash/DataTable'
import UploadMedia from '@/components/dash/UploadMedia'

export default async function Overview() {
  const { payload } = await requireUser()
  const docs = await allPosts(payload)
  const published = docs.filter((d) => d._status === 'published').length
  const views = docs.reduce((n, d) => n + (d.views || 0), 0)
  const recent = [...docs].sort((a, b) => +new Date(b.publishedAt || b.createdAt) - +new Date(a.publishedAt || a.createdAt)).slice(0, 5)
  const stats: [string, string][] = [['Total posts', fmt(docs.length)], ['Total views', fmt(views)], ['Drafts', fmt(docs.length - published)], ['Published', fmt(published)]]
  return (
    <>
      <Toast text={`${docs.length} records loaded successfully`} />
      <PageHead title="Overview" sub="Key metrics and the latest content updates.">
        <Btn href="/admin/collections/posts/create" kind="primary">Add New post</Btn>
        <Btn href="/dashboard/categories">Add New category</Btn>
        <UploadMedia label="Upload media" />
      </PageHead>
      <div className="d-stats">{stats.map(([l, v]) => <div className="d-card" key={l}><span>{l}</span><b>{v}</b></div>)}</div>
      <div className="d-card d-card--table">
        <div className="d-card__bar"><h2>Recent posts</h2><Link href="/dashboard/posts">View all</Link></div>
        <table className="d-tbl d-tbl--plain">
          <thead><tr><th>Title</th><th>Status</th><th className="num">Views</th></tr></thead>
          <tbody>
            {recent.length === 0 && <tr><td colSpan={3} className="d-empty">No posts yet.</td></tr>}
            {recent.map((d) => (
              <tr key={d.id}>
                <td><Link className="d-t" href={`/admin/collections/posts/${d.id}`}>{d.title}</Link><small>/{d.slug}</small></td>
                <td>{d._status === 'published' ? 'Published' : 'Draft'}</td>
                <td className="num">{fmt(d.views || 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
