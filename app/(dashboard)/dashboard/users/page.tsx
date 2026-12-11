import { requireUser } from '@/lib/dash'
import { rolesOf } from '@/lib/access'
import { Btn, PageHead } from '@/components/dash/ui'
import DataTable from '@/components/dash/DataTable'
import { deleteDoc } from '../../actions'

export default async function Users() {
  const { payload, user } = await requireUser('admin', 'editor') // FIX: authors are redirected to /dashboard
  const r = await payload.find({ collection: 'users', limit: 200, depth: 0, pagination: false, overrideAccess: true })
  const rows = r.docs.map((u: any) => ({ id: String(u.id), name: u.name || u.email.split('@')[0], email: u.email, roles: rolesOf(u), status: 'ACTIVE', you: String(u.id) === String(user.id), edit: `/admin/collections/users/${u.id}` }))
  return (
    <>
      <PageHead title="User Management" sub="Manage members and pending system invitations." icon="users">
        <Btn href="/admin/collections/users/create" kind="primary">Invite New Member</Btn>
      </PageHead>
      <div className="d-tabs"><span className="d-tab d-tab--on">Active Members <b>{rows.length}</b></span><span className="d-tab">Pending Invites <b>0</b></span></div>
      <DataTable noun="rows" placeholder="Filter members by name or email" editBase="/admin/collections/users" deleteAction={deleteDoc.bind(null, 'users')} canDelete={rolesOf(user).includes('admin')}
        cols={[{ key: 'name', label: 'Name', type: 'person' }, { key: 'email', label: 'Email' }, { key: 'roles', label: 'Roles', type: 'roles', sort: false }, { key: 'status', label: 'Status', type: 'pill' }]} rows={rows} />
    </>
  )
}
