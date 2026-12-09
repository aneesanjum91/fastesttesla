'use client'
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { I } from './ui'
import { Toast } from './DataTable'

// "Upload media" without leaving the dashboard: a dialog on top of the current page (like Montelo), instead of
// sending people to Payload's own /admin/collections/media/create screen with its different layout.
// Files go straight to Payload's REST API (/api/media) with the signed-in user's cookie, so the usual media rules apply.
const base = (n: string) => n.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'Uploaded file'
const size = (b: number) => (b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB')

export default function UploadMedia({ label = 'Upload media', primary = false }: { label?: string; primary?: boolean }) {
  const router = useRouter()
  const pick = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [alt, setAlt] = useState('')
  const [drag, setDrag] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  const show = () => { setFiles([]); setAlt(''); setErr(''); setMsg(''); setOpen(true) }
  const close = () => { if (!busy) setOpen(false) }
  const add = (list: FileList | File[]) => {
    const ok = Array.from(list).filter((f) => /^(image|video)\//.test(f.type))
    if (ok.length < Array.from(list).length) setErr('Only images and videos can be uploaded.'); else setErr('')
    setFiles((cur) => [...cur, ...ok])
    if (!alt && ok[0] && files.length === 0) setAlt(base(ok[0].name))
  }

  const upload = async () => {
    if (!files.length) return setErr('Choose a file first.')
    setBusy(true); setErr('')
    const failed: File[] = []; let firstErr = ''
    for (const f of files) {
      const body = new FormData()
      body.append('file', f)
      body.append('_payload', JSON.stringify({ alt: (files.length === 1 && alt.trim()) || base(f.name) }))
      try {
        const res = await fetch('/api/media', { method: 'POST', body, credentials: 'same-origin' })
        if (!res.ok) {
          const j = await res.json().catch(() => null)
          throw new Error(j?.errors?.[0]?.message || (res.status === 401 || res.status === 403 ? 'You are not allowed to upload media.' : `Upload failed (${res.status})`))
        }
      } catch (e: any) { failed.push(f); firstErr = firstErr || e?.message || 'Upload failed' }
    }
    setBusy(false)
    const done = files.length - failed.length
    if (done) { setMsg(`${done} file${done > 1 ? 's' : ''} uploaded`); router.refresh() }
    if (failed.length) { setFiles(failed); return setErr(`${failed.length} file${failed.length > 1 ? 's' : ''} failed: ${firstErr}`) }
    setOpen(false)
  }

  return (
    <>
      <button type="button" className={primary ? 'd-btn d-btn--primary' : 'd-btn'} onClick={show}>{label}</button>
      {msg && <Toast key={msg} text={msg} />}
      {open && (
        <div className="d-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) close() }}>
          <form className="d-dialog" onSubmit={(e) => { e.preventDefault(); upload() }}>
            <h2>Upload media</h2>
            <p className="d-muted">Add images or videos to your media library.</p>
            <div className={drag ? 'd-drop d-drop--on' : 'd-drop'} role="button" tabIndex={0}
              onClick={() => pick.current?.click()} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick.current?.click() } }}
              onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files) }}>
              <I n="up" size={22} /><b>Click to choose files</b><span>or drag and drop them here</span>
              <input ref={pick} type="file" multiple accept="image/*,video/*" hidden onChange={(e) => { if (e.target.files) add(e.target.files); e.target.value = '' }} />
            </div>
            {files.length > 0 && (
              <ul className="d-files">
                {files.map((f, i) => (
                  <li key={f.name + i}><span>{f.name}</span><small>{size(f.size)}</small>
                    <button type="button" aria-label={`Remove ${f.name}`} disabled={busy} onClick={() => setFiles(files.filter((_, j) => j !== i))}><I n="x" size={14} /></button></li>
                ))}
              </ul>
            )}
            {files.length === 1 && <label>Alt text<input value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Describe the image or video" /></label>}
            {files.length > 1 && <small>Each file gets its file name as alt text. You can change it later.</small>}
            {err && <p className="d-err">{err}</p>}
            <div className="d-dialog__foot">
              <button type="button" className="d-btn" onClick={close} disabled={busy}>Cancel</button>
              <button className="d-btn d-btn--primary" disabled={busy || !files.length}>{busy ? 'Uploading…' : files.length > 1 ? `Upload ${files.length} files` : 'Upload'}</button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
