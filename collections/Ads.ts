import type { CollectionConfig } from 'payload'
import { isEditor } from '../lib/access'

// One document per ad position on the website. `slotId` matches the id used by <AdSlot id="..."/> in the frontend.
export const Ads: CollectionConfig = {
  slug: 'ads',
  labels: { singular: 'Ad position', plural: 'Ad positions' },
  admin: { group: 'Menu', useAsTitle: 'name', defaultColumns: ['name', 'page', 'enabled'] },
  access: { read: () => true, create: isEditor, update: isEditor, delete: isEditor },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slotId', type: 'text', required: true, unique: true, admin: { description: 'Must match an <AdSlot id="…"> on the site, e.g. sidebar-box.' } },
    {
      name: 'page',
      type: 'select',
      required: true,
      defaultValue: 'homepage',
      options: [
        { label: 'Homepage', value: 'homepage' },
        { label: 'Article Page', value: 'article' },
        { label: 'Category Page', value: 'category' },
        { label: 'Static/Legal Pages', value: 'static' },
      ],
    },
    { name: 'description', type: 'text' },
    { name: 'format', type: 'select', defaultValue: 'html', options: [{ label: 'html format', value: 'html' }, { label: 'Native Feed Ad', value: 'native' }] },
    { name: 'enabled', type: 'checkbox', defaultValue: true, label: 'Visible on website' },
  ],
}
