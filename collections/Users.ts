import type { CollectionConfig } from 'payload'
import { hasRole, isAdmin } from '../lib/access'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { group: 'Menu', useAsTitle: 'email', defaultColumns: ['email', 'name', 'roles'], components: { views: { list: { Component: '/components/admin/ListRedirect#UsersList' } } } },
  auth: { useAPIKey: true },
  access: {
    read: ({ req: { user } }) => !!user,
    create: isAdmin,
    delete: isAdmin,
    update: ({ req: { user }, id }) => hasRole(user, 'admin') || (!!user && String(user.id) === String(id)),
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      defaultValue: ['author'],
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Author', value: 'author' },
      ],
      access: { update: ({ req: { user } }) => hasRole(user, 'admin') },
      admin: { description: 'Admin: everything. Editor: manage content, ads and settings. Author: write posts and upload media.' },
    },
  ],
}
