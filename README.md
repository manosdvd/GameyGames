# NEURO_HUB (GameyGames)

A cybernetic collection of **19 accessible, browser-based puzzle, word, arcade, and calm games** unified by a shared theme, progression system, audio/haptics preferences, and Digital Wellbeing controls.

## Games

### Word & Language (6)
- **Crossword** (`crossword/`) — Themed procedural crosswords with hints, touch/desktop input modes, and difficulty tiers.
- **Cryptograms** (`cryptograms/`) — Decode substitution ciphers across curated quotes with smart cursor navigation and mistake checking.
- **Dyslexia** (`anxiety3/dyslexia.html`) — Accessible falling-letter word builder with forgiving pacing and high-contrast typography.
- **Lexicon Drop** (`lexicondrop/`) — Chain falling letters into words, trigger cascades, and unlock relic upgrades.
- **Spelling Bee** (`spellingbee/`) — Spoken vocabulary trainer graded from early reader to pro with TTS speed control.
- **Wordle** (`wordle/`) — Five-letter deduction using a curated solution pool, full dictionary validation, stats, definitions, and emoji sharing.

### Logic & Spatial (6)
- **Discalculia** (`anxiety3/discalculia.html`) — Equation builder puzzle with clear order-of-operations guides and gentle feedback.
- **GeoSnap** (`geopuzzle/`) — Reassemble procedurally sliced geometric puzzles onto a snapping coordinate grid.
- **HexEnergy** (`hexenergy/`) — Rotate hex, square, and octagon tiles to energize every node, with undo, custom seeds, and timers.
- **Lights Out** (`lightsout/`) — Flip matrix switches to darken every cell with minimal moves and optional auto-solve.
- **Pixel Decode** (`pixeldecode/`) — Nonogram logic grids supporting drag-paint, run-length clue validation, and 5×5 / 8×8 / 10×10 sizes.
- **Synapse Flow** (`synapseflow/`) — Classic sliding tile puzzle across 3×3, 4×4, and 5×5 grids with arrow/WASD support.

### Arcade (4)
- **Cluster Purge** (`clusterpurge/`) — Physics marble popping with bombs, lasers, rainbows, and escalating levels.
- **Gem Rush** (`bejewelled/`) — Swipe-friendly Match-3 with power gems, board reshuffling, and cascade scoring.
- **Signal Merge** (`signalmerge/`) — Slide and double matching nodes on the road to 2048 with keyboard and touch controls.
- **Tetraflow** (`tetris/`) — Modern falling-block stacker with SRS kicks, hold, ghost piece, mobile DAS/ARR, and cascade mode.

### Calm & Focus (3)
- **Anxiety** (`anxiety3/`) — Fast-paced block matching under shifting cognitive load with colorblind-friendly toggles.
- **Memory Pulse** (`memorypulse/`) — Audio-visual sequence recall with ramping tempo and 1–4 / Arrow key controls.
- **Minesweeper Zen** (`minesweeperzen/`) — Proximity deduction with BFS flood-fill, chording, and clamped custom board sizes.

## Unified Hub Features

- **NEURO_HUB Shell** (`index.html`, `style.css`, `main.js`): Semantic landmarks, skip link, live search, category filter pills, random launcher, and play-count badges across all 19 games.
- **Shared Theme & Preferences** (`shared/theme.css`, `shared/settings.js`): Singleton Web Audio synthesizer (`NeuroAudio`), sound/haptics/scanlines/reduced-motion settings, opt-in fullscreen toggle, native `<dialog>` scroll containment & light-dismiss helper, and non-blocking toast notifications.
- **XP, Levels & Streaks**: Shared local progression tracked across games with rank multipliers and level-up toasts.
- **Digital Wellbeing** (`timeLimit.js`): Tracks daily playtime and play counts across every game with midnight rollover, optional daily lockout enforcement, and a native Wellbeing `<dialog>` dashboard.
- **Offline & Packaging**: Service worker (`sw.js`) caches the hub shell and static games for offline play, while `electron-main.js` packages `dist/` as a desktop app.

## Project Structure

- `build.js` — Compiles the offline dictionary chunks (`shared/dictionary.js`, `shared/dictionary_meta.json`, `shared/dict/*.json`), builds Vite sub-apps (`cryptograms/`, `anxiety3/`), and copies all static games and shared assets into `dist/`.
- `shared/` — Shared stylesheet, settings/audio/XP module, and compiled dictionary assets.
- `netlify/functions/tts.mjs` — Optional serverless TTS proxy used by Spelling Bee.
- `electron-main.js` — Electron desktop wrapper loading `dist/index.html`.

## Getting Started

1. **Install root dependencies**:
   ```bash
   npm install
   ```
2. **Build everything into `dist/`** (automatically installs dependencies and runs Vite builds for `cryptograms/` and `anxiety3/`):
   ```bash
   npm run build
   ```
3. **Preview locally**:
   ```bash
   npx serve dist
   ```
   *(Or run `npm start` to launch via Electron.)*
