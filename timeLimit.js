// timeLimit.js — Digital Wellbeing & Play Tracking for NEURO_HUB
(function () {
    const STORAGE_KEY_USAGE = 'neuro_hub_daily_usage';
    const SETTINGS_KEY = 'neuro_hub_responsible_settings';
    const ALL_TIME_PLAYS_KEY = 'neuro_hub_all_time_plays';
    const LAST_PLAYED_KEY = 'neuro_hub_last_played';

    function getTodayString() {
        return new Date().toDateString();
    }

    function safeGetItem(key) {
        try {
            return localStorage.getItem(key);
        } catch (e) {
            return null;
        }
    }

    function safeSetItem(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (e) {}
    }

    function getSettings() {
        try {
            const stored = safeGetItem(SETTINGS_KEY);
            return stored
                ? { enabled: false, globalMinutes: 60, perGameMinutes: 0, maxPlaysPerGame: 0, cutoffTime: '', ...JSON.parse(stored) }
                : { enabled: false, globalMinutes: 60, perGameMinutes: 0, maxPlaysPerGame: 0, cutoffTime: '' };
        } catch (e) {
            return { enabled: false, globalMinutes: 60, perGameMinutes: 0, maxPlaysPerGame: 0, cutoffTime: '' };
        }
    }

    function getUsage() {
        const today = getTodayString();
        try {
            const stored = safeGetItem(STORAGE_KEY_USAGE);
            if (stored) {
                const parsed = JSON.parse(stored);
                if (parsed && parsed.date === today) {
                    return {
                        date: today,
                        globalSeconds: parsed.globalSeconds || 0,
                        gameSeconds: parsed.gameSeconds || {},
                        playCounts: parsed.playCounts || {}
                    };
                }
            }
        } catch (e) {}
        return { date: today, globalSeconds: 0, gameSeconds: {}, playCounts: {} };
    }

    function saveUsage(usage) {
        safeSetItem(STORAGE_KEY_USAGE, JSON.stringify(usage));
    }

    // Declare path at module scope so showBlockOverlay never throws ReferenceError
    const path = window.location.pathname || '';
    let currentGame = 'hub';
    const gameMeta = document.querySelector('meta[name="game-id"]');
    if (gameMeta && gameMeta.content) {
        currentGame = gameMeta.content;
    } else if (path.includes('cryptograms')) {
        currentGame = 'cryptograms';
    } else if (path.includes('anxiety3') && path.includes('dyslexia.html')) {
        currentGame = 'dyslexia';
    } else if (path.includes('anxiety3') && path.includes('discalculia.html')) {
        currentGame = 'discalculia';
    } else if (path.includes('anxiety3')) {
        currentGame = 'anxiety';
    } else if (path.includes('hexenergy')) {
        currentGame = 'hexenergy';
    } else if (path.includes('wordle')) {
        currentGame = 'wordle';
    } else if (path.includes('bejewelled')) {
        currentGame = 'bejewelled';
    } else if (path.includes('lexicondrop')) {
        currentGame = 'lexicondrop';
    } else if (path.includes('lightsout')) {
        currentGame = 'lightsout';
    } else if (path.includes('synapseflow')) {
        currentGame = 'synapseflow';
    } else if (path.includes('clusterpurge')) {
        currentGame = 'clusterpurge';
    } else if (path.includes('signalmerge')) {
        currentGame = 'signalmerge';
    } else if (path.includes('memorypulse')) {
        currentGame = 'memorypulse';
    } else if (path.includes('pixeldecode')) {
        currentGame = 'pixeldecode';
    } else if (path.includes('minesweeperzen')) {
        currentGame = 'minesweeperzen';
    } else if (path.includes('spellingbee')) {
        currentGame = 'spellingbee';
    } else if (path.includes('tetris')) {
        currentGame = 'tetris';
    } else if (path.includes('geopuzzle')) {
        currentGame = 'geosnap';
    } else if (path.includes('crossword')) {
        currentGame = 'crossword';
    } else if (path.includes('arrowflow')) {
        currentGame = 'arrowflow';
    } else if (path.includes('neonbreaker')) {
        currentGame = 'neonbreaker';
    } else if (path.includes('starvector')) {
        currentGame = 'starvector';
    } else if (path.includes('orbpop')) {
        currentGame = 'orbpop';
    } else if (path.includes('prismdrop')) {
        currentGame = 'prismdrop';
    } else if (path.includes('dontknowsquat')) {
        currentGame = 'dontknowsquat';
    } else if (path.includes('untangle')) {
        currentGame = 'untangle';
    } else if (path.includes('blackbox')) {
        currentGame = 'blackbox';
    } else if (path.includes('ricochet')) {
        currentGame = 'ricochet';
    } else if (path.includes('samegame')) {
        currentGame = 'samegame';
    } else if (path.includes('codebreaker')) {
        currentGame = 'codebreaker';
    } else if (path.includes('galaxies')) {
        currentGame = 'galaxies';
    }

    // Expose live usage snapshot for the Hub dashboard & Wellbeing dialog
    window.WellbeingStats = {
        getTodayUsage: () => getUsage(),
        getCurrentGame: () => currentGame
    };

    let usage = getUsage();

    // Always track play counts & last played (even when Digital Wellbeing lockouts are disabled)
    if (currentGame !== 'hub') {
        const sessionPlayKey = `played_${currentGame}_${getTodayString()}`;
        let alreadyCounted = false;
        try {
            alreadyCounted = Boolean(sessionStorage.getItem(sessionPlayKey));
        } catch (e) {}

        if (!alreadyCounted) {
            usage.playCounts[currentGame] = (usage.playCounts[currentGame] || 0) + 1;
            saveUsage(usage);

            try {
                const storedAllTime = safeGetItem(ALL_TIME_PLAYS_KEY);
                const allTimePlays = storedAllTime ? JSON.parse(storedAllTime) : {};
                allTimePlays[currentGame] = (allTimePlays[currentGame] || 0) + 1;
                safeSetItem(ALL_TIME_PLAYS_KEY, JSON.stringify(allTimePlays));
            } catch (e) {
                console.error('Failed to update all-time play counts:', e);
            }

            try {
                sessionStorage.setItem(sessionPlayKey, 'true');
            } catch (e) {}
        }

        safeSetItem(LAST_PLAYED_KEY, currentGame);
    }

    let settings = getSettings();
    let overlay = null;

    function showBlockOverlay(reasonMessage) {
        if (overlay) return;
        overlay = document.createElement('div');
        overlay.setAttribute('role', 'alertdialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', 'Digital Wellbeing Lock');
        overlay.style.cssText = [
            'position: fixed', 'top: 0', 'left: 0', 'width: 100vw', 'height: 100dvh',
            'background: rgba(10, 5, 20, 0.96)', 'z-index: 2147483647', 'color: #fff',
            'display: flex', 'flex-direction: column', 'align-items: center', 'justify-content: center',
            "font-family: 'Orbitron', sans-serif", 'text-align: center', 'backdrop-filter: blur(15px)',
            'padding: 24px', 'box-sizing: border-box', 'gap: 1.5rem'
        ].join(';');

        const title = document.createElement('div');
        title.textContent = 'LOCKED';
        title.style.cssText = 'font-size: clamp(2.5rem, 10vw, 4rem); color: #ff3b30; font-weight: 900; text-shadow: 0 0 20px rgba(255,59,48,0.6);';
        overlay.appendChild(title);

        const body = document.createElement('div');
        body.style.cssText = 'font-size: clamp(1rem, 3vw, 1.35rem); color: #00f3ff; max-width: 560px; line-height: 1.6;';
        const reasonEl = document.createElement('p');
        reasonEl.textContent = reasonMessage;
        reasonEl.style.margin = '0 0 1rem 0';
        const noteEl = document.createElement('p');
        noteEl.textContent = 'Take a break. Your brain will thank you.';
        noteEl.style.cssText = 'margin: 0; color: #b5cbe0;';
        body.appendChild(reasonEl);
        body.appendChild(noteEl);
        overlay.appendChild(body);

        if (currentGame === 'hub') {
            const label = document.createElement('div');
            label.textContent = 'DIGITAL WELLBEING LOCK ENGAGED';
            label.style.cssText = 'margin-top: 1rem; color: #ff3b30; font-weight: 700; font-size: 1rem; letter-spacing: 2px;';
            overlay.appendChild(label);
        } else {
            const backLink = document.createElement('a');
            backLink.href = '../index.html';
            backLink.textContent = 'RETURN TO HUB';
            backLink.style.cssText = 'margin-top: 1rem; padding: 0.9rem 2rem; background: #00f3ff; color: #020208; text-decoration: none; border-radius: 9999px; font-weight: 800; font-size: 1rem; text-transform: uppercase; letter-spacing: 2px;';
            overlay.appendChild(backLink);
            setTimeout(() => backLink.focus(), 50);
        }

        document.body.appendChild(overlay);

        Array.from(document.body.children).forEach(child => {
            if (child !== overlay) {
                child.inert = true;
            }
        });
    }

    function removeBlockOverlay() {
        if (!overlay) return;
        overlay.remove();
        overlay = null;
        Array.from(document.body.children).forEach(child => {
            child.inert = false;
        });
    }

    let unsavedSeconds = 0;

    function flushUsage() {
        if (unsavedSeconds > 0 && currentGame !== 'hub') {
            usage = getUsage();
            usage.globalSeconds += unsavedSeconds;
            usage.gameSeconds[currentGame] = (usage.gameSeconds[currentGame] || 0) + unsavedSeconds;
            saveUsage(usage);
            unsavedSeconds = 0;
        }
    }

    function checkLimits() {
        settings = getSettings();
        if (!settings.enabled) {
            removeBlockOverlay();
            return false;
        }

        if (settings.cutoffTime) {
            const now = new Date();
            const parts = settings.cutoffTime.split(':').map(Number);
            if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
                const cutoff = new Date();
                cutoff.setHours(parts[0], parts[1], 0, 0);
                if (now >= cutoff) {
                    showBlockOverlay(`It is past your strict cutoff time of ${settings.cutoffTime}.`);
                    return true;
                }
            }
        }

        const effectiveGlobal = usage.globalSeconds + unsavedSeconds;
        if (settings.globalMinutes > 0 && effectiveGlobal >= settings.globalMinutes * 60) {
            showBlockOverlay(`You have reached your total daily limit of ${settings.globalMinutes} minutes.`);
            return true;
        }

        if (currentGame !== 'hub' && settings.perGameMinutes > 0) {
            const gTime = (usage.gameSeconds[currentGame] || 0) + unsavedSeconds;
            if (gTime >= settings.perGameMinutes * 60) {
                showBlockOverlay(`You have reached the per-game limit of ${settings.perGameMinutes} minutes for this module.`);
                return true;
            }
        }

        if (currentGame !== 'hub' && settings.maxPlaysPerGame > 0) {
            const plays = usage.playCounts[currentGame] || 0;
            if (plays > settings.maxPlaysPerGame) {
                showBlockOverlay(`You have reached your limit of ${settings.maxPlaysPerGame} play(s) for this module today.`);
                return true;
            }
        }

        removeBlockOverlay();
        return false;
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => checkLimits());
    } else {
        checkLimits();
    }

    // Track active playtime continuously (for Today's Playtime badge & wellbeing enforcement)
    setInterval(() => {
        if (!document.hidden && currentGame !== 'hub' && !overlay) {
            unsavedSeconds++;
        }
        if (unsavedSeconds === 0) {
            usage = getUsage();
        }
        if (checkLimits()) {
            flushUsage();
        }
    }, 1000);

    // Flush to storage every 10 seconds
    setInterval(() => {
        if (unsavedSeconds > 0) {
            flushUsage();
        }
    }, 10000);

    window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY_USAGE || e.key === SETTINGS_KEY) {
            usage = getUsage();
            checkLimits();
        }
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            flushUsage();
        } else {
            usage = getUsage();
            checkLimits();
        }
    });

    window.addEventListener('pagehide', flushUsage);
    window.addEventListener('beforeunload', flushUsage);
})();
