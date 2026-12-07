import { getPayload } from 'payload'
import config from '@payload-config'

// The website reports what visitors do with an ad: it was seen (impression), clicked or closed.
// The counters show up on the ad in Dashboard -> Ads Manager.
const FIELD: Record<string, string> = { impression: 'stats.impressions', click: 'stats.clicks', close: 'stats.closes' }

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}))
  const slotId = String(body?.slotId || '').slice(0, 80)
  const field = FIELD[String(body?.event)]
  if (!slotId || !field) return Response.json({ ok: false }, { status: 400 })
  try {
    const payload = (await getPayload({ config })) as any
    await payload.db.collections.ads.updateOne({ slotId }, { $inc: { [field]: 1 } })
    return Response.json({ ok: true })
  } catch {
    return Response.json({ ok: false }, { status: 500 })
  }
}
