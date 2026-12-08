// Shared ad helpers (plain functions, no server/client code) used by the website, the dashboard and the seed script.
export type AdFormat = 'html' | 'banner' | 'video' | 'native'
export type AdDoc = {
  slotId: string; name?: string; format?: string | null; snippet?: string | null; mediaUrl?: string | null; clickUrl?: string | null
  native?: { title?: string | null; excerpt?: string | null; image?: string | null; sponsorName?: string | null; sponsorLabel?: string | null } | null
  sizes?: { desktop?: string | null; tablet?: string | null; mobile?: string | null } | null
  showLabel?: boolean | null; labelText?: string | null; showClose?: boolean | null
}

/**
 * An ad saved with the default "html" format but with no code and a picture URL is really an image banner
 * (older databases were seeded that way). Treat it as a banner everywhere so it shows Preview / Edit / Remove.
 */
export function normalizeAd<T extends Partial<AdDoc>>(a: T): T {
  const html = !a.format || a.format === 'html'
  if (html && !a.snippet?.trim() && a.mediaUrl?.trim()) return { ...a, format: 'banner' }
  return a
}

/** An ad position counts as "configured" once its creative is filled in, whatever the format. */
export function isConfigured(input: Partial<AdDoc>): boolean {
  const a = normalizeAd(input)
  switch (a.format) {
    case 'banner': case 'video': return !!a.mediaUrl?.trim()
    case 'native': return !!a.native?.title?.trim()
    default: return !!a.snippet?.trim()
  }
}

/** "728x90" or "728×90" -> [728, 90] */
export function parseSize(s?: string | null): [number, number] | null {
  const m = String(s || '').match(/(\d{2,4})\s*[x×*]\s*(\d{2,4})/i)
  return m ? [Number(m[1]), Number(m[2])] : null
}

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
const safeUrl = (u?: string | null) => (/^(https?:\/\/|\/)/i.test(String(u || '').trim()) ? esc(String(u).trim()) : '')

/** The creative as one HTML string: used for the dashboard preview and for code (html) ads in a sandboxed frame. */
export function creativeHtml(a: Partial<AdDoc>): string {
  const link = safeUrl(a.clickUrl)
  const wrap = (inner: string) => (link ? `<a href="${link}" target="_blank" rel="noopener noreferrer sponsored" style="display:block;color:inherit;text-decoration:none">${inner}</a>` : inner)
  if (a.format === 'banner') return wrap(`<img src="${safeUrl(a.mediaUrl)}" alt="${esc(a.name || 'Advertisement')}" style="display:block;width:100%;height:auto">`)
  if (a.format === 'video') return wrap(`<video src="${safeUrl(a.mediaUrl)}" autoplay muted loop playsinline style="display:block;width:100%;height:auto"></video>`)
  if (a.format === 'native') {
    const n = a.native || {}
    return wrap(`<div style="font:14px/1.45 Arial,sans-serif;border:1px solid #e3e8ec;border-radius:8px;overflow:hidden;background:#fff;color:#1b232b">${n.image ? `<img src="${safeUrl(n.image)}" alt="" style="display:block;width:100%;height:auto">` : ''}<div style="padding:12px 14px"><small style="color:#7b8794;text-transform:uppercase;letter-spacing:.06em">${esc(n.sponsorLabel || 'Sponsored')}${n.sponsorName ? ' · ' + esc(n.sponsorName) : ''}</small><h4 style="margin:6px 0">${esc(n.title)}</h4><p style="margin:0;color:#5b6773">${esc(n.excerpt)}</p></div></div>`)
  }
  return String(a.snippet || '')
}
