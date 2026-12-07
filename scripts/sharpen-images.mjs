// node scripts/sharpen-images.mjs
// Small photos look blurry when the browser stretches them. This makes a clean, enlarged copy (min 1600px wide)
// of every picture in public/images and saves it in public/images/hd. Originals are not touched.
// Nothing can add detail that is not in the file: for a truly sharp site, replace the small photos with 1600px+ ones.
import fs from 'node:fs'
import path from 'node:path'
let sharp
try { sharp = (await import('sharp')).default } catch { console.error('Run: npm i sharp'); process.exit(1) }
const dir = path.join(process.cwd(), 'public', 'images')
const out = path.join(dir, 'hd')
fs.mkdirSync(out, { recursive: true })
const MIN = 1600
let n = 0
for (const f of fs.readdirSync(dir)) {
  if (!/\.(jpe?g|png|webp)$/i.test(f)) continue
  const src = path.join(dir, f)
  const { width } = await sharp(src).metadata()
  if (!width || width >= MIN) continue
  await sharp(src)
    .resize({ width: MIN, kernel: 'lanczos3' })
    .sharpen({ sigma: 0.8, m1: 0.8, m2: 1.5 })
    .toFormat(/\.png$/i.test(f) ? 'png' : /\.webp$/i.test(f) ? 'webp' : 'jpeg', { quality: 92 })
    .toFile(path.join(out, f))
  n++
}
console.log(`Made ${n} sharper copies in public/images/hd`)
