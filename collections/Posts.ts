import type { CollectionConfig, FieldHook } from 'payload'
import { isEditor, isStaff } from '../lib/access'

// Must match the category tabs used on the site (components/NewsBlock.tsx etc.)
export const CATEGORIES = ['Auto News', 'Car Deals', 'Classic Cars', 'Racing', 'Review', 'Showcase', 'Super Cars', 'Videos'] as const

const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

const makeSlug: FieldHook = ({ value, data }) => {
  const v = typeof value === 'string' && value.trim() ? value : data?.title
  return typeof v === 'string' ? slugify(v) : value
}

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Post', plural: 'Posts' },
  admin: {
    group: 'Menu',
    useAsTitle: 'title',
    description: 'Create, edit, schedule, and publish your content.',
    defaultColumns: ['title', '_status', 'author', 'views', 'publishedAt'],
    listSearchableFields: ['title', 'slug', 'author'],
  },
  // Draft / Publish buttons. Only published posts are shown on the website.
  versions: { drafts: true },
  access: {
    create: isStaff,
    update: isStaff,
    delete: isEditor,
    read: ({ req: { user } }) => (user ? true : { _status: { equals: 'published' } }),
  },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'URL: /post/<slug>. Leave empty to generate from the title.' },
      hooks: { beforeValidate: [makeSlug] },
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: 'Auto News',
      options: [...CATEGORIES],
      admin: { position: 'sidebar' },
    },
    { name: 'author', type: 'text', defaultValue: 'Staff Writer', admin: { position: 'sidebar' } },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Featured (show in Hero slider + Trending)',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Tick this to put the post in the big hero slider and the Trending list. Unticked posts still appear in Auto News and Recently News.',
      },
    },
    { name: 'views', type: 'number', defaultValue: 0, min: 0, admin: { position: 'sidebar', description: 'Shown in the dashboard totals.' } },
    {
      name: 'publishedAt',
      type: 'date',
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
      hooks: {
        beforeChange: [({ value, siblingData }) => (!value && siblingData?._status === 'published' ? new Date().toISOString() : value)],
      },
    },
    { name: 'excerpt', type: 'textarea', required: true, admin: { description: 'Short summary shown on cards and the hero slider.' } },
    { name: 'heroImage', type: 'upload', relationTo: 'media', admin: { description: 'Cover picture. If empty, a colour gradient is used.' } },
    { name: 'content', type: 'richText', required: true },
    {
      type: 'row',
      fields: [
        { name: 'isVideo', type: 'checkbox', label: 'Show video badge' },
        { name: 'score', type: 'number', min: 0, max: 10, admin: { description: 'Review score out of 10 (optional).', step: 0.1 } },
      ],
    },
    { name: 'tags', type: 'array', fields: [{ name: 'tag', type: 'text', required: true }] },
  ],
}
