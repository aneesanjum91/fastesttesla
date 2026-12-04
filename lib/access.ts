import type { Access } from 'payload'

// Roles used by the dashboard "Permissions" page. A user with no roles saved (created before roles existed) counts as admin.
export type Role = 'admin' | 'editor' | 'author'
export const rolesOf = (user: any): Role[] => (Array.isArray(user?.roles) && user.roles.length ? user.roles : ['admin'])
export const hasRole = (user: any, ...allowed: Role[]) => !!user && rolesOf(user).some((r) => allowed.includes(r))

export const isAdmin: Access = ({ req: { user } }) => hasRole(user, 'admin')
export const isEditor: Access = ({ req: { user } }) => hasRole(user, 'admin', 'editor')
export const isStaff: Access = ({ req: { user } }) => hasRole(user, 'admin', 'editor', 'author')
