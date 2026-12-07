'use client'
import { useState } from 'react'
import { creativeHtml, parseSize } from '@/lib/ads'
import type { AdRow } from './AdsManager'

// "Preview Ad" like the Montelo Ads Manager: Desktop / Tablet / Mobile tabs, the ad on a checkered stage,
// the position's recommended sizes and whether the configured size fits each device.
const DEVICES = [
  { k: 'desktop', label: 'Desktop', vw: 1024 },
  { k: 'tablet', label: 'Tablet', vw: 768 },
  { k: 'mobile', label: 'Mobile', vw: 375 },
] as const
type Dev = (typeof DEVICES)[number]['k']

const frame = (code: string) => `<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>html,body{margin:0;background:transparent;overflow:hidden}img,video{display:block;max-width:100%}</style></head><body>${code}</body></html>`

// recommended sizes are written in the position name: "(Desktop 728×90 / Tablet 468×60 / Mobile 320×50)"
function recommended(name: string): Record<Dev, [number, number] | null> {
  const get = (w: string) => { const m = name.match(new RegExp(`${w}\\s*([0-9]{2,4})\\s*[x×]\\s*([0-9]{2,4})`, 'i')); return m ? ([Number(m[1]), Number(m[2])] as [number, number]) : null }
  return { desktop: get('Desktop'), tablet: get('Tablet'), mobile: get('Mobile') }
}

export default function AdPreview({ ad, onClose }: { ad: AdRow; onClose: () => void }) {
  const [dev, setDev] = useState<Dev>('desktop')
  const rec = recommended(ad.name)
  const size = (d: Dev) => parseSize(ad.sizes[d]) ?? parseSize(ad.sizes.desktop) ?? rec[d] ?? rec.desktop
  const fits = (d: Dev) => { const s = size(d); return !!s && s[0] <= DEVICES.find((x) => x.k === d)!.vw - 20 }
  const cur = DEVICES.find((x) => x.k === dev)!
  const s = size(dev)
  const stageW = 560
  const scale = s ? Math.min(1, stageW / s[0]) : 1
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
        <div className="d-pv__stage" style={{ minHeight: s ? Math.max(120, s[1] * scale + 40) : 160 }}>
          {s ? (
            <div style={{ width: s[0] * scale, height: s[1] * scale }}>
              <iframe title="Ad preview" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" srcDoc={frame(creativeHtml(ad))}
                style={{ width: s[0], height: s[1], border: 0, transform: `scale(${scale})`, transformOrigin: 'top left', background: 'transparent' }} />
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
