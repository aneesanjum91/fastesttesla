'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState, useTransition } from 'react'
import { I } from './ui'

export type Col = { key: string; label: string; type?: 'title' | 'pill' | 'color' | 'roles' | 'num' | 'text' | 'person'; sort?: boolean }
export type Row = Record<string, any> & { id: string }

export function Toast({ text }: { text: string }) {
  const [on, setOn] = useState(true)
  useEffect(() => { const t = setTimeout(() => setOn(false), 3200); return () => clearTimeout(t) }, [])
  return on ? <div className="d-toast"><I n="check" /> {text}</div> : null
}

export default function DataTable({
  cols, rows, placeholder, initialQuery = '', toast, editBase, deleteAction, noun = 'rows', canDelete = true,
}: {
  cols: Col[]; rows: Row[]; placeholder: string; initialQuery?: string; toast?: string
  editBase?: string; deleteAction?: (ids: string[]) => Promise<{ ok: boolean; error?: string }>; noun?: string; canDelete?: boolean
}) {
  const [q, setQ] = useState(initialQuery)
  const [sort, setSort] = useState<{ k: string; dir: 1 | -1 } | null>(null)
  const [hidden, setHidden] = useState<string[]>([])
  const [colMenu, setColMenu] = useState(false)
  const [per, setPer] = useState(10)
  const [page, setPage] = useState(0)
  const [sel, setSel] = useState<string[]>([])
  const [menu, setMenu] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const [pending, start] = useTransition()

  const shown = cols.filter((c) => !hidden.includes(c.key))
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    let r = s ? rows.filter((x) => [x.title, x.sub, x.author, x.name, x.email, x.slug].some((v) => String(v ?? '').toLowerCase().includes(s))) : rows
    if (sort) r = [...r].sort((a, b) => (a[sort.k] > b[sort.k] ? 1 : a[sort.k] < b[sort.k] ? -1 : 0) * sort.dir)
    return r
  }, [rows, q, sort])
  const pages = Math.max(1, Math.ceil(list.length / per))
  const cur = Math.min(page, pages - 1)
  const slice = list.slice(cur * per, cur * per + per)
  const allOn = slice.length > 0 && slice.every((r) => sel.includes(r.id))

  const del = (ids: string[]) => {
    if (!deleteAction || !confirm(`Delete ${ids.length} ${ids.length === 1 ? 'item' : 'items'}? This cannot be undone.`)) return
    start(async () => { const r = await deleteAction(ids); setMsg(r.ok ? 'Deleted' : r.error || 'Failed'); if (r.ok) { setSel([]); location.reload() } })
  }
  const cell = (c: Col, r: Row) => {
    const v = r[c.key]
    if (c.type === 'title') return (
      <td key={c.key}><Link className="d-t" href={r.edit || '#'}>{v}</Link>
        <small>{r.sub}{r.view && <> • <a href={r.view} target="_blank" rel="noopener noreferrer"><I n="eye" size={11} /> View</a></>}</small></td>)
    if (c.type === 'pill') return <td key={c.key}><span className={`d-pill ${String(v).toLowerCase() === 'published' || v === 'ACTIVE' ? 'd-pill--ok' : ''}`}>{v}</span></td>
    if (c.type === 'person') return <td key={c.key}>{v}{r.you && <span className="d-you">You</span>}</td>
    if (c.type === 'color') return <td key={c.key}><span className="d-swatch"><i style={{ background: v }} />{v}</span></td>
    if (c.type === 'roles') return <td key={c.key}>{(v as string[]).map((x) => <span key={x} className={`d-role d-role--${x}`}>{x}</span>)}</td>
    return <td key={c.key} className={c.type === 'num' ? 'num' : ''}>{v ?? '—'}</td>
  }

  return (
    <div>
      {toast && <Toast text={toast} />}{msg && <Toast key={msg} text={msg} />}
      <div className="d-bar">
        <div className="d-field"><I n="search" /><input value={q} onChange={(e) => { setQ(e.target.value); setPage(0) }} placeholder={placeholder} /></div>
        {sel.length > 0 && canDelete && deleteAction && <button className="d-btn d-btn--danger" disabled={pending} onClick={() => del(sel)}><I n="trash" /> Delete {sel.length}</button>}
        <div className="d-rel">
          <button className="d-btn" onClick={() => setColMenu(!colMenu)}><I n="cols" /> Columns</button>
          {colMenu && (
            <div className="d-pop d-pop--l" onMouseLeave={() => setColMenu(false)}>
              {cols.map((c) => (
                <label key={c.key}><input type="checkbox" checked={!hidden.includes(c.key)} onChange={() => setHidden(hidden.includes(c.key) ? hidden.filter((h) => h !== c.key) : [...hidden, c.key])} /> {c.label}</label>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="d-tablewrap">
        <table className="d-tbl">
          <thead>
            <tr>
              <th className="chk"><input type="checkbox" checked={allOn} onChange={() => setSel(allOn ? sel.filter((s) => !slice.some((r) => r.id === s)) : [...new Set([...sel, ...slice.map((r) => r.id)])])} /></th>
              {shown.map((c) => (
                <th key={c.key} className={c.type === 'num' ? 'num' : ''}>
                  <button disabled={c.sort === false} onClick={() => setSort(sort?.k === c.key ? { k: c.key, dir: (sort.dir * -1) as 1 | -1 } : { k: c.key, dir: 1 })}>{c.label}{c.sort !== false && <I n="sort" size={12} />}</button>
                </th>
              ))}
              {editBase && <th className="act" />}
            </tr>
          </thead>
          <tbody>
            {slice.length === 0 && <tr><td colSpan={shown.length + 2} className="d-empty">No {noun} found.</td></tr>}
            {slice.map((r) => (
              <tr key={r.id}>
                <td className="chk"><input type="checkbox" checked={sel.includes(r.id)} onChange={() => setSel(sel.includes(r.id) ? sel.filter((s) => s !== r.id) : [...sel, r.id])} /></td>
                {shown.map((c) => cell(c, r))}
                {editBase && (
                  <td className="act d-rel">
                    <button className="d-iconbtn" aria-label="Row actions" onClick={() => setMenu(menu === r.id ? null : r.id)}><I n="dots" /></button>
                    {menu === r.id && (
                      <div className="d-pop d-pop--r" onMouseLeave={() => setMenu(null)}>
                        <Link href={r.edit}><I n="edit" /> Edit</Link>
                        {r.view && <a href={r.view} target="_blank" rel="noopener noreferrer"><I n="eye" /> View</a>}
                        {canDelete && deleteAction && <button className="red" onClick={() => del([r.id])}><I n="trash" /> Delete</button>}
                      </div>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="d-foot">
        <span>{list.length} total {noun}</span>
        <div className="d-pager">
          <span>Rows per page</span>
          <select value={per} onChange={(e) => { setPer(+e.target.value); setPage(0) }}>{[10, 20, 50].map((n) => <option key={n}>{n}</option>)}</select>
          <span>Page {cur + 1} of {pages}</span>
          <button disabled={cur === 0} onClick={() => setPage(0)}>«</button><button disabled={cur === 0} onClick={() => setPage(cur - 1)}>‹</button>
          <button disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>›</button><button disabled={cur >= pages - 1} onClick={() => setPage(pages - 1)}>»</button>
        </div>
      </div>
      <p className="d-showing">Showing {slice.length} of {list.length} {noun}</p>
    </div>
  )
}
