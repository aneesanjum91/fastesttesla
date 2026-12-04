import { Gutter } from '@payloadcms/ui'
import Link from 'next/link'
import type { AdminViewServerProps } from 'payload'

// Custom admin home ("Overview"): stat cards + recent posts, in the style of the reference dashboards.
const fmt = (n: number) => n.toLocaleString('en-US')
const fmtDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '-'

export default async function Dashboard({ initPageResult }: AdminViewServerProps) {
  const { req } = initPageResult
  const payload = req.payload
  const admin = payload.config.routes.admin

  // latest state of every post (drafts included), only the fields we need
  const all = await payload.find({
    collection: 'posts',
    draft: true,
    limit: 1000,
    pagination: false,
    depth: 0,
    sort: '-updatedAt',
    select: { title: true, slug: true, excerpt: true, _status: true, views: true, author: true, updatedAt: true },
  })
  const docs = all.docs
  const published = docs.filter((d) => d._status === 'published').length
  const drafts = docs.filter((d) => d._status !== 'published').length
  const totalViews = docs.reduce((n, d) => n + (typeof d.views === 'number' ? d.views : 0), 0)
  const recent = docs.slice(0, 5)

  const stats: [string, string][] = [
    ['Total posts', fmt(docs.length)],
    ['Total views', fmt(totalViews)],
    ['Drafts', fmt(drafts)],
    ['Published', fmt(published)],
  ]

  return (
    <Gutter>
    <div className="ft-dash">
      <div className="ft-dash__head">
        <div>
          <h1>Overview</h1>
          <p>Key metrics and the latest content updates.</p>
        </div>
        <div className="ft-dash__actions">
          <Link className="ft-btn ft-btn--primary" href={`${admin}/collections/posts/create`}>Add new post</Link>
          <Link className="ft-btn" href={`${admin}/collections/media/create`}>Upload media</Link>
        </div>
      </div>

      <div className="ft-dash__stats">
        {stats.map(([label, value]) => (
          <div className="ft-card" key={label}>
            <span>{label}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>

      <div className="ft-card ft-card--table">
        <div className="ft-card__bar">
          <h2>Recent posts</h2>
          <Link href={`${admin}/collections/posts`}>View all</Link>
        </div>
        <table className="ft-table">
          <thead>
            <tr><th>Title</th><th>Status</th><th>Updated</th><th className="r">Views</th></tr>
          </thead>
          <tbody>
            {recent.length === 0 && (
              <tr><td colSpan={4} className="ft-empty">No posts yet. Click “Add new post” to write your first one.</td></tr>
            )}
            {recent.map((d) => (
              <tr key={d.id}>
                <td>
                  <Link href={`${admin}/collections/posts/${d.id}`}>{d.title}</Link>
                  <small>/post/{d.slug}</small>
                </td>
                <td><span className={d._status === 'published' ? 'ft-pill ft-pill--ok' : 'ft-pill'}>{d._status === 'published' ? 'Published' : 'Draft'}</span></td>
                <td>{fmtDate(d.updatedAt)}</td>
                <td className="r">{fmt(typeof d.views === 'number' ? d.views : 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
    </Gutter>
  )
}
