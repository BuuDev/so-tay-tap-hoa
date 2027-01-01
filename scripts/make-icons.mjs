// Builds the home-screen icons from the shop illustration. Run: node scripts/make-icons.mjs
import sharp from 'sharp'

const source = new URL('../src/presentation/assets/convenience_store_3d.png', import.meta.url).pathname
const out = (name) => new URL(`../public/${name}`, import.meta.url).pathname

/** The picture centred on a plain square; `fill` is how much of the square it covers. */
async function icon(size, fill, name) {
  const inner = Math.round(size * fill)
  const picture = await sharp(source).resize(inner, inner, { kernel: 'lanczos3' }).toBuffer()
  await sharp({ create: { width: size, height: size, channels: 4, background: '#dff1e6' } })
    .composite([{ input: picture, gravity: 'centre' }])
    .png()
    .toFile(out(name))
}

await icon(180, 0.8, 'apple-touch-icon.png')
await icon(192, 0.8, 'icon-192.png')
await icon(512, 0.8, 'icon-512.png')
// Android crops a maskable icon to a circle, so the picture stays inside the middle 60%.
await icon(512, 0.6, 'icon-maskable-512.png')
await icon(64, 0.9, 'favicon.png')
