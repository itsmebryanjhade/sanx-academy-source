// Rasterize the SanX brand (2026-11 design system) and write it over LearnHouse's logo files.
// Usage (run from apps/web so sharp resolves): node rasterize.mjs <svgDir> <webPublicDir> <sourceDir>
//   sourceDir holds sanx.dev's own brand files: logo.png (512 tile), favicon.png, apple-touch-icon.png, learning.svg
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
const require = createRequire(path.join(process.cwd(), 'package.json'))
const sharp = require('sharp')

const [svgDir, pub, src] = process.argv.slice(2)
const b = (f) => path.join(svgDir, f)
const s = (f) => path.join(src, f)
const p = (f) => path.join(pub, f)

async function png(input, out, w, h, opts = {}) {
  await sharp(input, { density: 600 }).resize(w, h, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 }, ...opts }).png().toFile(out)
  console.log('png', path.basename(out), w + 'x' + h)
}
async function ico(input, out, sizes) {
  const imgs = await Promise.all(sizes.map((n) => sharp(input).resize(n, n).png().toBuffer()))
  const head = Buffer.alloc(6 + 16 * imgs.length)
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(imgs.length, 4)
  let off = head.length
  imgs.forEach((buf, i) => {
    const e = 6 + 16 * i, n = sizes[i]
    head.writeUInt8(n, e); head.writeUInt8(n, e + 1); head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6)
    head.writeUInt32LE(buf.length, e + 8); head.writeUInt32LE(off, e + 12); off += buf.length
  })
  fs.writeFileSync(out, Buffer.concat([head, ...imgs])); console.log('ico', path.basename(out))
}

fs.mkdirSync(p('brand'), { recursive: true })
for (const f of fs.readdirSync(p('brand'))) if (/^sanx-/.test(f) || f === 'apple-touch-icon.png') fs.unlinkSync(p('brand/' + f))
for (const f of fs.readdirSync(svgDir).filter((f) => f.endsWith('.svg') && f !== 'sanx-og-base.svg')) fs.copyFileSync(b(f), p('brand/' + f))

// App icon: sanx.dev's own 512 tile (ink tile, paper spine, clay wings) is the source of truth.
fs.copyFileSync(s('logo.png'), p('brand/sanx-icon-512.png'))
fs.copyFileSync(s('apple-touch-icon.png'), p('brand/apple-touch-icon.png'))
await png(s('logo.png'), p('brand/sanx-favicon-64.png'), 64, 64)
await png(b('sanx-mark.svg'), p('brand/sanx-mark-512.png'), 512, 256)
await png(b('sanx-wordmark.svg'), p('brand/sanx-wordmark.png'), 1200, 240)
await png(b('sanx-wordmark-white.svg'), p('brand/sanx-wordmark-white.png'), 1200, 240)

// Share card: paper base + the learning artwork on the right half
const art = await sharp(s('learning.svg'), { density: 150 }).resize(588, 588, { fit: 'cover' }).png().toBuffer()
await sharp(b('sanx-og-base.svg'), { density: 150 }).resize(1200, 630)
  .composite([{ input: art, left: 584, top: 21 }]).png().toFile(p('brand/sanx-og.png'))
console.log('png sanx-og.png 1200x630')

// LearnHouse logo files, overwritten in place (same names, so no component code changes)
fs.copyFileSync(b('sanx-mark.svg'), p('lrn.svg'))
fs.copyFileSync(b('sanx-mark-white.svg'), p('lrn-dash.svg'))
fs.copyFileSync(b('sanx-wordmark.svg'), p('lrn-text.svg'))
await ico(s('logo.png'), p('favicon.ico'), [16, 32, 48])
await png(s('logo.png'), p('learnhouse_icon.png'), 590, 590)
await png(s('logo.png'), p('learnhouse_bigicon.png'), 1180, 1180)
await png(s('logo.png'), p('learnhouse_bigicon_1.png'), 1180, 1180)
await png(s('logo.png'), p('dashLogo.png'), 96, 96)
await png(b('sanx-wordmark.svg'), p('learnhouse_logo.png'), 324, 84)
await png(b('sanx-wordmark-white.svg'), p('learnhouse_text_white.png'), 324, 84)
await png(b('sanx-wordmark.svg'), p('black_logo.png'), 1732, 320)
// Email marks (served from /emails, see apps/api email blocks.DEFAULT_ASSET_BASE)
await png(b('sanx-wordmark.svg'), p('emails/learnhouse-wordmark@2x.png'), 300, 44)
await png(b('sanx-wordmark-grey.svg'), p('emails/learnhouse-wordmark-grey@2x.png'), 218, 32)
