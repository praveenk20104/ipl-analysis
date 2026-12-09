// Scans public/players for player photos and writes public/players/manifest.json
// Name each photo after the player's slug from players.csv, e.g. v-kohli.webp, rg-sharma.webp
import { readdirSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
const dir = 'public/players'
if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
const manifest = {}
for (const f of readdirSync(dir)) {
  const m = f.match(/^([a-z0-9-]+)\.(webp|png|jpe?g|avif)$/i)
  if (m) manifest[m[1].toLowerCase()] = f
}
writeFileSync(`${dir}/manifest.json`, JSON.stringify(manifest))
console.log(`player images found: ${Object.keys(manifest).length}`)
