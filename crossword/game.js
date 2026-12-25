// Sound Effects Synthesizer using Web Audio API (respects GameSettings.sound)
class SoundController {
    constructor() {
        this.ctx = null;
    }

    isEnabled() {
        return !window.GameSettings || window.GameSettings.get().sound;
    }

    init() {
        if (!this.isEnabled()) return null;
        if (window.NeuroAudio) {
            this.ctx = window.NeuroAudio.getContext();
            return this.ctx;
        }
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return null;
            this.ctx = new AC();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    }

    playSuccess() {
        const ctx = this.init();
        if (!ctx) return;
        const now = ctx.currentTime;
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + i * 0.08);
            gain.gain.setValueAtTime(0.11, now + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.4);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + i * 0.08);
            osc.stop(now + i * 0.08 + 0.45);
        });
    }

    playWordCorrect() {
        const ctx = this.init();
        if (!ctx) return;
        const now = ctx.currentTime;
        const notes = [523.25, 659.25];
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + i * 0.08);
            gain.gain.setValueAtTime(0.08, now + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.25);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + i * 0.08);
            osc.stop(now + i * 0.08 + 0.3);
        });
    }

    playError() {
        const ctx = this.init();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(110.00, now);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
    }

    playClick() {
        const ctx = this.init();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(900, now);
        gain.gain.setValueAtTime(0.02, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
    }
}

function pickClue(val) {
    if (Array.isArray(val)) {
        return val[Math.floor(Math.random() * val.length)] || '';
    }
    return String(val || '');
}

// Crossword Generation Algorithm
class CrosswordGenerator {
    constructor() {}

    generate(wordMap, gridSize = 13, maxWords = 14, options = {}) {
        this.gridSize = gridSize;
        const primarySet = options.primarySet || null;
        const liveSet = options.liveSet || null;
        const words = Object.keys(wordMap);
        if (words.length < 5) return null;

        let bestResult = null;
        let bestOverallScore = -1;
        let attempts = 45;

        while (attempts > 0) {
            attempts--;
            const allEntries = words.map(w => ({
                word: w,
                def: pickClue(wordMap[w]),
                isPrimary: !primarySet || primarySet.has(w),
                isLive: Boolean(liveSet && liveSet.has(w))
            }));

            // Shuffle within primary vs glue pools so live/theme words lead the board!
            const primaryPool = this.shuffle(allEntries.filter(e => e.isPrimary));
            const gluePool = this.shuffle(allEntries.filter(e => !e.isPrimary));

            // Keep variety across runs while favoring medium-long anchor words up front
            primaryPool.sort((a, b) => (b.word.length - a.word.length) + (Math.random() - 0.5) * 3.5);
            gluePool.sort((a, b) => (a.word.length - b.word.length) + (Math.random() - 0.5) * 2.5);

            const candidates = [...primaryPool, ...gluePool];
            const grid = Array(this.gridSize).fill(null).map(() => Array(this.gridSize).fill(null));
            const placed = [];

            // Seed first word (preferring primary/live anchor that fits nicely)
            const first = candidates.find(c => c.word.length <= this.gridSize) || candidates[0];
            if (!first || first.word.length > this.gridSize) continue;

            const startR = Math.floor(this.gridSize / 2);
            const startC = Math.floor((this.gridSize - first.word.length) / 2);
            this.placeWord(grid, first.word, startR, startC, 'across', placed, first.def, first.isLive);

            const remaining = candidates.filter(c => c !== first);

            // Multi-pass greedy placement: prioritize primary words on pass 1, then glue + primary on pass 2
            for (let pass = 0; pass < 2; pass++) {
                for (let i = 0; i < remaining.length; i++) {
                    if (placed.length >= maxWords) break;
                    const candidate = remaining[i];
                    if (candidate._used) continue;
                    if (pass === 0 && !candidate.isPrimary && placed.length < Math.ceil(maxWords * 0.55)) continue;
                    const bestPlacement = this.findBestPlacement(grid, candidate.word, placed);
                    if (bestPlacement) {
                        candidate._used = true;
                        this.placeWord(grid, candidate.word, bestPlacement.r, bestPlacement.c, bestPlacement.dir, placed, candidate.def, candidate.isLive);
                    }
                }
            }

            const minNeeded = Math.min(7, maxWords);
            if (placed.length >= minNeeded) {
                const liveCount = placed.filter(p => p.isLive).length;
                const primaryCount = placed.filter(p => !primarySet || primarySet.has(p.word)).length;
                const boardScore = placed.length * 10 + primaryCount * 14 + liveCount * 18;
                if (boardScore > bestOverallScore) {
                    bestOverallScore = boardScore;
                    bestResult = { grid: this.cloneGrid(grid), placed: [...placed] };
                }
            }
        }

        return bestResult;
    }

    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    cloneGrid(grid) {
        return grid.map(row => [...row]);
    }

    placeWord(grid, word, r, c, dir, placed, def, isLive = false) {
        const L = word.length;
        const dr = dir === 'down' ? 1 : 0;
        const dc = dir === 'across' ? 1 : 0;

        for (let i = 0; i < L; i++) {
            grid[r + dr * i][c + dc * i] = word[i];
        }

        placed.push({
            word,
            def,
            r,
            c,
            dir,
            isLive
        });
    }

    findBestPlacement(grid, word, placed) {
        let bestPlacement = null;
        let maxScore = -1;
        const L = word.length;

        for (let wordIdx = 0; wordIdx < L; wordIdx++) {
            const letter = word[wordIdx];

            for (let r = 0; r < this.gridSize; r++) {
                for (let c = 0; c < this.gridSize; c++) {
                    if (grid[r][c] === letter) {
                        const directions = ['across', 'down'];
                        for (const dir of directions) {
                            const startR = dir === 'down' ? r - wordIdx : r;
                            const startC = dir === 'across' ? c - wordIdx : c;

                            if (this.isValidPlacement(grid, word, startR, startC, dir)) {
                                const score = this.calculatePlacementScore(grid, word, startR, startC, dir);
                                if (score > maxScore) {
                                    maxScore = score;
                                    bestPlacement = { r: startR, c: startC, dir };
                                }
                            }
                        }
                    }
                }
            }
        }

        return bestPlacement;
    }

    isValidPlacement(grid, word, startR, startC, dir) {
        const L = word.length;
        const dr = dir === 'down' ? 1 : 0;
        const dc = dir === 'across' ? 1 : 0;

        if (startR < 0 || startR + (dir === 'down' ? L : 1) > this.gridSize) return false;
        if (startC < 0 || startC + (dir === 'across' ? L : 1) > this.gridSize) return false;

        // Neighbor check before start
        const preR = startR - dr;
        const preC = startC - dc;
        if (preR >= 0 && preC >= 0 && grid[preR][preC] !== null) return false;

        // Neighbor check after end
        const postR = startR + dr * L;
        const postC = startC + dc * L;
        if (postR < this.gridSize && postC < this.gridSize && grid[postR][postC] !== null) return false;

        let hasIntersection = false;

        for (let i = 0; i < L; i++) {
            const r = startR + dr * i;
            const c = startC + dc * i;
            const val = grid[r][c];

            if (val !== null) {
                if (val !== word[i]) return false;
                hasIntersection = true;
            } else {
                // Perpendicular side adjacency checks to avoid parallel words touching side-by-side
                const perpDr = dir === 'across' ? 1 : 0;
                const perpDc = dir === 'down' ? 1 : 0;

                const n1R = r - perpDr;
                const n1C = c - perpDc;
                if (n1R >= 0 && n1C >= 0 && grid[n1R][n1C] !== null) return false;

                const n2R = r + perpDr;
                const n2C = c + perpDc;
                if (n2R < this.gridSize && n2C < this.gridSize && grid[n2R][n2C] !== null) return false;
            }
        }

        return hasIntersection;
    }

    calculatePlacementScore(grid, word, startR, startC, dir) {
        const L = word.length;
        const dr = dir === 'down' ? 1 : 0;
        const dc = dir === 'across' ? 1 : 0;

        let intersections = 0;
        let distFromCenter = 0;
        const center = this.gridSize / 2;

        for (let i = 0; i < L; i++) {
            const r = startR + dr * i;
            const c = startC + dc * i;
            if (grid[r][c] !== null) {
                intersections++;
            }
            distFromCenter += Math.abs(r - center) + Math.abs(c - center);
        }

        const connectivityScore = intersections * 15;
        const centerScore = 15 - (distFromCenter / L);

        return connectivityScore + centerScore;
    }
}

// Difficulty Level Parameters
const DIFFICULTY_SETTINGS = {
    easy: {
        gridSize: 9,
        maxWords: 8,
        minLen: 3,
        maxLen: 6,
        maxRarity: 0.70 // highly common words
    },
    medium: {
        gridSize: 13,
        maxWords: 12,
        minLen: 3,
        maxLen: 8,
        maxRarity: 0.88 // moderately common words
    },
    hard: {
        gridSize: 15,
        maxWords: 16,
        minLen: 4,
        maxLen: 11,
        maxRarity: 1.01 // allow all vocabulary complexity
    }
};

// Global Game Variables
let themesData = null;
let currentGrid = null;
let currentPlaced = [];
let cellsData = []; // size x size
let activeCell = { r: -1, c: -1 };
let activeDir = 'across'; // 'across' or 'down'
let activeWordCells = []; // array of { r, c }
let timerInterval = null;
let timeElapsed = 0;
let isPaused = false;
let isSolved = false;
let revealedGrid = false;
let genRetries = 0;
let gridSize = 13;

function isTouchDevice() {
    return window.matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && window.innerWidth <= 900);
}

const sound = new SoundController();
const generator = new CrosswordGenerator();

// Initialize Game elements on page load
document.addEventListener('DOMContentLoaded', async () => {
    setupSoundToggle();
    setupThemeSelector();
    setupDifficultySelector();
    setupEventHandlers();
    setupVisualViewportOverlay();
    
    // Load local themes & dictionary metadata in parallel
    try {
        const [themesRes] = await Promise.all([
            fetch('themes.json'),
            window.DefinitionManager ? window.DefinitionManager.load() : Promise.resolve()
        ]);
        themesData = await themesRes.json();
        initializeNewGame();
    } catch (e) {
        console.error("Failed to load themes or dictionary meta:", e);
    }
});

function setupSoundToggle() {
    const btn = document.getElementById('btn-sound');
    if (!btn || !window.GameSettings) return;
    const sync = (state) => {
        btn.setAttribute('aria-pressed', String(state.sound));
        const icon = btn.querySelector('.material-symbols-outlined');
        if (icon) icon.textContent = state.sound ? 'volume_up' : 'volume_off';
    };
    window.GameSettings.subscribe(sync);
    btn.addEventListener('click', () => {
        const on = window.GameSettings.toggle('sound');
        if (on) sound.playClick();
    });
}

function setupVisualViewportOverlay() {
    if (!window.visualViewport) return;
    const overlay = document.getElementById('word-input-overlay');
    const panel = overlay?.querySelector('.word-input-panel');
    if (!panel) return;
    const updatePosition = () => {
        const vv = window.visualViewport;
        const offset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
        overlay.style.paddingBottom = `${offset}px`;
    };
    window.visualViewport.addEventListener('resize', updatePosition);
    window.visualViewport.addEventListener('scroll', updatePosition);
}

// Selector settings
function setupThemeSelector() {
    const select = document.getElementById('theme-select');
    const saved = localStorage.getItem('cyber_crossword_theme');
    if (saved && Array.from(select.options).some(o => o.value === saved)) {
        select.value = saved;
    }
    
    select.addEventListener('change', () => {
        localStorage.setItem('cyber_crossword_theme', select.value);
        genRetries = 0;
        initializeNewGame();
    });
}

function setupDifficultySelector() {
    const select = document.getElementById('difficulty-select');
    const saved = localStorage.getItem('cyber_crossword_difficulty');
    if (saved && Array.from(select.options).some(o => o.value === saved)) {
        select.value = saved;
    }
    
    select.addEventListener('change', () => {
        localStorage.setItem('cyber_crossword_difficulty', select.value);
        genRetries = 0;
        initializeNewGame();
    });
}

const THEME_LABELS = {
    live_news: 'LIVE NEWS HEADLINES',
    live_trending: 'LIVE DAILY TRENDING',
    live_trivia: 'LIVE POP CULTURE TRIVIA',
    general: 'GENERAL CORE',
    pop_culture: 'POP CULTURE',
    star_trek: 'STAR TREK',
    slang: 'SLANG / DIALECT'
};

let currentInitSeq = 0;
let lastFeedMeta = { status: 'curated', sources: [], livePlaced: 0, totalPlaced: 0 };

function updateFeedBadge(text, stateClass, showRefresh = false) {
    const badge = document.getElementById('feed-status-badge');
    const refreshBtn = document.getElementById('btn-refresh-feed');
    if (badge) {
        badge.textContent = text;
        badge.className = 'feed-badge' + (stateClass ? ` ${stateClass}` : '');
    }
    if (refreshBtn) {
        refreshBtn.classList.toggle('hidden', !showRefresh);
    }
}

// Filter words cleanly by difficulty length bounds (preserving all live & curated proper nouns!)
function filterWordsByDifficulty(themeWords, difficulty) {
    const settings = DIFFICULTY_SETTINGS[difficulty] || DIFFICULTY_SETTINGS.medium;
    const words = Object.keys(themeWords);
    let filtered = [];

    for (const w of words) {
        const len = w.length;
        if (len >= settings.minLen && len <= settings.maxLen) {
            filtered.push({ word: w, def: themeWords[w] });
        }
    }

    if (filtered.length < 12) {
        filtered = words.map(w => ({ word: w, def: themeWords[w] }));
    }

    const result = {};
    filtered.forEach(item => {
        result[item.word] = item.def;
    });
    return result;
}

// Set up UI listeners
function setupEventHandlers() {
    document.getElementById('btn-new-game').addEventListener('click', () => {
        sound.playClick();
        genRetries = 0;
        initializeNewGame();
    });

    const refreshFeedBtn = document.getElementById('btn-refresh-feed');
    if (refreshFeedBtn) {
        refreshFeedBtn.addEventListener('click', () => {
            sound.playClick();
            genRetries = 0;
            initializeNewGame({ forceRefresh: true });
        });
    }
    
    document.getElementById('btn-pause').addEventListener('click', togglePause);
    document.getElementById('btn-resume').addEventListener('click', togglePause);
    
    // Toolbar Actions
    document.getElementById('btn-check-letter').addEventListener('click', () => checkSolveState('letter'));
    document.getElementById('btn-check-word').addEventListener('click', () => checkSolveState('word'));
    document.getElementById('btn-check-grid').addEventListener('click', () => checkSolveState('grid'));
    
    document.getElementById('btn-reveal-letter').addEventListener('click', () => revealState('letter'));
    document.getElementById('btn-reveal-word').addEventListener('click', () => revealState('word'));
    document.getElementById('btn-reveal-grid').addEventListener('click', () => revealState('grid'));
    
    document.getElementById('btn-reset').addEventListener('click', resetBoardInputs);
    
    // Modals
    const helpModal = document.getElementById('modal-help');
    document.getElementById('btn-help-trigger').addEventListener('click', () => {
        sound.playClick();
        helpModal.showModal();
    });
    document.getElementById('btn-close-help').addEventListener('click', () => {
        sound.playClick();
        helpModal.close();
    });
    
    // Modal Light Dismiss Fallbacks (Safari compatibility)
    [helpModal, document.getElementById('modal-victory')].forEach(modal => {
        if (window.attachDialogLightDismiss) {
            window.attachDialogLightDismiss(modal);
        }
    });

    // Win Modal Action
    document.getElementById('btn-win-new-game').addEventListener('click', () => {
        sound.playClick();
        document.getElementById('modal-victory').close();
        genRetries = 0;
        initializeNewGame();
    });

    // ---- Word-Input Overlay setup ----
    const hiddenInput = document.getElementById('hidden-input');
    if (hiddenInput) {
        hiddenInput.value = " ";
        hiddenInput.addEventListener('keydown', handleKeyboardControlKeys);
        hiddenInput.addEventListener('input', handleMobileTextAndBackspace);
    }

    // Close overlay via X button
    document.getElementById('btn-close-overlay').addEventListener('click', () => {
        closeWordOverlay();
    });

    // Close overlay when tapping the dark backdrop (not the panel itself)
    document.getElementById('word-input-overlay').addEventListener('click', (e) => {
        if (e.target === document.getElementById('word-input-overlay')) {
            closeWordOverlay();
        }
    });

    // Clicking a letter box in the overlay moves the cursor to that cell
    document.getElementById('word-input-boxes').addEventListener('click', (e) => {
        const box = e.target.closest('.word-input-box');
        if (!box) return;
        const idx = parseInt(box.dataset.index, 10);
        if (!isNaN(idx) && activeWordCells[idx]) {
            selectCell(activeWordCells[idx].r, activeWordCells[idx].c, { openOverlay: true });
        }
    });

    // Desktop: direct keydown on the page (when overlay is NOT open)
    document.addEventListener('keydown', (e) => {
        const overlay = document.getElementById('word-input-overlay');
        if (!overlay.classList.contains('hidden')) return;
        if (document.getElementById('modal-help').open || document.getElementById('modal-victory').open) return;
        handleKeyboardControlKeys(e);
        handleDesktopKey(e);
    });
}

// Generate and setup game states (supports hybrid live API + curated offline glue!)
async function initializeNewGame(options = {}) {
    if (!themesData) return;
    const seq = ++currentInitSeq;

    const themeSelect = document.getElementById('theme-select');
    const selectedTheme = themeSelect.value;
    const isLive = Boolean(window.LiveClueEngine && window.LiveClueEngine.isLiveTheme(selectedTheme));
    const themeName = isLive || themesData[selectedTheme] ? selectedTheme : 'general';
    if (themeSelect.value !== themeName) themeSelect.value = themeName;
    const difficultyName = document.getElementById('difficulty-select').value;

    const settings = DIFFICULTY_SETTINGS[difficultyName] || DIFFICULTY_SETTINGS.medium;
    const effectiveGridSize = genRetries >= 2 ? Math.max(settings.gridSize, 13) : settings.gridSize;
    gridSize = effectiveGridSize;

    const glueBank = filterWordsByDifficulty(themesData.general || {}, difficultyName);
    let primaryWords = {};
    let liveWordSet = new Set();
    let feedStatus = 'curated';
    let feedSources = [];

    if (isLive) {
        updateFeedBadge('SYNCING FEED...', 'is-loading', true);
        const liveRes = await window.LiveClueEngine.fetchTheme(themeName, { forceRefresh: Boolean(options.forceRefresh) });
        if (seq !== currentInitSeq) return; // Stale request superseded by another theme change

        if (liveRes.status !== 'offline' && Object.keys(liveRes.words).length >= 4) {
            primaryWords = filterWordsByDifficulty(liveRes.words, difficultyName);
            // If difficulty length filter was too strict for live words, include all live words that fit the grid!
            if (Object.keys(primaryWords).length < 6) {
                primaryWords = {};
                for (const [w, val] of Object.entries(liveRes.words)) {
                    if (w.length <= effectiveGridSize) primaryWords[w] = val;
                }
            }
            liveWordSet = new Set(Object.keys(primaryWords));
            feedStatus = liveRes.status;
            feedSources = liveRes.sources || [];
        } else {
            // Seamless offline fallback to curated pop_culture + general bank
            primaryWords = filterWordsByDifficulty(themesData.pop_culture || themesData.general || {}, difficultyName);
            feedStatus = 'offline';
        }
    } else {
        const rawThemeWords = themesData[themeName] || themesData.general || {};
        primaryWords = genRetries >= 2 ? rawThemeWords : filterWordsByDifficulty(rawThemeWords, difficultyName);
        feedStatus = 'curated';
    }

    // Build blended hybrid pool: primary theme/live words override glue on collisions
    const blendedPool = { ...glueBank, ...primaryWords };
    const primarySet = new Set(Object.keys(primaryWords));

    let result = generator.generate(blendedPool, effectiveGridSize, settings.maxWords, {
        primarySet,
        liveSet: liveWordSet
    });

    if (!result) {
        if (genRetries < 3) {
            genRetries++;
            console.warn(`Failed to generate (attempt ${genRetries}), retrying with relaxed bounds...`);
            setTimeout(() => initializeNewGame(options), 25);
            return;
        }
        genRetries = 0;
        const fallbackPool = { ...(themesData.general || {}), ...primaryWords };
        result = generator.generate(fallbackPool, 13, 10, { primarySet, liveSet: liveWordSet });
        if (!result) return;
        gridSize = 13;
    } else {
        genRetries = 0;
    }

    currentGrid = result.grid;
    currentPlaced = result.placed;

    // Structure cells and compute numbers
    const processed = setupGridAndClues(currentGrid, currentPlaced);
    cellsData = processed.cells;
    currentPlaced = processed.wordsWithNumbers;

    // Update feed status badge cleanly
    const livePlacedCount = currentPlaced.filter(w => w.isLive).length;
    lastFeedMeta = {
        theme: themeName,
        status: feedStatus,
        sources: feedSources,
        livePlaced: livePlacedCount,
        totalPlaced: currentPlaced.length
    };

    if (isLive) {
        if (feedStatus === 'live' || feedStatus === 'cached') {
            const srcStr = feedSources.slice(0, 2).join(' / ') || 'LIVE FEED';
            const prefix = feedStatus === 'live' ? '● LIVE' : '● TODAY';
            updateFeedBadge(`${prefix}: ${srcStr}`, feedStatus === 'live' ? 'is-live' : 'is-cached', true);
        } else {
            updateFeedBadge('OFFLINE FALLBACK', 'is-offline', true);
        }
    } else {
        updateFeedBadge('CURATED BANK', '', false);
    }

    // Reset status
    timeElapsed = 0;
    isPaused = false;
    isSolved = false;
    revealedGrid = false;
    activeCell = { r: -1, c: -1 };
    activeDir = 'across';
    activeWordCells = [];

    document.getElementById('pause-screen').classList.add('hidden');
    document.getElementById('btn-pause').querySelector('.pause-icon').classList.remove('hidden');
    document.getElementById('btn-pause').querySelector('.play-icon').classList.add('hidden');
    closeWordOverlay();

    // Build DOM Grid and Clue Columns
    renderGridBoard();
    renderCluesList();
    updateActiveClueBar();
    
    // Start Timer
    clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 1000);
    updateTimerDisplay();

    // Focus first playable cell (without opening mobile overlay)
    focusFirstCell();
}

function focusFirstCell() {
    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            if (cellsData[r][c] !== null) {
                selectCell(r, c);
                return;
            }
        }
    }
}

// Scan grid top-down to map numbers and assign clues
function setupGridAndClues(grid, placedWords) {
    const size = grid.length;
    const cells = Array(size).fill(null).map((_, r) => {
        return Array(size).fill(null).map((_, c) => {
            if (grid[r][c] === null) return null;
            return {
                r,
                c,
                letter: grid[r][c],
                input: '',
                number: null,
                acrossWord: null,
                downWord: null,
                state: ''
            };
        });
    });

    let currentNumber = 1;
    const wordsWithNumbers = [];

    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (cells[r][c] === null) continue;

            const startsAcross = (c === 0 || cells[r][c - 1] === null) && (c + 1 < size && cells[r][c + 1] !== null);
            const startsDown = (r === 0 || cells[r - 1][c] === null) && (r + 1 < size && cells[r + 1][c] !== null);

            if (startsAcross || startsDown) {
                cells[r][c].number = currentNumber;

                if (startsAcross) {
                    const wordObj = placedWords.find(w => w.r === r && w.c === c && w.dir === 'across');
                    if (wordObj) {
                        wordObj.number = currentNumber;
                        wordsWithNumbers.push(wordObj);
                        for (let col = c; col < size && cells[r][col] !== null; col++) {
                            cells[r][col].acrossWord = wordObj;
                        }
                    }
                }

                if (startsDown) {
                    const wordObj = placedWords.find(w => w.r === r && w.c === c && w.dir === 'down');
                    if (wordObj) {
                        wordObj.number = currentNumber;
                        wordsWithNumbers.push(wordObj);
                        for (let row = r; row < size && cells[row][c] !== null; row++) {
                            cells[row][c].downWord = wordObj;
                        }
                    }
                }

                currentNumber++;
            }
        }
    }

    return { cells, wordsWithNumbers };
}

// DOM Rendering: Board
function renderGridBoard() {
    const board = document.getElementById('crossword-grid');
    board.innerHTML = '';
    
    // Set custom grid template columns dynamically
    board.style.gridTemplateColumns = `repeat(${gridSize}, 1fr)`;
    board.style.gridTemplateRows = `repeat(${gridSize}, 1fr)`;

    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            const cell = cellsData[r][c];
            const div = document.createElement('div');
            div.className = 'grid-cell';
            div.dataset.row = r;
            div.dataset.col = c;
            
            if (cell === null) {
                div.classList.add('block');
            } else {
                div.classList.add('playable');
                div.tabIndex = 0;
                
                // Set cell number if starting a word
                if (cell.number) {
                    const numSpan = document.createElement('span');
                    numSpan.className = 'cell-number';
                    numSpan.innerText = cell.number;
                    div.appendChild(numSpan);
                }

                // Add letter text wrapper
                const textSpan = document.createElement('span');
                textSpan.className = 'cell-input';
                textSpan.innerText = cell.input || '';
                div.appendChild(textSpan);

                // Setup Click Listener
                div.addEventListener('click', () => {
                    sound.playClick();
                    const wantOverlay = isTouchDevice();
                    if (activeCell.r === r && activeCell.c === c) {
                        toggleActiveDirection();
                        if (wantOverlay) openWordOverlay(true);
                    } else {
                        selectCell(r, c, { openOverlay: wantOverlay });
                    }
                });
            }

            board.appendChild(div);
        }
    }
}

// DOM Rendering: Clue Columns
function renderCluesList() {
    const acrossList = document.getElementById('clues-across');
    const downList = document.getElementById('clues-down');
    
    acrossList.innerHTML = '';
    downList.innerHTML = '';

    // Sort placed words by number
    const sorted = [...currentPlaced].sort((a, b) => a.number - b.number);

    sorted.forEach(word => {
        const li = document.createElement('li');
        li.dataset.number = word.number;
        li.dataset.dir = word.dir;
        li.id = `clue-${word.number}-${word.dir}`;
        
        const strong = document.createElement('strong');
        strong.textContent = word.number;
        li.appendChild(strong);
        li.appendChild(document.createTextNode(' '));
        if (word.isLive) {
            const liveTag = document.createElement('span');
            liveTag.className = 'clue-live-tag';
            liveTag.textContent = 'LIVE';
            li.appendChild(liveTag);
        }
        const span = document.createElement('span');
        span.textContent = word.def;
        li.appendChild(span);
        
        // Listeners for clue list selections
        li.addEventListener('click', () => {
            sound.playClick();
            activeDir = word.dir;
            selectCell(word.r, word.c, { openOverlay: isTouchDevice() });
        });

        if (word.dir === 'across') {
            acrossList.appendChild(li);
        } else {
            downList.appendChild(li);
        }
    });

    updateCluesCompletion();
}

// Select cell and calculate highlight sets
function selectCell(r, c, options = {}) {
    if (r < 0 || r >= gridSize || c < 0 || c >= gridSize) return;
    const cell = cellsData[r][c];
    if (cell === null) return;

    activeCell = { r, c };
    
    // Resolve active direction: if cell doesn't belong to current direction, switch it
    if (activeDir === 'across' && !cell.acrossWord) {
        activeDir = 'down';
    } else if (activeDir === 'down' && !cell.downWord) {
        activeDir = 'across';
    }

    calculateActiveWordCells();
    updateHighlightDOM();
    updateActiveClueBar();

    if (options.openOverlay) {
        openWordOverlay(Boolean(options.syncFocus !== false));
    } else {
        syncOverlayBoxes();
    }
}

// Switch direction on click or toggle trigger
function toggleActiveDirection() {
    if (activeCell.r === -1 || activeCell.c === -1) return;
    const cell = cellsData[activeCell.r][activeCell.c];
    if (!cell) return;

    if (activeDir === 'across') {
        if (cell.downWord) activeDir = 'down';
    } else {
        if (cell.acrossWord) activeDir = 'across';
    }

    calculateActiveWordCells();
    updateHighlightDOM();
    updateActiveClueBar();
}

// Figure out what cells belong to the active word
function calculateActiveWordCells() {
    activeWordCells = [];
    if (activeCell.r === -1 || activeCell.c === -1) return;

    const cell = cellsData[activeCell.r][activeCell.c];
    if (!cell) return;

    const word = activeDir === 'across' ? cell.acrossWord : cell.downWord;
    if (!word) return;

    const dr = word.dir === 'down' ? 1 : 0;
    const dc = word.dir === 'across' ? 1 : 0;

    for (let i = 0; i < word.word.length; i++) {
        activeWordCells.push({
            r: word.r + dr * i,
            c: word.c + dc * i
        });
    }
}

// Redraw Highlights
function updateHighlightDOM() {
    document.querySelectorAll('.grid-cell.playable').forEach(div => {
        div.classList.remove('highlight-word', 'highlight-active');
        const r = parseInt(div.dataset.row);
        const c = parseInt(div.dataset.col);

        if (r === activeCell.r && c === activeCell.c) {
            div.classList.add('highlight-active');
        } else if (activeWordCells.some(cell => cell.r === r && cell.c === c)) {
            div.classList.add('highlight-word');
        }
    });

    // Highlight Clues lists
    document.querySelectorAll('.clue-list li').forEach(li => li.classList.remove('active'));
    
    if (activeCell.r !== -1) {
        const cell = cellsData[activeCell.r][activeCell.c];
        const activeWord = activeDir === 'across' ? cell.acrossWord : cell.downWord;
        if (activeWord) {
            const li = document.getElementById(`clue-${activeWord.number}-${activeWord.dir}`);
            if (li) {
                li.classList.add('active');
                li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
        }
    }
}

// Set text at clue bar
function updateActiveClueBar() {
    const label = document.getElementById('active-clue-label');
    const text = document.getElementById('active-clue-text');

    if (activeCell.r === -1 || activeCell.c === -1) {
        label.innerText = "STANDBY";
        text.innerText = "Select a data cell to initialize solving sequence.";
        return;
    }

    const cell = cellsData[activeCell.r][activeCell.c];
    const word = activeDir === 'across' ? cell.acrossWord : cell.downWord;

    if (word) {
        label.innerText = `${word.number}-${word.dir.toUpperCase()}`;
        text.innerText = word.def;
    } else {
        label.innerText = "STANDBY";
        text.innerText = "Select a cell to initialize solving sequence.";
    }
}

// Timer Functions
function updateTimer() {
    if (isPaused || isSolved) return;
    timeElapsed++;
    updateTimerDisplay();
}

function updateTimerDisplay() {
    const m = Math.floor(timeElapsed / 60).toString().padStart(2, '0');
    const s = (timeElapsed % 60).toString().padStart(2, '0');
    document.getElementById('timer-display').innerText = `${m}:${s}`;
}

function togglePause() {
    sound.playClick();
    isPaused = !isPaused;
    
    const pauseScreen = document.getElementById('pause-screen');
    const pauseBtn = document.getElementById('btn-pause');
    
    if (isPaused) {
        closeWordOverlay();
        pauseScreen.classList.remove('hidden');
        pauseBtn.querySelector('.pause-icon').classList.add('hidden');
        pauseBtn.querySelector('.play-icon').classList.remove('hidden');
    } else {
        pauseScreen.classList.add('hidden');
        pauseBtn.querySelector('.pause-icon').classList.remove('hidden');
        pauseBtn.querySelector('.play-icon').classList.add('hidden');
    }
}

// ---- Word-Input Overlay helpers (touch devices only) ----

function openWordOverlay(focusSync = false) {
    if (activeCell.r === -1 || activeCell.c === -1) return;
    if (isPaused || isSolved) return;

    const cell = cellsData[activeCell.r][activeCell.c];
    if (!cell) return;
    const word = activeDir === 'across' ? cell.acrossWord : cell.downWord;
    if (!word) return;

    document.getElementById('overlay-clue-label').innerText =
        `${word.number}-${word.dir.toUpperCase()}`;
    document.getElementById('overlay-clue-text').innerText = word.def;

    renderOverlayBoxes(word);
    document.getElementById('word-input-overlay').classList.remove('hidden');

    const hiddenInput = document.getElementById('hidden-input');
    if (hiddenInput) {
        hiddenInput.value = " ";
        // Synchronous focus preserves user-gesture requirement for iOS Safari keyboard
        if (focusSync) {
            hiddenInput.focus({ preventScroll: true });
        }
    }
}

function closeWordOverlay() {
    const overlay = document.getElementById('word-input-overlay');
    if (overlay) overlay.classList.add('hidden');
    const hiddenInput = document.getElementById('hidden-input');
    if (hiddenInput) hiddenInput.blur();
}

function renderOverlayBoxes(word) {
    const container = document.getElementById('word-input-boxes');
    container.innerHTML = '';

    const dr = word.dir === 'down' ? 1 : 0;
    const dc = word.dir === 'across' ? 1 : 0;
    const len = word.word.length;

    container.classList.toggle('compact', len > 9);

    for (let i = 0; i < len; i++) {
        const r = word.r + dr * i;
        const c = word.c + dc * i;
        const cellData = cellsData[r][c];

        const box = document.createElement('div');
        box.className = 'word-input-box';
        box.dataset.index = i;
        box.dataset.row = r;
        box.dataset.col = c;

        const letter = cellData ? cellData.input : '';
        box.innerText = letter;

        if (letter) box.classList.add('prefilled');
        if (cellData && cellData.state) box.classList.add(cellData.state);

        if (r === activeCell.r && c === activeCell.c) {
            box.classList.add('cursor-box');
        }

        container.appendChild(box);
    }
}

// Sync overlay boxes AND clue bar after any letter entry, cursor move, or direction toggle
function syncOverlayBoxes() {
    const overlay = document.getElementById('word-input-overlay');
    if (!overlay || overlay.classList.contains('hidden')) return;
    const cell = cellsData[activeCell.r]?.[activeCell.c];
    if (!cell) return;
    const word = activeDir === 'across' ? cell.acrossWord : cell.downWord;
    if (word) {
        document.getElementById('overlay-clue-label').innerText =
            `${word.number}-${word.dir.toUpperCase()}`;
        document.getElementById('overlay-clue-text').innerText = word.def;
        renderOverlayBoxes(word);
    }
}

// ---- Keyboard handlers ----

// Arrow keys, Tab, Space/Enter — shared by hidden-input keydown and desktop keydown
function handleKeyboardControlKeys(e) {
    if (isPaused || isSolved) return;
    if (activeCell.r === -1 || activeCell.c === -1) return;
    if (document.getElementById('modal-help').open || document.getElementById('modal-victory').open) return;

    if (e.key === 'ArrowRight') {
        e.preventDefault(); moveCursor(0, 1);
    } else if (e.key === 'ArrowLeft') {
        e.preventDefault(); moveCursor(0, -1);
    } else if (e.key === 'ArrowDown') {
        e.preventDefault(); moveCursor(1, 0);
    } else if (e.key === 'ArrowUp') {
        e.preventDefault(); moveCursor(-1, 0);
    } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault(); toggleActiveDirection(); syncOverlayBoxes();
    } else if (e.key === 'Tab') {
        e.preventDefault(); navigateClues(e.shiftKey ? -1 : 1);
    } else if (e.key === 'Escape') {
        closeWordOverlay();
    }
}

// Desktop direct-typing handler (never intercepts Ctrl/Cmd/Alt shortcuts)
function handleDesktopKey(e) {
    if (isPaused || isSolved) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (activeCell.r === -1 || activeCell.c === -1) return;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;

    const r = activeCell.r;
    const c = activeCell.c;
    const cell = cellsData[r][c];
    if (!cell) return;

    if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        const char = e.key.toUpperCase();
        const cellEl = document.querySelector(`.grid-cell[data-row="${r}"][data-col="${c}"]`);
        cell.input = char;
        cell.state = '';
        cellEl.classList.remove('correct', 'error', 'revealed');
        cellEl.querySelector('.cell-input').innerText = char;
        sound.playClick();
        moveCursorInActiveWord(1);
        updateCluesCompletion();
        checkCompletion();
    } else if (e.key === 'Backspace') {
        e.preventDefault();
        const cellEl = document.querySelector(`.grid-cell[data-row="${r}"][data-col="${c}"]`);
        if (cell.input) {
            cell.input = '';
            cell.state = '';
            cellEl.classList.remove('correct', 'error', 'revealed');
            cellEl.querySelector('.cell-input').innerText = '';
            updateCluesCompletion();
        } else {
            moveCursorInActiveWord(-1);
        }
    }
}

// Mobile virtual keyboard — space-buffer trick via the hidden-input input event
function handleMobileTextAndBackspace(e) {
    if (isPaused || isSolved) return;
    if (activeCell.r === -1 || activeCell.c === -1) return;

    const hiddenInput = document.getElementById('hidden-input');
    if (!hiddenInput) return;

    const val = hiddenInput.value;
    const r = activeCell.r;
    const c = activeCell.c;
    const cell = cellsData[r][c];

    if (val.length > 1) {
        const char = val.charAt(val.length - 1).toUpperCase();
        if (/^[A-Z]$/.test(char)) {
            const cellEl = document.querySelector(`.grid-cell[data-row="${r}"][data-col="${c}"]`);
            cell.input = char;
            cell.state = '';
            cellEl.classList.remove('correct', 'error', 'revealed');
            cellEl.querySelector('.cell-input').innerText = char;
            sound.playClick();
            moveCursorInActiveWord(1);
            updateCluesCompletion();
            checkCompletion();
        }
        hiddenInput.value = " ";
        syncOverlayBoxes();
    } else if (val.length === 0) {
        const cellEl = document.querySelector(`.grid-cell[data-row="${r}"][data-col="${c}"]`);
        if (cell.input) {
            cell.input = '';
            cell.state = '';
            cellEl.classList.remove('correct', 'error', 'revealed');
            cellEl.querySelector('.cell-input').innerText = '';
            updateCluesCompletion();
        } else {
            moveCursorInActiveWord(-1);
        }
        hiddenInput.value = " ";
        syncOverlayBoxes();
    }
}

// Move cursor inside active word bounds
function moveCursorInActiveWord(delta) {
    if (activeWordCells.length === 0) return;
    
    const currentIndex = activeWordCells.findIndex(cell => cell.r === activeCell.r && cell.c === activeCell.c);
    if (currentIndex === -1) return;

    let nextIndex = currentIndex + delta;
    if (nextIndex >= 0 && nextIndex < activeWordCells.length) {
        selectCell(activeWordCells[nextIndex].r, activeWordCells[nextIndex].c);
    }
}

// Free navigation with arrow keys (finds next playable cell in that direction)
function moveCursor(dr, dc) {
    let currR = activeCell.r + dr;
    let currC = activeCell.c + dc;

    // Scan in direction for playable cell
    while (currR >= 0 && currR < gridSize && currC >= 0 && currC < gridSize) {
        if (cellsData[currR][currC] !== null) {
            selectCell(currR, currC);
            return;
        }
        currR += dr;
        currC += dc;
    }
}

// Tab / Shift-Tab cycle clues
function navigateClues(direction) {
    if (currentPlaced.length === 0) return;

    // Get combined list of all clues sorted by number
    const list = [...currentPlaced].sort((a, b) => a.number - b.number);
    
    // Find active word
    const activeWordCellObj = cellsData[activeCell.r][activeCell.c];
    const activeWord = activeDir === 'across' ? activeWordCellObj.acrossWord : activeWordCellObj.downWord;

    if (!activeWord) return;

    const index = list.findIndex(w => w.number === activeWord.number && w.dir === activeWord.dir);
    if (index === -1) return;

    let nextIndex = index + direction;
    if (nextIndex >= list.length) nextIndex = 0;
    if (nextIndex < 0) nextIndex = list.length - 1;

    const nextWord = list[nextIndex];
    activeDir = nextWord.dir;
    selectCell(nextWord.r, nextWord.c);
}

// Crossed clues solved styling
function updateCluesCompletion() {
    currentPlaced.forEach(word => {
        const li = document.getElementById(`clue-${word.number}-${word.dir}`);
        if (!li) return;

        let completed = true;
        const dr = word.dir === 'down' ? 1 : 0;
        const dc = word.dir === 'across' ? 1 : 0;

        for (let i = 0; i < word.word.length; i++) {
            const r = word.r + dr * i;
            const c = word.c + dc * i;
            if (!cellsData[r][c] || cellsData[r][c].input.toUpperCase() !== cellsData[r][c].letter.toUpperCase()) {
                completed = false;
                break;
            }
        }

        if (completed) {
            li.classList.add('completed');
        } else {
            li.classList.remove('completed');
        }
    });
}

// Verification Utilities
function checkSolveState(scope) {
    sound.init();
    let hasError = false;
    let checkedCount = 0;

    const processCell = (cell) => {
        if (!cell || !cell.input) return;
        checkedCount++;
        const cellEl = document.querySelector(`.grid-cell[data-row="${cell.r}"][data-col="${cell.c}"]`);
        
        if (cell.input.toUpperCase() === cell.letter.toUpperCase()) {
            cell.state = 'correct';
            cellEl.classList.add('correct');
            cellEl.classList.remove('error');
        } else {
            cell.state = 'error';
            cellEl.classList.add('error');
            cellEl.classList.remove('correct');
            hasError = true;
        }
    };

    if (scope === 'letter') {
        if (activeCell.r === -1 || activeCell.c === -1) return;
        const cell = cellsData[activeCell.r]?.[activeCell.c];
        processCell(cell);
    } else if (scope === 'word') {
        activeWordCells.forEach(coords => {
            processCell(cellsData[coords.r]?.[coords.c]);
        });
    } else if (scope === 'grid') {
        for (let r = 0; r < gridSize; r++) {
            for (let c = 0; c < gridSize; c++) {
                processCell(cellsData[r][c]);
            }
        }
    }

    if (checkedCount > 0) {
        if (hasError) {
            sound.playError();
            window.GameSettings?.vibrate(40);
        } else {
            sound.playWordCorrect();
        }
    }
}

// Reveal Utilities
function revealState(scope) {
    sound.init();

    const revealCell = (cell) => {
        if (!cell) return;
        cell.input = cell.letter;
        cell.state = 'revealed';
        
        const cellEl = document.querySelector(`.grid-cell[data-row="${cell.r}"][data-col="${cell.c}"]`);
        cellEl.classList.remove('error', 'correct');
        cellEl.classList.add('revealed');
        cellEl.querySelector('.cell-input').innerText = cell.letter;
    };

    if (scope === 'letter') {
        if (activeCell.r === -1 || activeCell.c === -1) return;
        const cell = cellsData[activeCell.r]?.[activeCell.c];
        revealCell(cell);
    } else if (scope === 'word') {
        activeWordCells.forEach(coords => {
            revealCell(cellsData[coords.r]?.[coords.c]);
        });
    } else if (scope === 'grid') {
        revealedGrid = true;
        for (let r = 0; r < gridSize; r++) {
            for (let c = 0; c < gridSize; c++) {
                revealCell(cellsData[r][c]);
            }
        }
    }

    updateCluesCompletion();
    syncOverlayBoxes();
    sound.playWordCorrect();
    if (scope !== 'grid') {
        checkCompletion();
    } else {
        clearInterval(timerInterval);
        closeWordOverlay();
        isSolved = true;
        window.showNeuroToast?.('GRID REVEALED', 'Start a new run to earn XP', 3000);
    }
}

// Reset inputs
function resetBoardInputs() {
    sound.playClick();
    revealedGrid = false;
    isSolved = false;
    
    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            const cell = cellsData[r][c];
            if (cell) {
                cell.input = '';
                cell.state = '';
                const cellEl = document.querySelector(`.grid-cell[data-row="${r}"][data-col="${c}"]`);
                cellEl.classList.remove('correct', 'error', 'revealed');
                cellEl.querySelector('.cell-input').innerText = '';
            }
        }
    }
    updateCluesCompletion();
    if (activeCell.r !== -1) {
        selectCell(activeCell.r, activeCell.c);
    }
}

// Success Win checks
function checkCompletion() {
    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            const cell = cellsData[r][c];
            if (cell) {
                if (cell.input.toUpperCase() !== cell.letter.toUpperCase()) {
                    return; // not solved yet
                }
            }
        }
    }

    if (isSolved) return;
    isSolved = true;
    clearInterval(timerInterval);
    closeWordOverlay();
    sound.playSuccess();
    window.GameSettings?.vibrate([40, 30, 60]);

    const difficultyName = document.getElementById('difficulty-select').value;
    if (!revealedGrid && window.GlobalScore) {
        const xp = difficultyName === 'hard' ? 350 : difficultyName === 'medium' ? 200 : 100;
        window.GlobalScore.add(xp);
    }

    const m = Math.floor(timeElapsed / 60).toString().padStart(2, '0');
    const s = (timeElapsed % 60).toString().padStart(2, '0');
    document.getElementById('win-time-display').innerText = `${m}:${s}`;
    
    const themeName = document.getElementById('theme-select').value;
    document.getElementById('win-theme-display').innerText = THEME_LABELS[themeName] || themeName.toUpperCase().replace(/_/g, ' ');
    document.getElementById('win-difficulty-display').innerText = difficultyName.toUpperCase();

    setTimeout(() => {
        document.getElementById('modal-victory').showModal();
    }, 650);
}

window.__crosswordDebug = () => ({
    gridSize,
    feedMeta: lastFeedMeta,
    placedCount: currentPlaced.length,
    liveCount: currentPlaced.filter(w => w.isLive).length,
    sampleClues: currentPlaced.slice(0, 6).map(w => ({ word: w.word, clue: w.def, isLive: w.isLive }))
});
