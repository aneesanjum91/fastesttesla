import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // Report-Only first: open the site, check the browser console for violations, then rename this key to 'Content-Security-Policy'.
          // frame-src allows https: because articles embed YouTube / Vimeo / Spotify / SoundCloud players.
          {
            key: 'Content-Security-Policy-Report-Only',
            value: "default-src 'self'; img-src 'self' data: https:; media-src 'self' https:; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; frame-src 'self' about: data: https:; frame-ancestors 'self'",
          },
        ],
      },
    ]
  },
}

export default withPayload(nextConfig)
