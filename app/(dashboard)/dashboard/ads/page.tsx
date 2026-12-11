import { allPosts, fmtDate, requireUser } from '@/lib/dash'
import { hasRole } from '@/lib/access'
import { cleanAppearance, cleanLayout, normalizeAd } from '@/lib/ads'
import { PageHead } from '@/components/dash/ui'
import AdsManager from '@/components/dash/AdsManager'
import { removeAdCode, saveAd, saveArticleOverrides, setAdEnabled } from '../../actions'

export default async function Ads() {
  const { payload, user } = await requireUser('admin', 'editor')
  const [r, posts] = await Promise.all([
    payload.find({ collection: 'ads', limit: 200, depth: 0, pagination: false, sort: 'createdAt' }),
    allPosts(payload),
  ])
  const ads = r.docs.map((raw: any) => { const a = normalizeAd(raw); return {
    id: String(a.id), slotId: a.slotId, name: a.name, description: a.description || '', page: a.page, format: a.format || 'html',
    enabled: a.enabled !== false, snippet: a.snippet || '', mediaUrl: a.mediaUrl || '', clickUrl: a.clickUrl || '',
    native: { title: a.native?.title || '', excerpt: a.native?.excerpt || '', image: a.native?.image || '', sponsorName: a.native?.sponsorName || '', sponsorLabel: a.native?.sponsorLabel || 'Sponsored' },
    sizes: { desktop: a.sizes?.desktop || '', tablet: a.sizes?.tablet || '', mobile: a.sizes?.mobile || '' },
    layout: cleanLayout(a.layout), appearance: cleanAppearance(a.appearance),
    showLabel: a.showLabel !== false, labelText: a.labelText || 'Advertisement', showClose: !!a.showClose,
    impressions: a.stats?.impressions || 0, clicks: a.stats?.clicks || 0, closes: a.stats?.closes || 0,
  } })
  const articles = posts.map((p: any) => ({
    id: String(p.id), title: p.title, slug: p.slug, date: fmtDate(p.publishedAt || p.createdAt),
    overrides: (p.adOverrides || []).map((o: any) => ({ slotId: o.slotId, enabled: o.enabled !== false, snippet: o.snippet || '' })),
  }))
  const can = hasRole(user, 'admin', 'editor')
  return (
    <>
      <PageHead title="Ads Manager" sub="Manage advertisement placements across your website. Enable/disable positions, configure ad snippets, and preview ads." />
      <AdsManager ads={ads} articles={articles} canEdit={can} toggle={setAdEnabled} save={saveAd} removeCode={removeAdCode} saveOverrides={saveArticleOverrides} />
    </>
  )
}
