# NEURO_HUB (GameyGames)

A cybernetic collection of **33 accessible, offline-ready web and desktop games** spanning **Word & Language (7)**, **Logic & Spatial (9)**, **Arcade (11)**, and **Calm & Focus (6)**—all unified under one shared design system, progression engine, audio/haptics layer, and Digital Wellbeing suite.

- **Zero accounts or backend required** — all XP, streaks, high scores, settings, and play history save locally in your browser via `localStorage`.
- **Play anywhere** — installable Progressive Web App (PWA) with offline caching, Netlify-ready static + serverless hosting, and Electron desktop packaging.
- **Accessible by design** — semantic landmarks, visible focus rings, zoom-friendly mobile viewports (`100dvh`, `viewport-fit=cover`), reduced-motion & scanline toggles, and dedicated modes for colorblind, dyslexic, and dyscalculic players.

---

## Unified NEURO_HUB Experience

### Hub Shell (`index.html`, `style.css`, `main.js`)
- Responsive desktop and mobile interface with semantic `<header>`, `<main>`, and `<footer>` landmarks plus a keyboard skip link.
- **Live Search & Category Filters** — instant filtering across `All`, `Word`, `Logic`, `Arcade`, and `Calm` modules.
- **Favorites Shelf** — quick-launch row surfacing top games alongside the full 33-game catalog.
- **Random Game Launcher** — jumps straight into a random module.
- **Per-Game Play Badges** — live play counts rendered directly on each game card.
- **Dismissible PWA Install Banner** — prompts installation when supported by the browser.

### Progression, Ranks & Daily Streaks (`shared/settings.js`)
Every game feeds into one shared **XP** ledger (`neuro_hub_global_score`):
- **Levels**: Every `1,000 XP` advances your hub level with a non-blocking **Level-Up toast**.
- **6 Cybernetic Ranks**:
  | XP Range | Rank |
  | :--- | :--- |
  | `0 – 999` | `NEURO_INITIATE` |
  | `1,000 – 2,999` | `SYNAPSE_DECODER` |
  | `3,000 – 6,999` | `LOGIC_OPERATOR` |
  | `7,000 – 14,999` | `COGNITIVE_SURGEON` |
  | `15,000 – 29,999` | `QUANTUM_MATRICIAN` |
  | `30,000+` | `NEURO_MASTER` |
- **Daily Streak Multipliers**: Consecutive-day play scales earned XP automatically — `1.0×` (day 1), `1.1×` (day 2), `1.2×` (day 3), `1.3×` (day 4), and `1.5×` (day 5+).

### Audio, Haptics & Visual Accessibility (`shared/theme.css`, `shared/settings.js`)
Header quick-toggles persist across all 33 games (and sync across tabs via `storage` events):
- **Sound** — powered by the singleton `NeuroAudio` Web Audio synthesizer (with a 350 ms chime cooldown to prevent overlapping noise and `AudioContext` exhaustion).
- **Haptics** — centralized `GameSettings.vibrate()` helper honoring your mute preference.
- **CRT Scanlines** — toggleable retro scanline overlay (`body.no-scanlines`).
- **Reduced Motion** — respects both an in-app preference (`body.reduce-motion`) and system `@media (prefers-reduced-motion: reduce)`.
- **Fullscreen by Default** — opens fullscreen automatically across the hub, all 33 games, installed PWAs (`display: fullscreen`), and Electron desktop builds, with a header toggle to exit or re-enter anytime.
- **Modern UI Primitives** — native `<dialog>` modals with scroll containment and light-dismiss support (`window.attachDialogLightDismiss`), explicit `<label>` associations, global `:focus-visible` outlines, and `aria-live="polite"` toast notifications (`window.showNeuroToast`).

### Digital Wellbeing (`timeLimit.js`)
- Tracks **daily global playtime**, **per-game playtime**, **daily play counts**, and **all-time play counts/last-played timestamps** with automatic midnight rollover.
- Configurable via the hub's native **Wellbeing `<dialog>`** dashboard:
  - Optional **daily global time limit** (default: 60 minutes when enabled).
  - Optional **per-game time limit**.
  - Optional **max plays per game per day**.
  - Optional **bedtime cutoff time**.
- Displays a clean blocking overlay when active limits are reached, while still recording play stats cleanly when lockouts are turned off.

---

## Complete Game Catalog (33 Games)

| Category | Count | Games |
| :--- | :---: | :--- |
| **Word & Language** | 7 | Crossword, Cryptograms, Dyslexia, Lexicon Drop, Spelling Bee, Wordle, You Don't Know Squat |
| **Logic & Spatial** | 9 | Arrow Flow, Black Box, Discalculia, GeoSnap, HexEnergy, Lights Out, Pixel Decode, Synapse Flow, Untangle |
| **Arcade** | 11 | ClusterPuck, Ember Hop, Gem Rush, Neon Breaker, Orb Pop, Prism Drop, Ricochet, Signal Merge, Star Vector, Tetraflow, Tidebell |
| **Calm & Focus** | 6 | Anxiety, Codebreaker, Galaxies, Memory Pulse, Minesweeper Zen, SameGame |

### Word & Language (7)

1. **Crossword** (`crossword/`)
   - **Hybrid Clue Engine**: Combines **3 Live Feeds** (`Live: News Headlines` via `/api/crossword-news` free NPR/BBC/Ars Technica RSS fill-in-the-blanks, `Live: Daily Trending` via Wikipedia Featured/Trending & On This Day, and `Live: Pop Culture Trivia` via The Trivia API v2 & OpenTDB—all keyless and daily-cached in `localStorage`) with **4 Handcrafted Offline Themes** (`General Core`, `Pop Culture`, `Star Trek`, `Slang / Dialect`, ~900 non-dictionary crossword clues with multiple variants per word).
   - Smart priority grid generation anchors boards with live/themed words and blends clean short crossword glue for dense interlocking across **Easy**, **Medium**, and **Hard** difficulties, with live feed status badges, refresh button, Check/Reveal tools, and touch-optimized `visualViewport` word entry.

2. **Cryptograms** (`cryptograms/`)
   - Substitution-cipher quote decoder backed by a massive bundled quote library with adaptive difficulty metadata and persistent **Win Streak** tracking.
   - **Pulse Mode vs. Classic Mode**: Pulse Mode adds live **Word-Crack Resonance** (emerald tile wave + climbing pentatonic chords when any multi-letter word clicks into place), **Flow Streak** score bonuses, and an earned zero-penalty **Free Scan ⚡** every 3 cracked words—while Classic Mode offers pure blind deduction.
   - **Cyber Decryption Juice**: Live `%` decryption progress laser with escalating card aura, cipher frequency telemetry (`N× in quote`), neural laser arcs & neon spark bursts linking matching cipher tiles, duplicate conflict shake warnings, lightning hint strikes, **Check** / **Clear Wrong**, and an animated victory domino wave + fireworks showcase.

3. **Dyslexia** (`anxiety3/dyslexia.html`)
   - Accessible falling-letter word builder styled with high-contrast monospace typography (`Courier Prime`).
   - Scrabble-weighted letter distribution and scoring, forgiving drop pacing, offline 304k+ word dictionary validation, pause controls, Sound/Haptics toggles synced to `GameSettings`, and progressive levels.

4. **Lexicon Drop** (`lexicondrop/`)
   - Roguelike-inspired falling-letter word-chain game backed by the compiled offline dictionary.
   - Swipe, click, or keyboard (`Enter` / `Backspace` / `Escape`) word submission, letter rarity & cascade multipliers, and inline word definitions.
   - **Relic Shop** with stackable upgrades between rounds:
     - **Vowel Boost** — `+2` score to `A, E, I, O, U`
     - **Heavy Hitters** — `+5` score to `J, Q, X, Z`
     - **Common Buff** — `+1` score to `T, N, S, R, H`
     - **Bomb** — tap any tile to clear a `3×3` area

5. **Spelling Bee** (`spellingbee/`)
   - Spoken vocabulary trainer spanning **9 curriculum tiers**:
     - `Grade 1` (3-letter phonics & sight words) through `Grade 8` (10–11 letter academic vocabulary), plus **`Champion`** (12+ letter loanwords, anomalies & elite bee terms).
   - Multi-tier text-to-speech pipeline (Electron local MP3 cache → Netlify `/api/tts` serverless proxy → browser Web Speech fallback).
   - Adjustable playback speed (`0.5×+`), masked read-aloud definitions (hides the target word), letter-by-letter spelling playback, and local progress tracking.

6. **Wordle** (`wordle/`)
   - Classic 5-letter word deduction using a curated common-word solution pool paired with full offline dictionary guess validation.
   - High-contrast tile states, responsive on-screen & physical keyboard input, local win/streak statistics modal, post-game definition lookup, and spoiler-free emoji grid sharing.

7. **You Don't Know Squat** (`dontknowsquat/`)
   - Irreverent *You Don't Know Jack*–style comedy trivia game show spanning 7 fast rounds per episode with slamming kinetic number title cards, comic-neon spotlights, animated **Host Snark-Bot** roasts, and procedural game-show audio stingers & sad trombones.
   - **Classic Comedy & 3-Feed Live API Mix**: Play original handcrafted comedy episodes (**108** snarky high-culture-meets-pop-culture questions, **16 Dis or Dat** binary blitzes, **22** rhyming **Gibberish** teasers, **12 Squat Attack** buzzer finales, and **16** fake sponsors hiding the **+$4,000 Wrong Answer of the Game** jackpot) OR toggle **Live API Mix** to pull fresh live questions from **The Trivia API v2**, **OpenTDB**, and **Wikipedia "On This Day"** weird-history feeds—remixed with topic-aware category gags, fake sponsor tie-ins, and dynamic roasts.
   - Supports **1P Solo** plus **2P / 3P Couch Mode** with shared-device buzzers (`Q`/`B`/`P` or touch pads) and a **🔩 SCREW** sabotage button to force a rival into a 5-second double-stakes blitz.

### Logic & Spatial (9)

8. **Arrow Flow** (`arrowflow/`)
   - Interlocking neon arrow-escape puzzle where multi-segment bent & straight arrow ribbons glide smoothly along their own spines and shoot off the board when their arrowhead line of sight is clear.
   - Procedural Mulberry32 level campaign scaling from `5×5` up to `9×9` sculpted boards (Matrix, Diamond, Frame, Cross, Twin Bays, Pillars), mathematically verified 100% solvable via topological wave peeling.
   - Includes **Challenge Mode** (3 hearts & 1–3★ ratings), **Zen Mode** (unlimited taps), toggleable dotted laser **Sightline Guides**, smart solver **Hints**, level picker, and endless shuffle.

9. **Black Box** (`blackbox/`)
   - Deduction chamber across `6×6` (3 atoms) up to `10×10` (6 atoms). Fire perimeter lasers to infer hidden atom positions from **Hit (`H`)**, **Reflect (`R`)**, and paired deflection clues.
   - Includes SVG laser reveal on solve, observationally equivalent solution checking, safe marks, hints, and full keyboard grid navigation.

10. **Untangle** (`untangle/`)
    - Guaranteed-solvable planar graph puzzle generated via **Bowyer-Watson Delaunay triangulation** and scrambled onto a circle (`Easy` through `Expert` + endless `Campaign`).
    - Features Pointer Capture node dragging with touch lift offset, real-time crimson/cyan/emerald intersection feedback, undo, glide hint, and keyboard node nudging.

11. **Discalculia** (`anxiety3/discalculia.html`)
   - Arithmetic equation builder supporting `+`, `-`, `*`, and `/` with accurate order-of-operations (`PEMDAS`/`BODMAS`) evaluation and multi-digit grouping.
   - Configurable starting level, top/bottom equation layout modes, pause overlay, gentle visual feedback, and synced Sound/Haptics settings.

12. **GeoSnap** (`geopuzzle/`)
   - Procedurally sliced geometric tangram puzzles with real-time grid snapping and neon particle bursts.
   - **5 board silhouettes**: `Square`, `Hexagon`, `Octagon`, `Triangle`, `Diamond`.
   - **3 snap grid resolutions**: `Fine (10px)`, `Medium (20px)`, `Coarse (40px)`.
   - **4 piece-count difficulties**: `Easy (4–5)`, `Medium (7–8)`, `Hard (10–12)`, `Expert (14–16)`.
   - Includes Jumble, Regenerate Map, move counter, and timer.

13. **HexEnergy** (`hexenergy/`)
    - Hexagonal circuit-rotation puzzle where you rotate connected tiles from power anchors to energize 100% of the grid.
    - Deterministic **Mulberry32 seed sharing** supporting custom `W×H` dimensions (`2×2` to `12×12`), move counter, live timer, **Undo**, **Reset**, header sound toggle, and Settings overlay.

14. **Lights Out** (`lightsout/`)
    - Classic orthogonal toggle-matrix puzzle across `3×3`, `5×5`, and `7×7` grids.
    - Guaranteed-solvable scrambles, move counter, and an animated **Auto-Solve** demonstrator (unrewarded so XP stays earned).

15. **Pixel Decode** (`pixeldecode/`)
    - Nonogram / Picross logic grids in `5×5` (Beginner), `8×8` (Standard), and `10×10` (Advanced) sizes.
    - Drag-painting, **Fill / `×`** mode toggle (plus right-click), row/column run-length clue validation (accepts valid alternate solutions), responsive mobile scrolling, and solved counter.

16. **Synapse Flow** (`synapseflow/`)
    - Classic sliding tile puzzle across `3×3`, `4×4`, and `5×5` grids.
    - Touch swipe, click, and **Arrow / WASD** keyboard controls, guaranteed-solvable shuffles, and grid-scaled XP rewards.

### Arcade (11)

17. **ClusterPuck** (`clusterpurge/`)
    - Physics-driven tap-to-blast puzzle game powered by Matter.js, modeled on *Angry Birds Blast* with auto-refilling chambers, move limits, 1–3★ star ratings, and celebratory leftover-move fireworks finales.
    - **Live Booster Preview & Forge**: Clusters of **5–6** forge a directional **Rocket (`🚀`)**, **7–8** forge a **Bomb (`💣`)**, and **9+** forge a color-locked **Laser Gun (`⚡`)**—previewed directly on qualifying pucks before tapping.
    - **Adjacent Booster Combos & Obstacles**: Tap touching boosters (highlighted with pulsing energy tethers) to trigger **Cross Blast**, **3-Lane Mega Cross**, **5×5 Supernova**, **Rocket/Bomb Barrage**, or **Total Board Wipe**, while clearing multi-objective stages featuring **Crates**, **Armored Glitch Bots**, **Ice-Locked Pucks**, and **Egg/Core Drops**, backed by tactical **Slingshot Zap**, **Magnet Shuffle**, and **Bomb Drop** tools.

18. **Ember Hop** (`emberhop/`)
    - Guide a fox through three side-scrolling stages. Collect coins, bounce on slimes, hit star blocks from below and light a checkpoint lantern on the way to each flag.
    - Use the arrow keys or A/D to move, Space to jump, Shift to run and P to pause. On touchscreens, hold an arrow to run, slide between arrows to turn and hold Jump with your other thumb for a higher jump.

19. **Gem Rush** (`bejewelled/`)
    - Dual-mode Match-3 featuring **Classic Rush** (endless arcade high-score chase) and **Cyber Saga** (procedurally generated campaign with sculpted boards, move limits, 1–3 star ratings, Rush Finale bonus cascades, and rechargeable tactical boosters: Pulse Hammer, Cross Laser, and Quantum Shuffle).
    - **Special gems & obstacles**: **Multi-Match Shielded Gems (`×2` / `×3`)**, **Stasis Cages**, **1–2 HP Firewall Crates** (adjacent-match clear), **1–2 Layer Cryo Frost & Permafrost tiles**, **Data Core drops (`💎` → `▼`)**, **Chameleon shifting gems (`⟳`)**, and **Volatile Countdown Gems (`⏱`)**.
    - **7 craftable power gems & swap combos**: **2×2 Homing Seeker (`✦`)**, **Line H (`↔`)**, **Line V (`↕`)**, **Bomb (`💣`)**, **Cross (`✛`)**, **Color Core**, **6-Line Prism Ray (`⚡`)**, and **Mega Bomb (`☢`)**—plus direct **Power-Up + Power-Up swap super-combos**.
    - **Configurable FX & Animation Pacing**: Settings modal (`Snappy` / `Juicy FX` / `Cinematic`) applies across both modes, expanding animation frames and special effects (shockwave rings, dual-core beams, crackling lightning arcs, star sparkles, and smoother homing drones) while honoring Reduced Motion.

20. **Neon Breaker** (`neonbreaker/`)
    - Brick breaker featuring a dedicated lower finger-slide control track below the playfield (plus elevated paddle clearance and an optical alignment tether so thumbs never block the bar), alongside mouse & keyboard controls.
    - Procedural neon brick formations (standard, multi-hit armored, explosive chain-detonation, and steel) with falling capsule power-ups (**Multi-Ball ×3**, **Wide Paddle**, **Twin Lasers**, **Fireball Pierce**, **+1 Extra Life**), combo multipliers, trails, shockwaves, and screen shake.

21. **Orb Pop** (`orbpop/`)
    - Hex-grid bubble shooter with touch/mouse drag-to-aim and live wall-bounce ricochet laser preview plus predicted landing reticle.
    - Current/Next orb swap, 3+ cluster matching with colorblind-friendly inner core glyphs, ceiling-anchored BFS **Avalanche Drops** (`+100` each), rechargeable **Rainbow Wild** and **Plasma Bomb** power orbs, shot-counter ceiling pressure, and escalating multi-pattern stages.

22. **Prism Drop** (`prismdrop/`)
    - Peggle-style neon arcade across 6 procedural pegboard formations with real-gravity parabolic trajectory previews and sub-stepped elastic physics with anti-stuck safeguards.
    - Clear every **Orange Fever Peg** (with climbing pentatonic chimes and dramatic last-peg slow-motion) to trigger **EXTREME FEVER!** and drop into bonus Fever Slots, plus selectable **Green Power Pegs** (**Multi-Ball**, **Prism Blast**, **Super Guide**), shifting **Purple 3× Bonus Peg**, and a moving bottom **Free-Ball Catcher**.

23. **Ricochet** (`ricochet/`)
    - Ice-slider arcade puzzle (`Chill`, `Classic`, `Hard`) plus **Dual-Bot** mode where a magenta helper puck acts as a mobile bumper.
    - Exact BFS shortest-path solver guarantees solvable targets with **Par Perfect** bonuses, glowing trails, impact sparks, swipe/D-pad/keyboard controls, undo, and live hints.

24. **Signal Merge** (`signalmerge/`)
    - Neon 2048-style sliding node merger with smooth slide/merge transitions and coalesced per-move XP awards.
    - Touch swipe and **Arrow / WASD** keyboard support, persistent best score, and a **2048 milestone** toast & bonus XP celebration.

25. **Star Vector** (`starvector/`)
    - Geometry Wars–inspired twin-stick vector arena with dynamic floating dual touch controls (**Left half = 360° Move**, **Right half = 360° Independent Aim & Fire**), bottom-center **EMP Shockwave**, optional 1-handed **Auto-Aim Assist**, plus `WASD` + `Arrows`/Mouse desktop controls.
    - Expanded bounded `1600×1280` arena with smooth follow camera, zoomed-out mobile visibility, reactive spring-mass **warping neon grid**, splitting vector asteroids, pursuing **Seeker Diamonds**, splitting **Pinwheels**, UFO saucers, off-screen threat chevrons, magnetic **Geoms** (`×1`–`×10` multiplier), and **Spread** / **Overdrive** / **Shield** pickups.

26. **Tetraflow** (`tetris/`)
    - Modern falling-block stacker featuring Super Rotation System (**SRS**) wall kicks, **T-Spin** & **Back-to-Back** detection, **3-Piece Next Preview Queue**, tappable **Hold** slot, toggleable **Ghost Piece**, and toggleable **Cascade Mode**.
    - Level progression with live progress bar and theme shifts, beveled glass-neon blocks, hard-drop beam trails, line-clear plasma sweeps & shockwaves, full direct board touch gestures (axis-locked anti-drift drop, continuous drag, tap rotate, flick up hold), plus an ergonomic toggleable touch pad (**DAS/ARR**).

27. **Tidebell** (`tidebell/`)
    - Explore Bellhaven and its shrines to recover three bells and light the beacon. Find a cutlass, a wisp, a grappling line and a maul.
    - Tap to walk or interact, hold to steer, swipe to attack and draw a path for the wisp. The island map, equipment and progress save locally.

### Calm & Focus (6)

28. **Anxiety** (`anxiety3/`)
    - Real-time block-matching puzzle built with React & TypeScript under steadily rising cognitive load.
    - Dedicated **Colorblind Shapes Mode** (distinct square, triangle, circle, and star glyphs overlaid on blocks), pause menu with Sound/Haptics/Colorblind toggles, `Esc` pause, and keyboard/touch controls.

29. **Codebreaker** (`codebreaker/`)
    - Classic Mastermind symbol deduction (`Classic` unique, `Standard` dupes, `Master` 5×8) with exact duplicate-safe 2-pass exact/misplaced feedback pins.
    - Colorblind-safe glyphs, chip elimination scratchpad (**Note** toggle or right-click/long-press), streak tracking, and `1–8` keyboard entry.

30. **Galaxies** (`galaxies/`)
    - Tentai Show rotational-symmetry puzzle across `5×5` to `10×10` boards generated via guaranteed-solvable `2×` integer-coordinate symmetric growth.
    - Tap or drag internal walls with live nebula shading for valid 180° symmetric regions, undo, hint, and keyboard edge navigation.

31. **Memory Pulse** (`memorypulse/`)
    - Simon-style audio-visual sequence recall with 4 synthesized tonal pads and ramping tempo as rounds progress.
    - Persistent **PEAK** round record, quick `START` / `RESTART` control, and **1–4** / **Arrow key** keyboard shortcuts alongside touch/click play.

32. **Minesweeper Zen** (`minesweeperzen/`)
    - Focused proximity-deduction minesweeper with `Easy (8×8, 10 mines)`, `Medium (16×16, 40 mines)`, `Hard (30×16, 99 mines)`, and clamped `Custom` boards (`5–30` cols × `5–24` rows).
    - Guaranteed safe first click, fast BFS zero-cascade flood fill, number **chording**, **Sweep / Flag** mode toggle, right-click & long-press haptic flagging, and scrollable mobile boards.

33. **SameGame** (`samegame/`)
    - Untimed meditative cluster-clearing puzzle (`Zen`, `Classic`, `Deep`) with colorblind-friendly jewel shapes and smooth down/left collapse animations.
    - Defaults to slip-proof **2-Tap Safe** mode (live `n × (n − 1)` score preview on tap 1, clear on tap 2), unlimited undo, `+1,000` perfect-clear bonus, and keyboard support.

---

## Architecture, Offline Support & Packaging

### Build Pipeline (`build.js`)
Running `npm run build` executes a unified Node.js build that outputs a deployable `dist/` directory:
1. Compiles `master_dictionary.json` (**304,339 words**) into:
   - `shared/dictionary.js` (fast offline lookup database)
   - `shared/dictionary_meta.json` (metadata)
   - `shared/dictionary_compact.json` (intermediate full definitions; excluded from `dist/`)
   - `shared/dictionary_rarity.json` (compact mobile rarity map)
   - `shared/dict/*.json` (26 alphabetical dictionary chunks)
   - `shared/spelling_bee_words.json` (23,687 filtered modern English words)
   - `cryptograms/src/data/quoteDifficulties.json`
2. Copies root hub assets (`index.html`, `style.css`, `main.js`, `timeLimit.js`, `sw.js`, `manifest.json`, `icons/`).
3. Installs dependencies (if needed) and runs Vite production builds for `cryptograms/` and `anxiety3/`.
4. Precompiles runtime Babel/Tailwind pages into static JS/CSS plus local `shared/react18-umd.min.js`.
5. Copies all static games and `shared/` assets (excluding build intermediate `dictionary_compact.json`) into `dist/`.

### PWA & Offline Play
- `manifest.json` and `icons/` (`192×192`, `512×512`) enable home-screen installation across desktop and mobile.
- `sw.js` (`neuro-hub-v20`) precaches the core hub shell and static game pages (deliberately excluding the multi-megabyte `shared/dictionary.js` from install-time precaching for fast registration), using network-first HTML with timeout, cache-first heavy data, and SWR for other assets.

### Netlify Deployment & Serverless Functions
- `netlify.toml` runs `npm run build`, publishes `dist/`, rewrites `/api/tts` → `/.netlify/functions/tts`, and rewrites `/api/crossword-news` → `/.netlify/functions/crossword-news`.
- `netlify/functions/tts.mjs` proxies Google Translate TTS audio server-side to avoid mobile browser CORS issues for Spelling Bee.
- `netlify/functions/crossword-news.mjs` fetches keyless RSS news headlines and Wikipedia trending topics server-side for live Crossword clues.

### Electron Desktop App
- `electron-main.js` serves `dist/` through a secure custom `app://hub/` protocol (`webSecurity: true`, `contextIsolation: true`, `nodeIntegration: false`).
- Includes a built-in `/tts` handler with persistent local MP3 caching in Electron's `userData/tts_cache/` directory for smooth, repeatable Spelling Bee playback offline.

---

## Project Structure

```text
GameyGames/
├── index.html, style.css, main.js   # Root NEURO_HUB shell, search, filters & Wellbeing dialog
├── shared/
│   ├── theme.css                    # Cybernetic design tokens, accessibility & dialog styles
│   ├── settings.js                  # NeuroAudio, GameSettings, GlobalScore, Streaks & Toasts
│   └── dict/                        # Compiled alphabetical offline dictionary chunks
├── timeLimit.js                     # Digital Wellbeing & play-count tracker
├── sw.js, manifest.json, icons/     # PWA manifest, service worker & app icons
├── build.js                         # Unified dictionary, Vite & static asset build pipeline
├── electron-main.js                 # Electron desktop shell + local TTS cache
├── netlify.toml, netlify/functions/ # Netlify build config, /api/tts & /api/crossword-news proxies
├── anxiety3/                        # Vite/React/TS: Anxiety, Dyslexia & Discalculia
├── cryptograms/                     # Vite/React: Cryptograms cipher decoder
└── <game>/                          # 29 standalone HTML5/CSS/JS game directories
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ (and `npm`)

### Commands

| Command | Description |
| :--- | :--- |
| `npm install` | Install root dependencies (Electron, `electron-builder`, build utilities) |
| `npm run build` | Compile dictionary chunks, build Vite sub-apps, and assemble `dist/` |
| `npx serve dist` | Serve the built web hub locally in a browser |
| `npm start` | Launch the desktop app via Electron (`dist/` must be built first) |
| `npm run pack` | Build an unpackaged Electron directory bundle |
| `npm run dist` | Build distributable Electron installers via `electron-builder` |

### Quick Start
```bash
git clone https://github.com/manosdvd/GameyGames.git
cd GameyGames
npm install
npm run build
npx serve dist
```
