// Builds public/players/manifest.json → { "<slug>": "<file or url>" | { src, credit } }
// 1) image files in public/players named <slug>.webp|.png|.jpg|.jpeg
// 2) optional public/players/photo-urls.csv     → slug,url            (your own licensed image URLs)
// 3) optional public/players/photo-credits.csv  → slug,credit         (shown on the photo, e.g. "Photo: Jane Doe / CC BY-SA 4.0")
import { readdirSync, writeFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
const dir = 'public/players'
if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
const csv = (f) => (existsSync(f) ? readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(Boolean).map((l) => { const i = l.indexOf(','); return [l.slice(0, i).trim().toLowerCase(), l.slice(i + 1).trim().replace(/^"|"$/g, '')] }) : [])
const src = {}
for (const [slug, url] of csv(`${dir}/photo-urls.csv`)) if (slug && /^https?:\/\//.test(url.split(',')[0])) src[slug] = url.split(',')[0].trim()
for (const f of readdirSync(dir)) { const m = f.match(/^([a-z0-9-]+)\.(webp|png|jpe?g)$/i); if (m) src[m[1].toLowerCase()] = f }
const credits = Object.fromEntries(csv(`${dir}/photo-credits.csv`).filter(([, c]) => c))
const manifest = Object.fromEntries(Object.entries(src).map(([k, v]) => [k, credits[k] ? { src: v, credit: credits[k] } : v]))
writeFileSync(`${dir}/manifest.json`, JSON.stringify(manifest))
console.log(`player photos found: ${Object.keys(manifest).length} (${Object.keys(credits).length} with credits)`)
