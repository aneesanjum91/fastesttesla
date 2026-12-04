'use client'
import { useState, useTransition } from 'react'
import { I } from './ui'
import { Toast } from './DataTable'

export type TokenRow = { id: string; name: string; prefix: string; created: string; used: string }
export default function Tokens({ rows, generate, revoke, isAdmin }: {
  rows: TokenRow[]; generate: () => Promise<{ ok: boolean; token?: string; error?: string }>; revoke: (id: string) => Promise<{ ok: boolean; error?: string }>; isAdmin: boolean
}) {
  const [token, setToken] = useState('')
  const [msg, setMsg] = useState('')
  const [pending, start] = useTransition()
  return (
    <>
      {msg && <Toast key={msg} text={msg} />}
      <div className="d-head d-head--c"><div><h1>API Tokens</h1><p>Manage your secret authentication keys. Use these tokens in the 'Authorization: users API-Key &lt;token&gt;' header for Postman or automated integrations.</p></div>
        <button className="d-btn d-btn--green" disabled={pending} onClick={() => start(async () => { const r = await generate(); if (r.ok) { setToken(r.token || ''); setTimeout(() => location.reload(), 15000) } else setMsg(r.error || 'Failed') })}><I n="plus" /> Generate New Token</button></div>
      {token && <div className="d-card d-token"><b>Copy your new token now. For security it is only shown once.</b><code>{token}</code>
        <button className="d-btn" onClick={() => { navigator.clipboard.writeText(token); setMsg('Copied to clipboard') }}>Copy</button></div>}
      <div className="d-card d-card--table">
        <table className="d-tbl d-tbl--plain d-tbl--caps"><thead><tr><th>Token name</th><th>Prefix</th><th>Created at</th><th>Last used</th><th className="num">Actions</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={5} className="d-empty big"><I n="key" size={30} /><br />No API tokens found. Generate one to get started.</td></tr>}
            {rows.map((r) => (<tr key={r.id}><td>{r.name}</td><td><code>{r.prefix}…</code></td><td>{r.created}</td><td>{r.used}</td>
              <td className="num">{isAdmin && <button className="d-btn d-btn--ghost red" onClick={() => confirm('Revoke this token?') && start(async () => { const x = await revoke(r.id); x.ok ? location.reload() : setMsg(x.error || 'Failed') })}>Revoke</button>}</td></tr>))}
          </tbody></table>
      </div>
      <p className="d-muted">Payload allows one API key per user. Generating a new token replaces your previous one.</p>
    </>
  )
}
