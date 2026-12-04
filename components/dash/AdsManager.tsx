'use client'
import Link from 'next/link'
import { useState, useTransition } from 'react'
import { I } from './ui'
import { Toast } from './DataTable'

export type AdRow = { id: string; name: string; description: string; page: string; format: string; enabled: boolean }
const TABS: [string, string][] = [['homepage', 'Homepage'], ['article', 'Article Page'], ['category', 'Category Page'], ['static', 'Static/Legal Pages']]

export default function AdsManager({ ads, toggle, remove, canEdit }: {
  ads: AdRow[]; toggle: (id: string, on: boolean) => Promise<{ ok: boolean; error?: string }>
  remove: (ids: string[]) => Promise<{ ok: boolean; error?: string }>; canEdit: boolean
}) {
  const [tab, setTab] = useState('homepage')
  const [q, setQ] = useState('')
  const [list, setList] = useState(ads)
  const [msg, setMsg] = useState('')
  const [, start] = useTransition()
  const shown = list.filter((a) => a.page === tab && `${a.name} ${a.description} ${a.page}`.toLowerCase().includes(q.toLowerCase()))
  const inTab = list.filter((a) => a.page === tab)
  const label = TABS.find((t) => t[0] === tab)![1]
  const flip = (a: AdRow) => start(async () => {
    setList(list.map((x) => (x.id === a.id ? { ...x, enabled: !a.enabled } : x)))
    const r = await toggle(a.id, !a.enabled)
    if (!r.ok) { setList(list); setMsg(r.error || 'Failed') } else setMsg(`${a.name} ${!a.enabled ? 'enabled' : 'disabled'}`)
  })
  const del = (a: AdRow) => { if (confirm(`Remove "${a.name}"?`)) start(async () => { const r = await remove([a.id]); if (r.ok) setList(list.filter((x) => x.id !== a.id)); setMsg(r.ok ? 'Ad removed' : r.error || 'Failed') }) }
  return (
    <div>
      <Toast key={tab} text={`${inTab.length} of ${inTab.length} ad positions configured for ${label}`} />
      {msg && <Toast key={msg} text={msg} />}
      <div className="d-bar"><div className="d-field d-field--wide"><I n="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ad positions by name, position, or description..." /></div>
        <Link className="d-btn d-btn--white" href="/dashboard/settings"><I n="cog" /> Settings</Link></div>
      <div className="d-segs">{TABS.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      <p className="d-muted">Ad placements on the {label.toLowerCase()}</p>
      {shown.length === 0 && <div className="d-card d-empty">No ad positions here yet. Add one with “Add ad position”.</div>}
      {shown.map((a) => (
        <div className="d-ad" key={a.id}>
          <div className="d-ad__top"><h3>{a.name}</h3><span className={a.enabled ? 'd-pill d-pill--ok2' : 'd-pill'}>{a.enabled ? 'Enabled' : 'Disabled'}</span></div>
          {a.description && <p>{a.description}</p>}
          <span className={`d-tag ${a.format === 'native' ? 'd-tag--native' : ''}`}>{a.format === 'native' ? '📰 Native Feed Ad' : 'html format'}</span>
          <div className="d-ad__row">
            <label className="d-switch"><input type="checkbox" checked={a.enabled} disabled={!canEdit} onChange={() => flip(a)} /><i /> Visible on website</label>
            <div className="d-ad__btns">
              <a className="d-btn d-btn--ghost" href="/" target="_blank" rel="noopener noreferrer"><I n="eye" size={13} /> Preview Ad</a>
              <Link className="d-btn d-btn--ghost" href={`/admin/collections/ads/${a.id}`}><I n="edit" size={13} /> Edit Ad</Link>
              {canEdit && <button className="d-btn d-btn--ghost red" onClick={() => del(a)}><I n="trash" size={13} /> Remove Ad</button>}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
