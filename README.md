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

## 2. Player photos (original photos)
Jab tak photo nahi lagti, har player ka **team kit wala illustrated portrait** dikhta hai.

### Original photos kahan se lein (legal tareeke)
1. **Wikimedia Commons (free):** commons.wikimedia.org pe player ka naam search karo, jaise "Virat Kohli". Photo kholo, phir "Licensing" section check karo. CC BY, CC BY-SA ya Public Domain wali photo use kar sakte ho, bas photographer ka credit dena padta hai. Zyada tar bade IPL players ki photos yahan mil jaati hain.
2. **Paid licence:** Getty Images, AP Images ya Shutterstock Editorial se photos ka licence kharido. Client ka dashboard commercial hai, isliye licence ki terms (editorial vs commercial use) zaroor padho.
3. **Client se:** client ya franchise apni photos permission ke saath de sakte hain.
4. ❌ **Mat lena:** iplt20.com, Google Images, news sites ya Instagram se bina permission download ki hui photos. Ye copyrighted hain.

### Dashboard mein lagana
```bash
pip install pillow
python tools/add_photos.py "C:/path/to/photos"
```
- File ka naam player ke naam pe rakho: `Virat Kohli.jpg`, `Jasprit Bumrah.png`. Script khud sahi player se match karta hai, photo ko 400×400 WebP mein badalta hai (chehra wala upar ka hissa rakh ke), aur `public/players/` mein save karta hai.
- Script `public/players/photo-credits.csv` bhi bana deta hai. Usmein har photo ka credit bharo, jaise `v-kohli,Photo: Jane Doe / CC BY-SA 4.0`. Ye credit player profile ki photo pe chhote text mein dikhega.
- Phir `npm run build` ya deploy karo. Photo har jagah dikhegi: cards, profile, leaderboards, Season Story aur compare.

**Photo URLs ka option:** `tools/photo-urls-template.csv` mein saare 653 players hain. `url` column bharo aur file ko `public/players/photo-urls.csv` naam se save karo.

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
