'use client'
import { useState, useTransition } from 'react'
import { Toast } from './DataTable'

const SOCIAL: [string, string][] = [['facebook', 'Facebook'], ['twitter', 'Twitter'], ['youtube', 'Youtube'], ['instagram', 'Instagram']]
export default function SettingsForm({ initial, save, canEdit }: { initial: any; save: (d: any) => Promise<{ ok: boolean; error?: string }>; canEdit: boolean }) {
  const [d, setD] = useState<any>(initial)
  const [msg, setMsg] = useState('')
  const [pending, start] = useTransition()
  const set = (k: string, v: any) => setD({ ...d, [k]: v })
  const soc = (n: string, k: string, v: string) => setD({ ...d, [n]: { ...(d[n] || {}), [k]: v } })
  return (
    <>
      {msg && <Toast key={msg + Math.random()} text={msg} />}
      <div className="d-head"><div><h1 className="sm">Settings</h1><p>Site-wide configuration.</p></div>
        {canEdit && <button className="d-btn d-btn--primary" disabled={pending} onClick={() => start(async () => { const r = await save(d); setMsg(r.ok ? 'Settings saved' : r.error || 'Failed') })}>Save settings</button>}</div>
      <fieldset disabled={!canEdit} className="d-set">
        <div className="d-col">
          <section className="d-card"><h2>General</h2>
            <label>Site title<input value={d.siteTitle || ''} onChange={(e) => set('siteTitle', e.target.value)} /></label>
            <label>Analytics key<input value={d.analyticsKey || ''} onChange={(e) => set('analyticsKey', e.target.value)} /></label>
            <label className="d-check"><input type="checkbox" checked={d.enableAds !== false} onChange={(e) => set('enableAds', e.target.checked)} /> Enable ads globally</label></section>
          <section className="d-card"><h2>Default SEO</h2>
            <label>Meta title (max 60)<input maxLength={60} value={d.metaTitle || ''} onChange={(e) => set('metaTitle', e.target.value)} /><small>{(d.metaTitle || '').length}/60</small></label>
            <label>Meta description (max 160)<textarea maxLength={160} value={d.metaDescription || ''} onChange={(e) => set('metaDescription', e.target.value)} /><small>{(d.metaDescription || '').length}/160</small></label></section>
        </div>
        <section className="d-card"><h2>Social Media Links</h2>
          {SOCIAL.map(([k, l]) => (
            <div className="d-soc" key={k}><h4><i />{l}</h4>
              <label>Link URL<input value={d[k]?.url || ''} onChange={(e) => soc(k, 'url', e.target.value)} /></label>
              <label>Display Count (e.g. 1.2M)<input value={d[k]?.count || ''} onChange={(e) => soc(k, 'count', e.target.value)} /></label></div>))}
        </section>
      </fieldset>
    </>
  )
}
