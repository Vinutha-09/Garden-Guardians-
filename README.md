# 🌻 Garden Guardians

A colorful, polished 2D tower defense strategy game built with **React**, **Vite**, **HTML5 Canvas**, and the **Web Audio API**. Defend your magical garden against waves of invading creatures across **10 handcrafted levels** plus a **seeded Daily Challenge**!

All characters, artwork, animations, melodies, and sound effects are 100% original — zero paid APIs, zero external assets, and zero backend required.

---

## ✨ Features

- **6 Unique Defensive Plants** (+ Shovel tool with 50% energy refund):
  - **Sunflower Guardian (50)** — Generates collectible golden Sun Orbs.
  - **Peashooter (100)** — Fires crisp emerald energy seeds (hits ground & flying bats).
  - **Ice Flower (150)** — Launches frost crystals that slow enemies by 52%.
  - **Thorn Wall (75)** — High-HP briar sentinel that blocks ground foes and deals thorn damage.
  - **Bomb Berry (175)** — Swells and erupts in a massive 3×3 berry blast!
  - **Fire Flower (200)** — Fires blazing orbs that apply burn DoT and melt shields 45% faster.
- **6 Distinct Enemy Types**:
  - **Basic Goblin**, **Fast Runner**, **Armored Troll** (helmet breaks below 50% HP!), **Shield Carrier** (wooden tower shield bar), **Flying Bat** (glides over Thorn Walls!), and the **Bramble King Boss** (Root Slam, Bramble Summon, Spore Volley, and Bark Shield Roar!).
- **10 Progressive Levels + Environmental Challenges**:
  - Sunny Day, Golden Dusk, Starlit Night (reduced sky energy + glowing fireflies), Misty Hollow, and Bramble Keep!
  - Obstacles like **Moon Puddles** and **Ancient Mossy Stones** on higher levels.
  - Mini-Boss on Level 9 (*Hollow Warden*) and Final Boss Battle on Level 10 (*Lord Bramble*).
- **Seeded Daily Challenge Mode** — Fresh deterministic daily layout, modifier (*Swift Tide*, *Iron Bark*, *Sun Shower*, *Twilight Swarm*), and bonus coin reward.
- **Last-Line Moss Sweepers** — One cart per lane protects your garden gate before an overrun triggers Game Over.
- **Synthesized Web Audio Music & SFX** — Independent music & SFX toggles and volume sliders.
- **Full Persistence via LocalStorage** — Unlocked levels, 1–3 star ratings, high scores, coins, tutorial state, and audio/accessibility settings.
- **Responsive Desktop, Tablet & Mobile UI** — Drag-and-drop or click-to-place, keyboard shortcuts (`1`–`6`, `X`, `Space`/`P`, `Esc`, `F`), game speed (`1×` / `1.5×` / `2×`), and fullscreen toggle.

---

## 🚀 Getting Started

### Prerequisites
- Node.js **18+** and `npm`

### Installation & Local Development

```bash
npm install
npm run dev
```

Open the local URL shown in your terminal (typically `http://localhost:5173`).

### Production Build

```bash
npm run build
npm run preview
```

The production-ready static bundle is output to `dist/`.

---

## 🌐 Free Deployment Guide

### Vercel
1. Push this project to a GitHub/GitLab/Bitbucket repository.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → select the repo.
3. `vercel.json` is pre-configured:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**!

### Render (Static Site)
1. Push the project to GitHub/GitLab.
2. On [render.com](https://render.com), choose **New → Static Site**.
3. Set:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
4. Click **Create Static Site**.

### Netlify
1. Push the project to GitHub/GitLab (or drag-and-drop the `dist/` folder directly in Netlify Drop).
2. If connecting via Git:
   - **Build Command:** `npm run build`
   - **Publish Directory:** `dist`
3. Deploy!

---

## 🎮 Controls

| Control | Action |
|---|---|
| Click / Drag card → Grid | Place defensive plant |
| Hover / Click Sun Orb | Collect energy |
| Keys `1`–`6` | Quick-select plant |
| Key `X` | Toggle Shovel (50% refund) |
| `Space` / `P` | Pause / Resume |
| `Esc` | Cancel selection or toggle Pause |
| `F` | Toggle Fullscreen |

---

## 📁 Project Structure

```text
src/
  assets/
    backgrounds/BackgroundArt.js   # Animated Day/Sunset/Night/Mist/Boss garden canvas
    enemies/EnemyArt.js            # Cartoon enemy Canvas renderers
    plants/PlantArt.js             # Cartoon plant Canvas renderers
    sounds/audioRecipes.js         # Synthesized music themes
  components/
    MainMenu.jsx                   # Animated live-canvas title menu
    LevelSelector.jsx              # 10 levels + Daily Challenge card
    GameBoard.jsx                  # Canvas stage, HUD, drag/drop, hotkeys
    PlantSelector.jsx              # Cards with SVG art, cooldown wipe & Shovel
    Plant.jsx / Enemy.jsx          # Original SVG portraits
    EnergyCounter.jsx              # Sunlight counter widget
    TutorialOverlay.jsx            # Interactive Level 1 tutorial
    HowToPlay.jsx                  # Tabbed encyclopedia & controls
    Settings.jsx                   # Audio, accessibility & progress reset
    PauseMenu.jsx / GameOver.jsx / VictoryScreen.jsx
  game/
    constants.js                   # Grid, plant, enemy & theme configs
    seededRandom.js                # Deterministic PRNG for Daily Challenge
    storageManager.js              # LocalStorage save/load helpers
    soundManager.js                # Web Audio API music & SFX engine
    levelManager.js                # 10 handcrafted levels + Daily generator
    collisionDetection.js          # Hit tests & spatial helpers
    plantLogic.js                  # Plant actions, sun & bomb fuse
    enemyLogic.js                  # Enemy movement, status & boss AI
    projectileLogic.js             # Projectiles & particle engine
    gameLoop.js                    # Clamped requestAnimationFrame loop
    gameEngine.js                  # Headless simulation + Canvas orchestrator
  styles/
    global.css / menu.css / game.css
  App.jsx / main.jsx
```

---

## License
Original code & artwork created for **Garden Guardians**. Free to play, customize, and deploy.
