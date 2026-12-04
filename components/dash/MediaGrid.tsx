'use client'
import { useState } from 'react'
import { I } from './ui'

export type MediaRow = { id: string; name: string; url: string; kind: 'image' | 'video' | 'other'; size: number; alt: string }
const T: [string, string][] = [['all', 'All'], ['image', 'Images'], ['video', 'Videos']]
export default function MediaGrid({ items }: { items: MediaRow[] }) {
  const [tab, setTab] = useState('all')
  const [q, setQ] = useState('')
  const list = items.filter((m) => (tab === 'all' || m.kind === tab) && (m.name + m.alt).toLowerCase().includes(q.toLowerCase()))
  const bytes = items.reduce((n, m) => n + m.size, 0)
  const sz = bytes > 1e6 ? (bytes / 1e6).toFixed(1) + ' MB' : bytes > 1e3 ? Math.round(bytes / 1e3) + ' KB' : bytes + ' B'
  return (
    <div className="d-card d-media">
      <div className="d-bar"><div className="d-field d-field--wide"><I n="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search media files..." /></div>
        <span className="d-muted">Storage: {sz}</span></div>
      <div className="d-tabs d-tabs--line">{T.map(([k, l]) => <button key={k} className={tab === k ? 'd-tab d-tab--on' : 'd-tab'} onClick={() => setTab(k)}>{l}</button>)}<span className="d-muted r">{list.length} items</span></div>
      {list.length === 0 ? <p className="d-empty big">No media items found.</p> : (
        <div className="d-grid">{list.map((m) => (
          <a key={m.id} className="d-thumb" href={`/admin/collections/media/${m.id}`}>
            {m.kind === 'image' ? <img src={m.url} alt={m.alt} loading="lazy" /> : <div className="d-thumb__ph"><I n="file" size={28} /></div>}
            <span>{m.name}</span></a>))}
        </div>)}
    </div>
  )
}
