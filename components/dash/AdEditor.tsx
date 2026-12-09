'use client'
import { useMemo, useState } from 'react'
import { I } from './ui'
import {
  AD_SIZES, DEFAULT_APPEARANCE, DEFAULT_SPACING, DEVICES, SHADOWS, appearanceCss, creativeHtml, effectiveSize, isConfigured, parseSize, positionInfo, recommendedSizes,
  type Device,
} from '@/lib/ads'
import type { AdInput } from '@/app/(dashboard)/actions'
import type { AdRow } from './AdsManager'

// "Edit Ad" like the Montelo Ads Manager: one big modal with a live Desktop / Tablet / Mobile preview on the left and
// Sizing / Appearance settings on the right, saved together with "Save Ad Configuration".
// (A third tab, Content, keeps the ad code / image / video / native fields that this dashboard already had.)
export type AdForm = Omit<AdInput, 'id'>
type Tab = 'sizing' | 'appearance' | 'content'

const FORMATS: [string, string][] = [['banner', 'Image banner'], ['video', 'Direct video'], ['native', 'Native feed ad']]
const TEMPLATES: [string, string][] = [
  ['Clickable image banner', '<a href="https://example.com" target="_blank" rel="noopener sponsored"><img src="https://example.com/banner.jpg" alt="Advertisement" style="display:block;max-width:100%;height:auto"></a>'],
  ['Text call-to-action', '<a href="https://example.com" target="_blank" rel="noopener sponsored" style="display:flex;align-items:center;justify-content:center;height:100%;min-height:60px;background:#0f172a;color:#fff;font:600 16px Arial,sans-serif;text-decoration:none;border-radius:8px;padding:12px">Your offer here — tap to learn more →</a>'],
  ['Google AdSense tag', '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossorigin="anonymous"></script>\n<ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-XXXXXXXXXXXXXXXX" data-ad-slot="0000000000" data-ad-format="auto"></ins>\n<script>(adsbygoogle = window.adsbygoogle || []).push({});</script>'],
]
const toForm = (a: AdRow): AdForm => ({
  format: a.format, snippet: a.snippet, mediaUrl: a.mediaUrl, clickUrl: a.clickUrl, enabled: a.enabled, native: { ...a.native }, sizes: { ...a.sizes },
  showLabel: a.showLabel, labelText: a.labelText, showClose: a.showClose,
  layout: { desktop: { ...a.layout.desktop }, tablet: { ...a.layout.tablet }, mobile: { ...a.layout.mobile } }, appearance: { ...a.appearance },
})
const frame = (code: string) => `<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>html,body{margin:0;background:transparent;overflow:hidden}img,video{display:block;max-width:100%}</style></head><body>${code}</body></html>`

function Slider({ label, value, min = 0, max, onChange, mark, text, small }: {
  label: string; value: number; min?: number; max: number; onChange: (n: number) => void; mark?: number; text?: string; small?: boolean
}) {
  const pct = (v: number) => Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100))
  const tone = mark === undefined ? '' : value > mark ? 'red' : value >= mark * 0.9 ? 'amber' : 'green'
  return (
    <div className={small ? 'd-sl d-sl--s' : 'd-sl'}>
      <div className="d-sl__top"><b>{label}</b><span className={tone}>{text ?? `${value}px`}</span></div>
      {mark !== undefined && <div className="d-sl__bar"><i className={tone} style={{ width: pct(value) + '%' }} /><u style={{ left: pct(mark) + '%' }} /></div>}
      <input type="range" min={min} max={max} value={value} aria-label={label} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  )
}

function ColorField({ label, value, onChange, allowTransparent }: { label: string; value: string; onChange: (v: string) => void; allowTransparent?: boolean }) {
  const hex = /^#[0-9a-f]{6}$/i.test(value) ? value : '#ffffff'
  return (
    <label>{label}
      <span className="d-colour"><input type="color" value={hex} onChange={(e) => onChange(e.target.value)} aria-label={`${label} picker`} />
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={allowTransparent ? 'transparent or #ffffff' : '#e5e5e5'} /></span>
    </label>
  )
}

export default function AdEditor({ ad, error, pending, onClose, onSave }: {
  ad: AdRow; error: string; pending: boolean; onClose: () => void; onSave: (f: AdForm) => void
}) {
  const fresh = !isConfigured(ad)
  const [form, setForm] = useState<AdForm>(() => toForm(ad))
  const [tab, setTab] = useState<Tab>(fresh ? 'content' : 'sizing')
  const [etab, setEtab] = useState<'code' | 'media'>(ad.format === 'html' ? 'code' : 'media')
  const [dev, setDev] = useState<Device>('desktop')
  const [localErr, setLocalErr] = useState('')

  const rec = useMemo(() => recommendedSizes(ad.name), [ad.name])
  // the position's recommended size (or the size it had when this window opened) decides the "container" the ad is measured against
  const base = (d: Device): [number, number] => rec[d] ?? parseSize(ad.sizes[d]) ?? parseSize(ad.sizes.desktop) ?? rec.desktop ?? [300, 250]
  const sizeOf = (d: Device) => effectiveSize(form.sizes, rec, d) ?? base(d)
  const fits = (d: Device) => sizeOf(d)[0] <= DEVICES.find((x) => x.k === d)!.vw - 20

  const cur = DEVICES.find((x) => x.k === dev)!
  const [w, h] = sizeOf(dev)
  const [cw, ch] = [base(dev)[0] + 20, base(dev)[1] + 20]
  const within = w <= cw && h <= ch
  const info = positionInfo(base('desktop')[0], base('desktop')[1])
  const devInfo = positionInfo(base(dev)[0], base(dev)[1])
  const sp = form.layout[dev]
  const ap = form.appearance
  const recChips = Array.from(new Set((['desktop', 'tablet', 'mobile'] as Device[]).map((d) => rec[d]).filter(Boolean).map((r) => `${r![0]}x${r![1]}`)))

  const setSize = (d: Device, nw: number, nh: number) => setForm({ ...form, sizes: { ...form.sizes, [d]: `${Math.round(nw)}x${Math.round(nh)}` } })
  const setSp = (patch: Partial<typeof sp>) => setForm({ ...form, layout: { ...form.layout, [dev]: { ...sp, ...patch } } })
  const setAp = (patch: Partial<typeof ap>) => setForm({ ...form, appearance: { ...ap, ...patch } })
  const resetSizing = () => setForm({ ...form, sizes: { ...form.sizes, [dev]: ad.sizes[dev] || (rec[dev] ? `${rec[dev]![0]}x${rec[dev]![1]}` : '') }, layout: { ...form.layout, [dev]: { ...DEFAULT_SPACING } } })

  const srcDoc = useMemo(
    () => frame(creativeHtml({ name: ad.name, format: form.format, snippet: form.snippet, mediaUrl: form.mediaUrl, clickUrl: form.clickUrl, native: form.native })),
    [ad.name, form.format, form.snippet, form.mediaUrl, form.clickUrl, form.native],
  )
  // scale so the container AND the padded / margined ad both fit the stage
  const bw = ap.borderStyle !== 'none' ? ap.borderWidth : 0
  const totW = w + 2 * (sp.padX + sp.marginX + bw)
  const totH = h + 2 * (sp.padY + sp.marginY + bw)
  const scale = Math.min(1, 520 / Math.max(cw, totW))
  const compat = DEVICES.filter((d) => d.k !== 'desktop' && base('desktop')[0] <= d.vw - 20).map((d) => d.label)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isConfigured(form)) {
      setTab('content')
      return setLocalErr(form.format === 'native' ? 'Add a title for the native ad.' : form.format === 'html' ? 'Paste the ad code first.' : 'Add the image / video URL first.')
    }
    setLocalErr(''); onSave(form)
  }
  const shownErr = localErr || error

  return (
    <div className="d-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <form className="d-dialog d-dialog--editor d-ae" onSubmit={submit}>
        <div className="d-ae__head">
          <div>
            <h2><span className="d-ae__ico"><I n="resize" size={16} /></span> {fresh ? 'Add Ad' : 'Preview'} — {ad.name}</h2>
            <p className="d-muted">Position: {ad.slotId}{(['desktop', 'tablet', 'mobile'] as Device[]).some((d) => rec[d]) ? ' — ' + (['desktop', 'tablet', 'mobile'] as Device[]).filter((d) => rec[d]).map((d) => `${d[0].toUpperCase() + d.slice(1)} ${rec[d]![0]}×${rec[d]![1]}`).join(' / ') : ''}</p>
          </div>
          <button type="button" className="d-ae__x" aria-label="Close" onClick={onClose}><I n="x" size={18} /></button>
        </div>

        <div className="d-ae__body">
          <div className="d-ae__left">
            <div className="d-pv__tabs">
              {DEVICES.map((d) => <button type="button" key={d.k} className={dev === d.k ? 'on' : ''} onClick={() => setDev(d.k)}><I n={d.k} size={13} /> {d.label} <small>{d.vw}px</small></button>)}
            </div>
            <div className="d-ae__meta">
              <span className={within ? 'd-ae__chip d-ae__chip--ok' : 'd-ae__chip d-ae__chip--bad'}><I n="circle" size={12} /> {within ? 'Within Bounds' : 'Out of Bounds'}</span>
              <span className="d-ae__chip">{devInfo.name} ({devInfo.w}×{devInfo.h})</span>
              <span className="d-muted d-ae__sz">Creative: {w}×{h} · Container: {cw}×{ch}</span>
            </div>
            <div className="d-ae__browser">
              <div className="d-ae__chrome"><i /><i /><i /><span>{dev} preview — {cur.vw}px viewport</span></div>
              <div className="d-ae__stage" style={{ minHeight: Math.max(ch, totH) * scale + 56 }}>
                <div className="d-ae__container" style={{ width: cw * scale, height: ch * scale }}>
                  <span className="d-ae__ctag">Container {cw}×{ch}</span>
                  <div className="d-ae__mwrap" style={{ padding: `${sp.marginY}px ${sp.marginX}px`, transform: `translate(-50%,-50%) scale(${scale})` }}>
                    <div className="d-ae__box" style={{ padding: `${sp.padY}px ${sp.padX}px`, ...appearanceCss(ap) }}>
                      <iframe title="Ad preview" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" srcDoc={srcDoc} style={{ width: w, height: h }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="d-pv__fit">
              {DEVICES.map((d) => <span key={d.k} className={fits(d.k) ? 'ok' : 'bad'}><em className="d-ae__fl"><I n={d.k} size={13} /> {d.label}</em><b>{fits(d.k) ? '✓ Fits' : '✗ Needs adjustment'}</b></span>)}
            </div>
          </div>

          <div className="d-ae__right">
            <div className="d-etabs d-etabs--3">
              <button type="button" className={tab === 'sizing' ? 'on' : ''} onClick={() => setTab('sizing')}><I n="resize" size={14} /> Sizing</button>
              <button type="button" className={tab === 'appearance' ? 'on' : ''} onClick={() => setTab('appearance')}><I n="palette" size={14} /> Appearance</button>
              <button type="button" className={tab === 'content' ? 'on' : ''} onClick={() => setTab('content')}><I n="code" size={14} /> Content</button>
            </div>

            {tab === 'sizing' && (
              <div className="d-ae__pane">
                <div className="d-ae__ph"><h3>Sizing — <em>{cur.label}</em></h3><button type="button" className="d-ae__reset" onClick={resetSizing}><I n="reset" size={13} /> Reset</button></div>
                <p className="d-muted">These controls only affect the <b>{dev}</b> viewport. Switch tabs above to adjust other screen sizes independently.</p>
                <label>Size Preset
                  <select value="" onChange={(e) => { const p = AD_SIZES[Number(e.target.value)]; if (p) setSize(dev, p.w, p.h) }}>
                    <option value="" disabled>Choose a preset size...</option>
                    {AD_SIZES.map((s, i) => <option key={s.name} value={i}>{s.w}×{s.h} — {s.name}</option>)}
                  </select>
                </label>
                {recChips.length > 0 && (
                  <div className="d-ae__rec"><span>RECOMMENDED FOR THIS POSITION</span>
                    <div>{recChips.map((c) => { const [a, b] = c.split('x').map(Number); return <button type="button" key={c} onClick={() => setSize(dev, a, b)}>{a}×{b}</button> })}</div></div>
                )}
                <Slider label="Width" value={w} min={20} max={Math.max(Math.round(cw * 1.3), w)} mark={cw} text={`${w}px / ${cw}px`} onChange={(n) => setSize(dev, n, h)} />
                <Slider label="Height" value={h} min={20} max={Math.max(Math.round(ch * 1.3), h)} mark={ch} text={`${h}px / ${ch}px`} onChange={(n) => setSize(dev, w, n)} />
                <div className="d-ae__grp"><b>Padding</b>
                  <div className="d-two"><Slider small label="Horizontal" max={80} value={sp.padX} onChange={(n) => setSp({ padX: n })} /><Slider small label="Vertical" max={80} value={sp.padY} onChange={(n) => setSp({ padY: n })} /></div></div>
                <div className="d-ae__grp"><b>Margin</b>
                  <div className="d-two"><Slider small label="Horizontal" max={80} value={sp.marginX} onChange={(n) => setSp({ marginX: n })} /><Slider small label="Vertical" max={80} value={sp.marginY} onChange={(n) => setSp({ marginY: n })} /></div></div>
                <div className="d-ae__info d-ae__info--plain">
                  <b><I n="info" size={13} /> {info.name}</b><p>{info.note}</p>
                  <span className="d-ae__chip">{compat.length ? compat.map((c) => c + ' OK').join(' · ') : 'Desktop only'}</span>
                </div>
              </div>
            )}

            {tab === 'appearance' && (
              <div className="d-ae__pane">
                <div className="d-ae__ph"><h3>Appearance Settings</h3><button type="button" className="d-ae__reset" onClick={() => setAp({ ...DEFAULT_APPEARANCE })}><I n="reset" size={13} /> Reset</button></div>
                <p className="d-muted">Customize the visual appearance of the ad container, including borders, background, and shadow.</p>
                <div className="d-ae__grp"><b>Border</b>
                  <div className="d-two">
                    <label>Style<select value={ap.borderStyle} onChange={(e) => setAp({ borderStyle: e.target.value as typeof ap.borderStyle })}><option value="none">None</option><option value="solid">Solid</option><option value="dashed">Dashed</option><option value="dotted">Dotted</option></select></label>
                    <Slider small label="Width (px)" max={12} value={ap.borderWidth} text={`${ap.borderWidth}`} onChange={(n) => setAp({ borderWidth: n })} />
                  </div>
                  <div className="d-two">
                    <ColorField label="Color" value={ap.borderColor} onChange={(v) => setAp({ borderColor: v })} />
                    <Slider small label="Radius (px)" max={40} value={ap.borderRadius} text={`${ap.borderRadius}`} onChange={(n) => setAp({ borderRadius: n })} />
                  </div>
                </div>
                <div className="d-ae__grp"><b>Background &amp; Shadow</b>
                  <ColorField label="Background Color" value={ap.background} allowTransparent onChange={(v) => setAp({ background: v })} />
                  <label>Box Shadow<select value={ap.shadow} onChange={(e) => setAp({ shadow: e.target.value as typeof ap.shadow })}>{(Object.keys(SHADOWS) as (keyof typeof SHADOWS)[]).map((k) => <option key={k} value={k}>{k === 'none' ? 'None' : k === 'sm' ? 'Small' : k === 'md' ? 'Medium' : 'Large'}</option>)}</select></label>
                </div>
                <div className="d-ae__info">
                  <b><I n="info" size={13} /> Label &amp; close button</b>
                  <p>The “Advertisement” label and the visitor close button are set per ad in the <button type="button" className="d-ae__link" onClick={() => setTab('content')}>Content</button> tab. Everything here applies as soon as you save.</p>
                </div>
              </div>
            )}

            {tab === 'content' && (
              <div className="d-ae__pane">
                <div className="d-etabs">
                  <button type="button" className={etab === 'code' ? 'on' : ''} onClick={() => { setEtab('code'); setForm({ ...form, format: 'html' }) }}>&lt;&gt; Custom Code &amp; Templates</button>
                  <button type="button" className={etab === 'media' ? 'on' : ''} onClick={() => { setEtab('media'); setForm({ ...form, format: form.format === 'html' ? 'banner' : form.format }) }}>↑ Media Content</button>
                </div>
                {etab === 'media' && <label>Ad type<select value={form.format} onChange={(e) => setForm({ ...form, format: e.target.value })}>{FORMATS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>}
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
              </div>
            )}

            {shownErr && <p className="d-err">{shownErr}</p>}
            <button className="d-btn d-btn--green d-ae__save" disabled={pending}>{pending ? 'Saving…' : 'Save Ad Configuration'}</button>
          </div>
        </div>
      </form>
    </div>
  )
}
