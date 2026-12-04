import { requireUser } from '@/lib/dash'
import { hasRole } from '@/lib/access'
import { Btn, PageHead } from '@/components/dash/ui'
import AdsManager from '@/components/dash/AdsManager'
import { deleteDoc, setAdEnabled } from '../../actions'

export default async function Ads() {
  const { payload, user } = await requireUser()
  const r = await payload.find({ collection: 'ads', limit: 200, depth: 0, pagination: false, sort: 'createdAt' })
  const ads = r.docs.map((a: any) => ({ id: String(a.id), name: a.name, description: a.description || '', page: a.page, format: a.format || 'html', enabled: a.enabled !== false }))
  const can = hasRole(user, 'admin', 'editor')
  return (
    <>
      <PageHead title="Ads Manager" sub="Manage advertisement placements across your website. Enable/disable positions and edit ad details.">
        {can && <Btn href="/admin/collections/ads/create" kind="primary">+ Add ad position</Btn>}
      </PageHead>
      <AdsManager ads={ads} canEdit={can} toggle={setAdEnabled} remove={deleteDoc.bind(null, 'ads')} />
    </>
  )
}
