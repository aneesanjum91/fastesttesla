import { requireUser } from '@/lib/dash'
import { PageHead } from '@/components/dash/ui'
import UploadMedia from '@/components/dash/UploadMedia'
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
      <PageHead title="Media Library" sub="Manage your images, videos, and ad creatives."><UploadMedia label="↑ Upload New File" primary /></PageHead>
      <MediaGrid items={items} />
    </>
  )
}
