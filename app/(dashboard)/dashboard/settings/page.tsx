import { requireUser } from '@/lib/dash'
import { hasRole } from '@/lib/access'
import SettingsForm from '@/components/dash/SettingsForm'
import { saveSettings } from '../../actions'

export default async function Settings() {
  const { payload, user } = await requireUser('admin', 'editor')
  const s = await payload.findGlobal({ slug: 'site-settings', depth: 0 }).catch(() => ({}))
  return <SettingsForm initial={JSON.parse(JSON.stringify(s))} save={saveSettings} canEdit={hasRole(user, 'admin', 'editor')} />
}
