'use client'
import { useEffect, useRef, useState } from 'react'

// Wraps one ad: adds the "Advertisement" label and an optional close button, and reports
// impressions (50% visible), clicks and closes to /api/ads/track.
export default function AdFrame({ slotId, label, closable, track, className, style, innerStyle, children }: {
  slotId: string; label?: string; closable?: boolean; track: boolean; className: string; style?: React.CSSProperties; innerStyle?: React.CSSProperties; children: React.ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [gone, setGone] = useState(false)
  const send = (event: string) => {
    if (!track) return
    const body = JSON.stringify({ slotId, event })
    try { navigator.sendBeacon ? navigator.sendBeacon('/api/ads/track', new Blob([body], { type: 'application/json' })) : fetch('/api/ads/track', { method: 'POST', body, keepalive: true }) } catch {}
  }
  useEffect(() => {
    if (!track || !ref.current) return
    const el = ref.current
    const io = new IntersectionObserver((e) => { if (e[0]?.isIntersecting) { send('impression'); io.disconnect() } }, { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotId, track])
  if (gone) return null
  return (
    <div ref={ref} className={className} style={style} data-ad-slot={slotId} onClick={(e) => { if ((e.target as HTMLElement).closest('a')) send('click') }}>
      <div className="ad-in" style={innerStyle}>
        {label && <span className="ad-label">{label}</span>}
        {closable && <button type="button" className="ad-close" aria-label="Close ad" onClick={() => { send('close'); setGone(true) }}>×</button>}
        {children}
      </div>
    </div>
  )
}
