'use client'
import { useState } from 'react'
import { DEVICES, appearanceCss, creativeHtml, effectiveSize, recommendedSizes, type Device } from '@/lib/ads'
import type { AdRow } from './AdsManager'

// "Preview Ad" like the Montelo Ads Manager: Desktop / Tablet / Mobile tabs, the ad on a checkered stage,
// the position's recommended sizes and whether the configured size fits each device.
type Dev = Device

const frame = (code: string) => `<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>html,body{margin:0;background:transparent;overflow:hidden}img,video{display:block;max-width:100%}</style></head><body>${code}</body></html>`


export default function AdPreview({ ad, onClose }: { ad: AdRow; onClose: () => void }) {
  const [dev, setDev] = useState<Dev>('desktop')
  const rec = recommendedSizes(ad.name)
  const size = (d: Dev) => effectiveSize(ad.sizes, rec, d)
  const fits = (d: Dev) => { const s = size(d); return !!s && s[0] <= DEVICES.find((x) => x.k === d)!.vw - 20 }
  const cur = DEVICES.find((x) => x.k === dev)!
  const s = size(dev)
  const stageW = 560
  const L = ad.layout[dev]
  const bw = ad.appearance.borderStyle !== 'none' ? ad.appearance.borderWidth : 0
  const totW = (s?.[0] ?? 0) + 2 * (L.padX + L.marginX + bw)
  const totH = (s?.[1] ?? 0) + 2 * (L.padY + L.marginY + bw)
  const scale = s ? Math.min(1, stageW / totW) : 1
  const recText = (['desktop', 'tablet', 'mobile'] as Dev[]).map((d) => rec[d]).filter(Boolean).map((r) => `${r![0]}×${r![1]}`)
  return (
    <div className="d-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="d-dialog d-dialog--wide d-pv">
        <h2>Preview — {ad.name}</h2>
        <p className="d-muted">Position: {ad.slotId}</p>
        <div className="d-pv__tabs">
          {DEVICES.map((d) => <button key={d.k} className={dev === d.k ? 'on' : ''} onClick={() => setDev(d.k)}>{d.label} <small>{d.vw}px</small></button>)}
          <span className={fits(dev) ? 'd-pv__ok' : 'd-pv__bad'}>{fits(dev) ? 'Within Bounds' : 'Needs adjustment'}</span>
        </div>
        <div className="d-pv__stage" style={{ minHeight: s ? Math.max(120, totH * scale + 40) : 160 }}>
          {s ? (
            <div style={{ width: totW * scale, height: totH * scale }}>
              <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: totW, height: totH, boxSizing: 'border-box', padding: `${L.marginY}px ${L.marginX}px` }}>
                <div style={{ boxSizing: 'border-box', width: '100%', height: '100%', padding: `${L.padY}px ${L.padX}px`, ...appearanceCss(ad.appearance) }}>
                  <iframe title="Ad preview" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" srcDoc={frame(creativeHtml(ad))}
                    style={{ display: 'block', width: s[0], height: s[1], border: 0, background: 'transparent' }} />
                </div>
              </div>
            </div>
          ) : <span className="d-muted">No size set for this position.</span>}
        </div>
        <p className="d-muted">Creative: {s ? `${s[0]}×${s[1]}` : '—'} · Screen width: {cur.vw}px</p>
        <div className="d-pv__fit">
          {DEVICES.map((d) => <span key={d.k} className={fits(d.k) ? 'ok' : 'bad'}>{d.label}<b>{fits(d.k) ? '✓ Fits' : '✗ Needs adjustment'}</b></span>)}
        </div>
        {recText.length > 0 && <div className="d-pv__rec"><span>Recommended for this position</span>{recText.map((t, i) => <i key={i}>{t}</i>)}</div>}
        <div className="d-dialog__foot"><button className="d-btn" onClick={onClose}>Close</button></div>
      </div>
    </div>
  )
}
