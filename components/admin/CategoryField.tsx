'use client'
import { useEffect, useState } from 'react'
import { useField } from '@payloadcms/ui'

type Cat = { id: string; name: string; order?: number; parent?: string | { id: string } | null }

// The "Category" dropdown of the post form. It lists the categories saved in the database
// (Dashboard -> Categories), main categories with their children underneath.
export default function CategoryField({ path, field, readOnly }: { path: string; field?: { label?: unknown; required?: boolean }; readOnly?: boolean }) {
  const { value, setValue } = useField<string>({ path })
  const [cats, setCats] = useState<Cat[] | null>(null)

  useEffect(() => {
    fetch('/api/categories?limit=500&depth=0&sort=order', { credentials: 'include' })
      .then((r) => r.json())
      .then((j) => setCats(j.docs ?? []))
      .catch(() => setCats([]))
  }, [])

  const pid = (c: Cat) => (c.parent && typeof c.parent === 'object' ? c.parent.id : c.parent) || null
  const parents = (cats ?? []).filter((c) => !pid(c))
  const names = new Set((cats ?? []).map((c) => c.name))
  const label = typeof field?.label === 'string' ? field.label : 'Category'

  return (
    <div className="field-type select" style={{ marginBottom: 'var(--base)' }}>
      <label className="field-label" htmlFor={`field-${path}`}>
        {label}
        {field?.required && <span className="required">*</span>}
      </label>
      <select
        id={`field-${path}`}
        value={value ?? ''}
        disabled={readOnly || cats === null}
        onChange={(e) => setValue(e.target.value)}
        style={{
          width: '100%', height: 40, padding: '0 12px', font: 'inherit',
          background: 'var(--theme-input-bg)', color: 'var(--theme-text)',
          border: '1px solid var(--theme-elevation-150)', borderRadius: 'var(--style-radius-s)',
        }}
      >
        {value && cats && !names.has(value) && <option value={value}>{value} (not in the list)</option>}
        {parents.map((p) => (
          <optgroup key={p.id} label={p.name}>
            <option value={p.name}>{p.name} (main)</option>
            {(cats ?? []).filter((c) => pid(c) === p.id).map((c) => (
              <option key={c.id} value={c.name}>{p.name} › {c.name}</option>
            ))}
          </optgroup>
        ))}
      </select>
      <div className="field-description" style={{ marginTop: 6, fontSize: 13, opacity: 0.7 }}>
        Pick a child category, or a main category. Add or edit categories in Dashboard → Categories.
      </div>
    </div>
  )
}
