'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

// Homepage / Article / Category / Static tabs above the Ad positions list (same idea as the Ads Manager page).
const TABS = [
  ['', 'All'],
  ['homepage', 'Homepage'],
  ['article', 'Article Page'],
  ['category', 'Category Page'],
  ['static', 'Static/Legal Pages'],
] as const

export default function AdsTabs() {
  const sp = useSearchParams()
  const cur = sp.get('where[page][equals]') || ''
  const base = '/admin/collections/ads'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', margin: '0 0 20px' }}>
      <div style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 10, border: '1px solid var(--theme-elevation-150)', background: 'var(--theme-elevation-50)', flexWrap: 'wrap' }}>
        {TABS.map(([v, l]) => {
          const on = cur === v
          return (
            <Link
              key={v || 'all'}
              href={v ? `${base}?where[page][equals]=${v}` : base}
              style={{
                padding: '8px 18px', borderRadius: 8, fontSize: 14, fontWeight: 500, textDecoration: 'none',
                background: on ? '#5463f2' : 'transparent', color: on ? '#fff' : 'var(--theme-text)',
              }}
            >
              {l}
            </Link>
          )
        })}
      </div>
      <Link href="/dashboard/ads" style={{ marginLeft: 'auto', fontSize: 14, color: '#5463f2', textDecoration: 'none' }}>Open Ads Manager →</Link>
    </div>
  )
}
