'use server'
import crypto from 'crypto'
import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/dash'

type R = { ok: boolean; error?: string; token?: string }
const run = async (fn: () => Promise<any>, path: string): Promise<R> => {
  try { const out = await fn(); revalidatePath(path); revalidatePath('/'); return { ok: true, ...(out || {}) } }
  catch (e: any) { return { ok: false, error: e?.message || 'Something went wrong' } }
}

export async function deleteDoc(collection: 'posts' | 'ads' | 'media' | 'users', ids: string[]): Promise<R> {
  const { payload, user } = await requireUser()
  return run(async () => { for (const id of ids) await payload.delete({ collection, id, user, overrideAccess: false }) }, '/dashboard')
}

export async function setAdEnabled(id: string, enabled: boolean): Promise<R> {
  const { payload, user } = await requireUser()
  return run(() => payload.update({ collection: 'ads', id, data: { enabled }, user, overrideAccess: false }), '/dashboard/ads')
}

export async function saveSettings(data: Record<string, any>): Promise<R> {
  const { payload, user } = await requireUser()
  return run(() => payload.updateGlobal({ slug: 'site-settings', data, user, overrideAccess: false }), '/dashboard/settings')
}

// Payload keeps one API key per user: generating a token turns the key on for the signed-in user and shows it once.
export async function generateToken(): Promise<R> {
  const { payload, user } = await requireUser()
  const token = crypto.randomBytes(24).toString('hex')
  return run(async () => {
    await payload.update({ collection: 'users', id: user.id, data: { enableAPIKey: true, apiKey: token }, user, overrideAccess: false })
    return { token }
  }, '/dashboard/tokens')
}
export async function revokeToken(id: string): Promise<R> {
  const { payload, user } = await requireUser('admin')
  return run(() => payload.update({ collection: 'users', id, data: { enableAPIKey: false }, user, overrideAccess: false }), '/dashboard/tokens')
}
