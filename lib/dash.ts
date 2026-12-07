import 'server-only'
import { getPayload } from 'payload'
import config from '@payload-config'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { hasRole, type Role } from './access'

// Loose typing on purpose: the Ads collection and Site Settings global are not in payload-types.ts until you run `npm run generate:types`.
export const getP = async () => (await getPayload({ config })) as any

export async function requireUser(...roles: Role[]) {
  const payload = await getP()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect('/admin/login?redirect=/dashboard')
  if (roles.length && !hasRole(user, ...roles)) redirect('/dashboard')
  return { payload, user: user as any }
}

export const fmt = (n: number) => n.toLocaleString('en-US')
export const fmtDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '-'
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

// every post (drafts included), light fields only
export async function allPosts(payload: any) {
  const r = await payload.find({
    collection: 'posts', draft: true, limit: 1000, pagination: false, depth: 0, sort: '-publishedAt',
    select: { adOverrides: true, title: true, slug: true, _status: true, views: true, author: true, category: true, publishedAt: true, createdAt: true },
  })
  return r.docs as any[]
}
