import { Fragment } from 'react'
import { requireUser } from '@/lib/dash'
import { PageHead } from '@/components/dash/ui'

// Read-only view of the rules enforced in collections/*.ts (see lib/access.ts). Change a rule there, then update this table.
const GROUPS: [string, [string, string, boolean[]][]][] = [
  ['Content', [['View Articles', 'posts.read', [true, true, true]], ['Create & Edit Drafts', 'posts.create', [true, true, true]], ['Publish Articles Live', 'posts.publish', [true, true, true]], ['Delete Articles', 'posts.delete', [true, true, false]]]],
  ['Media Library', [['Browse Global Media', 'media.read', [true, true, true]], ['Upload Files', 'media.create', [true, true, true]], ['Delete Files', 'media.delete', [true, true, false]]]],
  ['Advertising', [['View Ad Positions', 'ads.read', [true, true, true]], ['Manage Ad Positions', 'ads.update', [true, true, false]]]],
  ['API Access', [['Manage Secret API Keys', 'users.apiKey', [true, false, false]]]],
  ['System Config', [['Edit Site Settings', 'site-settings.update', [true, true, false]], ['Invite / Remove Users', 'users.create', [true, false, false]], ['Assign Roles', 'users.roles', [true, false, false]]]],
]
export default async function Permissions() {
  const { payload, user } = await requireUser('admin', 'editor')
  return (
    <>
      <PageHead title="Permissions" sub="What each role can do. Assign roles to people on the Users page." icon="shield" />
      <div className="d-card d-card--table">
        <table className="d-tbl d-tbl--plain">
          <thead><tr><th>Permission</th><th className="c">Admin</th><th className="c">Editor</th><th className="c">Author</th></tr></thead>
          <tbody>{GROUPS.map(([g, rows]) => (
            <Fragment key={g}>
              <tr className="d-grp"><td colSpan={4}>{g}</td></tr>
              {rows.map(([name, key, v]) => (<tr key={key}><td>{name}<small>{key}</small></td>{v.map((x, i) => <td key={i} className="c"><input type="checkbox" checked={x} readOnly disabled /></td>)}</tr>))}
            </Fragment>))}
          </tbody></table>
      </div>
    </>
  )
}
