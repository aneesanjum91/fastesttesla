'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { I } from './ui'
import { Toast } from './DataTable'
import AdPreview from './AdPreview'
import { isConfigured } from '@/lib/ads'
import type { AdInput } from '@/app/(dashboard)/actions'

type Res = { ok: boolean; error?: string }
export type AdRow = {
  id: string; slotId: string; name: string; description: string; page: string; format: string; enabled: boolean; snippet: string; mediaUrl: string; clickUrl: string
  native: { title: string; excerpt: string; image: string; sponsorName: string; sponsorLabel: string }
  sizes: { desktop: string; tablet: string; mobile: string }
  showLabel: boolean; labelText: string; showClose: boolean; impressions: number; clicks: number; closes: number
}
const FORMATS: [string, string][] = [['html', 'HTML / script code'], ['banner', 'Image banner'], ['video', 'Direct video'], ['native', 'Native feed ad']]
const FMT_TAG: Record<string, string> = { html: 'html format', banner: '🖼 Image banner', video: '🎬 Direct video', native: '📰 Native Feed Ad' }
type Form = Omit<AdInput, 'id'>
const toForm = (a: AdRow): Form => ({ format: a.format, snippet: a.snippet, mediaUrl: a.mediaUrl, clickUrl: a.clickUrl, enabled: a.enabled, native: { ...a.native }, sizes: { ...a.sizes }, showLabel: a.showLabel, labelText: a.labelText, showClose: a.showClose })
const TEMPLATES: [string, string][] = [
  ['Clickable image banner', '<a href="https://example.com" target="_blank" rel="noopener sponsored"><img src="https://example.com/banner.jpg" alt="Advertisement" style="display:block;max-width:100%;height:auto"></a>'],
  ['Text call-to-action', '<a href="https://example.com" target="_blank" rel="noopener sponsored" style="display:flex;align-items:center;justify-content:center;height:100%;min-height:60px;background:#0f172a;color:#fff;font:600 16px Arial,sans-serif;text-decoration:none;border-radius:8px;padding:12px">Your offer here — tap to learn more →</a>'],
  ['Google AdSense tag', '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossorigin="anonymous"></script>\n<ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-XXXXXXXXXXXXXXXX" data-ad-slot="0000000000" data-ad-format="auto"></ins>\n<script>(adsbygoogle = window.adsbygoogle || []).push({});</script>'],
]
export type Override = { slotId: string; enabled: boolean; snippet: string }
export type ArticleRow = { id: string; title: string; slug: string; date: string; overrides: Override[] }
const TABS: [string, string][] = [['homepage', 'Homepage'], ['article', 'Article Page'], ['category', 'Category Page'], ['static', 'Static/Legal Pages']]
const PER = 10

export default function AdsManager({ ads, articles, canEdit, toggle, save, removeCode, saveOverrides }: {
  ads: AdRow[]; articles: ArticleRow[]; canEdit: boolean
  toggle: (id: string, on: boolean) => Promise<Res>
  save: (i: AdInput) => Promise<Res>
  removeCode: (id: string) => Promise<Res>
  saveOverrides: (postId: string, o: Override[]) => Promise<Res>
}) {
  const router = useRouter()
  const [tab, setTab] = useState('homepage')
  const [q, setQ] = useState('')
  const [aq, setAq] = useState('')
  const [page, setPage] = useState(0)
  const [msg, setMsg] = useState('')
  const [edit, setEdit] = useState<AdRow | null>(null)
  const [form, setForm] = useState<Form | null>(null)
  const [etab, setEtab] = useState<'code' | 'media'>('code')
  const [preview, setPreview] = useState<AdRow | null>(null)
  const [art, setArt] = useState<ArticleRow | null>(null)
  const [ov, setOv] = useState<Record<string, Override>>({})
  const [err, setErr] = useState('')
  const [pending, start] = useTransition()

  const label = TABS.find((t) => t[0] === tab)![1]
  const inTab = ads.filter((a) => a.page === tab)
  const configured = inTab.filter((a) => isConfigured(a)).length
  const shown = inTab.filter((a) => `${a.name} ${a.description} ${a.slotId}`.toLowerCase().includes(q.toLowerCase()))
  const articleSlots = ads.filter((a) => a.page === 'article')
  const withOv = articles.filter((a) => a.overrides.length).length
  const arts = articles.filter((a) => `${a.title} ${a.slug}`.toLowerCase().includes(aq.toLowerCase()))
  const pages = Math.max(1, Math.ceil(arts.length / PER))
  const cur = Math.min(page, pages - 1)

  const done = (r: Res, ok: string) => { if (!r.ok) return setErr(r.error || 'Failed'); setMsg(ok); setEdit(null); setArt(null); router.refresh() }
  const openEdit = (a: AdRow) => { setErr(''); setEdit(a); setForm(toForm(a)); setEtab(a.format === 'html' ? 'code' : 'media') }
  const openArt = (a: ArticleRow) => {
    setErr(''); setArt(a)
    setOv(Object.fromEntries(articleSlots.map((s) => [s.slotId, a.overrides.find((o) => o.slotId === s.slotId) || { slotId: s.slotId, enabled: true, snippet: '' }])))
  }
  const flip = (a: AdRow) => start(async () => { const r = await toggle(a.id, !a.enabled); setMsg(r.ok ? `${a.name} ${!a.enabled ? 'enabled' : 'disabled'}` : r.error || 'Failed'); router.refresh() })
  const clear = (a: AdRow) => { if (confirm(`Remove the ad code from "${a.name}"? The position stays, but is Not Configured.`)) start(async () => { done(await removeCode(a.id), 'Ad removed') }) }

  return (
    <div>
      {tab !== 'article' && <Toast key={tab} text={`${configured} of ${inTab.length} ad positions configured for ${label}`} />}
      {tab === 'article' && <Toast key="art" text={`${articles.length} articles found — ${withOv} configured with custom ads`} />}
      {msg && <Toast key={msg} text={msg} />}
      <div className="d-bar"><div className="d-field d-field--wide"><I n="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ad positions by name, position, or description..." /></div>
        <Link className="d-btn d-btn--white" href="/dashboard/settings"><I n="cog" /> Settings</Link></div>
      <div className="d-segs">{TABS.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setPage(0) }}>{l}</button>)}</div>

      {tab === 'article' && (
        <>
          <p className="d-muted">Configure article-specific ad overrides. Select an article below to manage its custom ad placements.</p>
          {articleSlots.length === 0 && <div className="d-card d-empty">No article-page ad positions yet. Add one with “Add ad position” (page: Article Page).</div>}
          <div className="d-bar"><div className="d-field d-field--wide"><I n="search" /><input value={aq} onChange={(e) => { setAq(e.target.value); setPage(0) }} placeholder="Search articles by title or slug..." /></div></div>
          {arts.slice(cur * PER, cur * PER + PER).map((a) => (
            <div className="d-ad d-art" key={a.id}>
              <div><h3>{a.title}</h3><p>{a.slug} • {a.date}</p>
                <span className={a.overrides.length ? 'd-tag d-tag--on' : 'd-tag'}>{a.overrides.length ? `${a.overrides.length} overrides` : 'Site-wide defaults'}</span></div>
              {canEdit && articleSlots.length > 0 && <button className="d-btn d-btn--ghost" onClick={() => openArt(a)}><I n="edit" size={13} /> Edit</button>}
            </div>
          ))}
          {arts.length === 0 && <div className="d-card d-empty">No articles found.</div>}
          <div className="d-foot"><span>Page {cur + 1} of {pages} ({arts.length} total articles)</span>
            <div className="d-pager"><button disabled={cur === 0} onClick={() => setPage(cur - 1)}>‹ Previous</button><button disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>Next ›</button></div></div>
        </>
      )}

      {tab !== 'article' && (
        <>
      <p className="d-muted">Ad placements on {label === 'Homepage' ? 'the main homepage' : label === 'Category Page' ? 'category listing pages' : `the ${label.toLowerCase()}`}</p>
          {shown.length === 0 && <div className="d-card d-empty">No ad positions here yet. Add one with “Add ad position”.</div>}
          {shown.map((a) => {
            const on = isConfigured(a)
            return (
              <div className={on ? 'd-ad' : 'd-ad d-ad--off'} key={a.id}>
                <div className="d-ad__top"><h3>{a.name}</h3>
                  {on ? <span className={a.enabled ? 'd-pill d-pill--ok2' : 'd-pill'}>{a.enabled ? 'Enabled' : 'Disabled'}</span> : <span className="d-pill d-pill--none">Not Configured</span>}</div>
                {a.description && <p>{a.description}</p>}
                {on ? <span className={`d-tag ${a.format === 'native' ? 'd-tag--native' : ''}`}>{FMT_TAG[a.format] || 'html format'}</span> : <p className="d-muted">No ad snippet configured</p>}
                <div className="d-ad__row">
                  {on ? <label className="d-switch"><input type="checkbox" checked={a.enabled} disabled={!canEdit || pending} onChange={() => flip(a)} /><i /> Visible on website</label> : <span />}
                  <div className="d-ad__btns">
                    {on ? (
                      <>
                        <button className="d-btn d-btn--ghost" onClick={() => setPreview(a)}><I n="eye" size={13} /> Preview Ad</button>
                        {canEdit && <button className="d-btn d-btn--ghost" onClick={() => openEdit(a)}><I n="edit" size={13} /> Edit Ad</button>}
                        {canEdit && <button className="d-btn d-btn--ghost red" disabled={pending} onClick={() => clear(a)}><I n="trash" size={13} /> Remove Ad</button>}
                      </>
                    ) : canEdit && <button className="d-btn d-btn--ghost" onClick={() => openEdit(a)}><I n="plus" size={13} /> Add Ad</button>}
                  </div>
                </div>
              </div>
            )
          })}
        </>
      )}

      {edit && form && (
        <div className="d-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) setEdit(null) }}>
          <form className="d-dialog d-dialog--wide" onSubmit={(e) => {
            e.preventDefault()
            if (!isConfigured(form)) return setErr(form.format === 'native' ? 'Add a title for the native ad.' : form.format === 'html' ? 'Paste the ad code first.' : 'Add the image / video URL first.')
            start(async () => done(await save({ id: edit.id, ...form }), 'Ad saved'))
          }}>
            <h2>Configure Ad Position</h2>
            <p className="d-muted">{edit.name} · slot id <code>{edit.slotId}</code></p>
            <div className="d-etabs">
              <button type="button" className={etab === 'code' ? 'on' : ''} onClick={() => { setEtab('code'); setForm({ ...form, format: 'html' }) }}>&lt;&gt; Custom Code &amp; Templates</button>
              <button type="button" className={etab === 'media' ? 'on' : ''} onClick={() => { setEtab('media'); setForm({ ...form, format: form.format === 'html' ? 'banner' : form.format }) }}>↑ Media Content</button>
            </div>
            {etab === 'media' && <label>Ad type<select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value })}>{FORMATS.filter(([k]) => k !== 'html').map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>}
            {form.format === 'html' && (
              <>
                <label>Apply a template<select value="" onChange={(e) => { const t = TEMPLATES[Number(e.target.value)]; if (t) setForm({ ...form, snippet: t[1] }) }}><option value="" disabled>Choose an ad template...</option>{TEMPLATES.map(([l], i) => <option key={l} value={i}>{l}</option>)}</select></label>
                <label>Ad code (HTML / script)<textarea rows={7} spellCheck={false} value={form.snippet} onChange={(e) => setForm({ ...form, snippet: e.target.value })} placeholder={'<!-- Paste your ad code here -->'} /></label>
              </>
            )}
            {(form.format === 'banner' || form.format === 'video') && <label>{form.format === 'banner' ? 'Image URL' : 'Video URL (mp4)'}<input value={form.mediaUrl} onChange={(e) => setForm({ ...form, mediaUrl: e.target.value })} placeholder="https://… or /images/banner.jpg" /></label>}
            {form.format === 'native' && (
              <>
                <label>Title<input value={form.native.title} onChange={(e) => setForm({ ...form, native: { ...form.native, title: e.target.value } })} /></label>
                <label>Excerpt<textarea rows={2} value={form.native.excerpt} onChange={(e) => setForm({ ...form, native: { ...form.native, excerpt: e.target.value } })} /></label>
                <label>Image URL<input value={form.native.image} onChange={(e) => setForm({ ...form, native: { ...form.native, image: e.target.value } })} /></label>
                <div className="d-two"><label>Sponsor name<input value={form.native.sponsorName} onChange={(e) => setForm({ ...form, native: { ...form.native, sponsorName: e.target.value } })} /></label>
                  <label>Sponsor label<input value={form.native.sponsorLabel} onChange={(e) => setForm({ ...form, native: { ...form.native, sponsorLabel: e.target.value } })} /></label></div>
              </>
            )}
            {form.format !== 'html' && <label>Click-through URL<input value={form.clickUrl} onChange={(e) => setForm({ ...form, clickUrl: e.target.value })} placeholder="https://advertiser.com/landing" /></label>}
            <div className="d-fieldrow"><span>Size per device (width x height)</span>
              <div className="d-three">
                {(['desktop', 'tablet', 'mobile'] as const).map((k) => <label key={k}>{k[0].toUpperCase() + k.slice(1)}<input value={form.sizes[k]} onChange={(e) => setForm({ ...form, sizes: { ...form.sizes, [k]: e.target.value } })} placeholder={k === 'desktop' ? '728x90' : k === 'tablet' ? '468x60' : '320x50'} /></label>)}
              </div></div>
            <div className="d-two">
              <label className="d-switch"><input type="checkbox" checked={form.showLabel} onChange={(e) => setForm({ ...form, showLabel: e.target.checked })} /><i /> Show label</label>
              {form.showLabel && <label>Label text<input value={form.labelText} onChange={(e) => setForm({ ...form, labelText: e.target.value })} /></label>}
            </div>
            <label className="d-switch"><input type="checkbox" checked={form.showClose} onChange={(e) => setForm({ ...form, showClose: e.target.checked })} /><i /> Visitors can close this ad</label>
            <label className="d-switch"><input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} /><i /> Visible on website</label>
            <small>Ad code runs in a sandboxed frame, so it cannot change the site.</small>
            {err && <p className="d-err">{err}</p>}
            <div className="d-dialog__foot"><button type="button" className="d-btn" onClick={() => setEdit(null)}>Cancel</button><button className="d-btn d-btn--primary" disabled={pending}>{pending ? 'Saving…' : 'Save ad'}</button></div>
          </form>
        </div>
      )}

      {preview && <AdPreview ad={preview} onClose={() => setPreview(null)} />}

      {art && (
        <div className="d-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) setArt(null) }}>
          <form className="d-dialog d-dialog--wide" onSubmit={(e) => {
            e.preventDefault()
            // a position is only saved as an override if it was changed: custom code, or switched off for this article
            const list = Object.values(ov).filter((o) => o.snippet.trim() || !o.enabled)
            start(async () => done(await saveOverrides(art.id, list), 'Article ads saved'))
          }}>
            <h2>Ads for this article</h2>
            <p className="d-muted">{art.title}. Leave a position empty to use the site-wide ad.</p>
            {articleSlots.map((s) => {
              const o = ov[s.slotId]
              return (
                <div className="d-ovr" key={s.slotId}>
                  <b>{s.name}</b>
                  <textarea rows={4} spellCheck={false} value={o?.snippet || ''} placeholder="Custom ad code for this article only (optional)" onChange={(e) => setOv({ ...ov, [s.slotId]: { ...o, snippet: e.target.value } })} />
                  <label className="d-switch"><input type="checkbox" checked={o?.enabled !== false} onChange={(e) => setOv({ ...ov, [s.slotId]: { ...o, enabled: e.target.checked } })} /><i /> Visible on this article</label>
                </div>
              )
            })}
            {err && <p className="d-err">{err}</p>}
            <div className="d-dialog__foot"><button type="button" className="d-btn" onClick={() => setArt(null)}>Cancel</button><button className="d-btn d-btn--primary" disabled={pending}>{pending ? 'Saving…' : 'Save'}</button></div>
          </form>
        </div>
      )}
    </div>
  )
}
