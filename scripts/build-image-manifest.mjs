// Builds public/players/manifest.json  →  { "<slug>": "<file or https url>" }
// Source 1: image files in public/players named <slug>.webp|.png|.jpg|.jpeg
// Source 2 (optional): public/players/photo-urls.csv with lines  slug,https://...   (your own licensed image URLs)
import { readdirSync, writeFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
const dir = 'public/players'
if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
const manifest = {}
const csv = `${dir}/photo-urls.csv`
if (existsSync(csv)) {
  for (const line of readFileSync(csv, 'utf8').split(/\r?\n/).slice(1)) {
    const [slug, url] = line.split(',').map((s) => (s || '').trim())
    if (slug && /^https?:\/\//.test(url)) manifest[slug.toLowerCase()] = url
  }
}
for (const f of readdirSync(dir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png|jpe?g)$/i)
  if (m) manifest[m[1].toLowerCase()] = f // local files win over URLs
}
writeFileSync(`${dir}/manifest.json`, JSON.stringify(manifest))
console.log(`player photos found: ${Object.keys(manifest).length}`)
