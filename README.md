# IPL Analysis Dashboard

Premium, IPL-themed 3D analytics dashboard (2008–2022). Phone, tablet, laptop, desktop aur Smart TV, sab pe chalta hai.

- **Theme:** IPL night match. Hero mein 3D stadium hai (floodlights, crowd, LED boards, aur har delivery pe six jaati ball), scoreboard-style numbers, aur team colours mein player trading cards.
- **Season picker (start screen):** dashboard khulte hi user chunta hai: All seasons, ek season, ya multiple seasons (kuch bhi combination, ya presets jaise "Last 3 seasons"). Saara data usi selection ke hisaab se dikhta hai. Ye picker "Seasons" button se kabhi bhi dobara khul sakta hai.
- **Filters:** Seasons + Team har page pe hain. Players page pe search, role aur sort bhi hai. Filters URL mein save hote hain, isliye koi bhi filtered view link se share kar sakte ho.
- **3D:** stadium hero, 3D trophy (Season Story), rolling 3D scoreboard digits wale KPI cards, tilt aur flip cards, aur 3D title-race chart.
- **Language:** dashboard ka saara text English mein hai.
- **Accuracy:** 74/74 official-record checks aur 24 filter-engine checks pass hote hain (`npm run verify`).
- **Stack:** React 19 + Vite + Tailwind v4 + ECharts (+echarts-gl) + React Three Fiber + Motion. Hosting Vercel pe hoti hai.

---

## 1. Local chalana
```bash
npm install
npm run dev            # http://localhost:5173
npm run dev -- --host  # same WiFi pe phone se kholne ke liye
```

## 2. Player photos (har player ki photo)
Jab tak kisi player ki photo nahi hai, uske liye **team kit mein illustrated portrait** dikhta hai, isliye koi card khaali nahi dikhta. Asli photos lagane ke do tareeke hain:

**Option A: Photos folder (recommended)**
```bash
pip install pillow
python tools/add_photos.py "C:/path/to/photos"
```
- File ka naam player ke naam pe rakho: `Virat Kohli.jpg`, `jasprit-bumrah.png`, `MS Dhoni.jpeg`. Script khud player match karta hai.
- Photo apne aap square crop hogi (upar ka hissa, yaani chehra, rakha jata hai), 400×400 WebP mein convert hogi, aur `public/players/` mein save hogi.
- Uske baad `npm run build` ya deploy karo. Photo har jagah dikhegi: cards, profile, leaderboards, compare.

**Option B: Photo URLs**
- `tools/photo-urls-template.csv` mein saare 653 players ke slug aur naam hain.
- `url` column bharo, aur file ko `public/players/photo-urls.csv` naam se save karo.

> ⚠️ Sirf wahi photos use karo jinke rights tumhare paas hain (licensed, ya Wikimedia Commons jaisi free-licence photos credit ke saath). IPL/BCCI/news sites ki photos copyrighted hoti hain.

## 3. Deploy (Vercel, free)
```bash
git init && git add . && git commit -m "IPL Analysis Dashboard"
git branch -M main
git remote add origin https://github.com/<username>/ipl-analysis-dashboard.git
git push -u origin main
```
vercel.com → **Add New → Project** → repo import karo → **Deploy**. Framework Vite apne aap detect hoga.
Link milega: `https://ipl-analysis-dashboard.vercel.app`. Har `git push` pe site apne aap update hogi.

## 4. Shareable links
- `/#/home?seasons=2016&team=rcb`: RCB ka 2016 season
- `/#/home?seasons=2018,2019,2020`: multiple seasons
- `/#/player/v-kohli`: Virat Kohli
- `/#/players?team=csk&sort=wk`: CSK ke top wicket-takers
- `/#/team/mi`: Mumbai Indians · `/#/venues` · `/#/data`

## 5. Data dobara banana (optional)
```bash
pip install pandas numpy
# dono source CSV: data-pipeline/raw/matches.csv aur data-pipeline/raw/balls.csv
python data-pipeline/run_all.py   # cleaning → stats → 74 checks → public/data/*.json
npm run verify                    # filter engine checks
```

## 6. Devices
| Device | Kya milta hai |
|---|---|
| Phone | 1–2 column, bottom nav, 44px+ touch targets, notch-safe. 3D chart ke liye "Rotate 3D" button hai taaki page scroll na atke |
| Tablet / iPad | 2–3 column cards |
| Laptop / Desktop | Top nav, 4-column cards, mouse se 3D tilt |
| Smart TV / 4K | Text apne aap bada hota hai, 6-column cards, remote ke liye focus rings |
| Purane devices | 3D stadium ki jagah halka illustration, motion kam |
