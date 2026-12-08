import { requireUser } from '@/lib/dash'
import { Btn, PageHead } from '@/components/dash/ui'
import MediaGrid from '@/components/dash/MediaGrid'

export default async function Media() {
  const { payload } = await requireUser()
  const r = await payload.find({ collection: 'media', where: { source: { equals: 'upload' } }, limit: 500, depth: 0, pagination: false, sort: '-createdAt' })
  const items = r.docs.map((m: any) => ({
    id: String(m.id), name: m.filename || 'file', url: m.url || '', alt: m.alt || '', size: m.filesize || 0,
    kind: String(m.mimeType || '').startsWith('image') ? 'image' : String(m.mimeType || '').startsWith('video') ? 'video' : 'other',
  }))
  return (
    <>
      <PageHead title="Media Library" sub="Manage your images, videos, and ad creatives."><Btn href="/admin/collections/media/create" kind="primary">↑ Upload New File</Btn></PageHead>
      <MediaGrid items={items} />
    </>
  )
}
