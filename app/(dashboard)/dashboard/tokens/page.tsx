import { requireUser, fmtDate } from '@/lib/dash'
import { hasRole } from '@/lib/access'
import Tokens from '@/components/dash/Tokens'
import { generateToken, revokeToken } from '../../actions'

export default async function TokensPage() {
  const { payload, user } = await requireUser()
  const r = await payload.find({ collection: 'users', where: { enableAPIKey: { equals: true } }, limit: 100, depth: 0, pagination: false, overrideAccess: true, showHiddenFields: true })
  const rows = r.docs.map((u: any) => ({ id: String(u.id), name: u.name || u.email, prefix: String(u.apiKey || '').slice(0, 6), created: fmtDate(u.updatedAt), used: '—' }))
  return <Tokens rows={rows} generate={generateToken} revoke={revokeToken} isAdmin={hasRole(user, 'admin')} />
}
