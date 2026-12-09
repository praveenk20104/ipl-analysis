# IPL 360° · 3D Analytics Dashboard (2008–2022)

Premium, fully responsive 3D cricket analytics dashboard. Ye phone, tablet, laptop, desktop aur Smart TV, sab pe chalta hai.
**Stack:** React 19 + Vite + Tailwind CSS v4 + ECharts (+ echarts-gl 3D) + React Three Fiber + Motion. Hosting Vercel pe hoti hai.

**Data accuracy:** 74/74 automated checks pass hote hain, official IPL records ke against (`data-pipeline/output/verification_report.csv` dekhein).

---

## 1. Computer pe chalana (local)

1. **Node.js LTS** install karein: https://nodejs.org (version 20.19+ ya 22+)
2. Is folder mein terminal kholein aur ye chalayein:
   ```bash
   npm install
   npm run dev
   ```
3. Browser mein `http://localhost:5173` kholein.
4. Phone pe test karne ke liye (laptop aur phone same WiFi pe hon):
   ```bash
   npm run dev -- --host
   ```
   Terminal mein `Network: http://192.168.x.x:5173` wala link dikhega, use phone mein kholein.

## 2. Player photos add karna

1. `data-pipeline/output/players.csv` mein har player ka **slug** diya hai (jaise `v-kohli`, `rg-sharma`, `jj-bumrah`).
2. Photo ka naam slug pe rakhein: `v-kohli.webp`. Size square 400×400, WebP format, ~30 KB (https://squoosh.app free hai).
3. File `public/players/` folder mein daalein.
4. `npm run dev` ya `npm run build` chalate hi `public/players/manifest.json` apne aap ban jata hai. Photo har jagah dikhne lagegi: profile, leaderboard, search, caps.
5. Jis player ki photo nahi hai, uske liye team-colour monogram dikhta hai, isliye koi box khaali nahi dikhega.

> ⚠️ Sirf licensed ya free-licence photos use karein (jaise Wikimedia Commons, credit ke saath). IPL/BCCI/ESPNcricinfo ki photos copyrighted hain.

## 3. GitHub pe upload

```bash
git init
git add .
git commit -m "IPL 360 3D dashboard"
git branch -M main
git remote add origin https://github.com/<your-username>/ipl-3d-dashboard.git
git push -u origin main
```
(Pehle GitHub pe `ipl-3d-dashboard` naam ki **khaali** repo bana lein.)

## 4. Vercel pe deploy (free, 5 minute)

1. https://vercel.com pe jaayein → **Continue with GitHub** se login karein.
2. **Add New → Project** → `ipl-3d-dashboard` repo choose karein → **Import**.
3. Framework Preset **Vite** apne aap detect hoga. Build Command `npm run build`, Output `dist`. Kuch badalna nahi hai.
4. **Deploy** dabayein. Aapka link aa jayega: `https://ipl-3d-dashboard.vercel.app`
5. Iske baad jab bhi `git push` karenge, site apne aap update ho jayegi.

**Apna domain (optional):** Vercel → Project → Settings → Domains → domain add karein → jo DNS records dikhein, unhe domain provider pe daal dein.

## 5. Shareable links

Har view ka apna URL hai, client ko direct bhej sakte hain:
- `/#/overview/2016`: 2016 season
- `/#/players/v-kohli`: Virat Kohli profile
- `/#/teams/csk`: Chennai Super Kings
- `/#/venues` · `/#/about`

## 6. Data dobara generate karna (optional)

```bash
pip install pandas numpy
# apni dono CSV files data-pipeline/raw/ mein daalein: matches.csv aur balls.csv
python data-pipeline/run_all.py
```
Ye cleaning, stats, 74 accuracy checks aur `public/data/*.json` sab dobara bana deta hai.

## 7. Har device pe kaise kaam karta hai

| Device | Layout |
|---|---|
| Phone (Android / iPhone) | 1–2 column, neeche bottom nav, notch-safe, 44px+ touch targets, 3D charts ke liye "Rotate 3D" button taaki page scroll na atke |
| Tablet / iPad | 2–4 column, bottom nav |
| Laptop / Desktop | Sidebar + 3–8 column grid, 3D tilt cards (mouse se) |
| Smart TV / 4K | Fluid text (root font 24px tak), wide grids, remote/keyboard se navigation ke liye focus rings |
| Purane/kamzor devices | WebGL ball ki jagah static ball, auto-rotate band (`prefers-reduced-motion` bhi respect hota hai) |

**Performance:** pehli load ~90 KB gzip ki hai. 3D engine, charts aur player data sirf zaroorat padne pe load hote hain. Vercel gzip/brotli aur caching apne aap karta hai (`vercel.json`).

## 8. Folder structure

```
public/data/        dashboard JSON (pipeline se banta hai)
public/players/     player photos + manifest.json
src/pages/          Overview, Players, Teams, Venues, About
src/components/     Chart, Chart3D, Hero3D (3D ball), TiltCard, PlayerAvatar, PlayerSearch, Layout, ui
src/lib/            data loading, hooks (responsive / low-power / router), theme, format
data-pipeline/      Python cleaning + stats + verification scripts
```
