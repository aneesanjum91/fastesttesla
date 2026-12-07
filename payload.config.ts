import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Posts } from './collections/Posts'
import { Ads } from './collections/Ads'
import { Categories } from './collections/Categories'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    avatar: 'default',
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' - Fastest Tesla CMS' },
    components: {
      graphics: { Logo: '/components/admin/Logo#default', Icon: '/components/admin/Icon#default' },
      views: { dashboard: { Component: '/components/admin/ListRedirect#AdminHome' } },
      beforeNavLinks: ['/components/admin/NavTop#default'],
      afterNavLinks: ['/components/admin/ViewSite#default'],
    },
  },
  collections: [Posts, Categories, Media, Users, Ads],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  // The database: MongoDB (e.g. MongoDB Atlas). Everything created in the CMS is saved here.
  // Set DATABASE_URI in .env, e.g. mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/fastest-tesla
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || '',
  }),
  sharp,
})
