const STORAGE_KEY = 'crypto_puzzle_state_v1';

export const saveGameState = (state) => {
    try {
        const serialized = JSON.stringify({
            ...state,
            hintedChars: Array.from(state.hintedChars || []),
            crackedWords: Array.from(state.crackedWords || [])
        });
        localStorage.setItem(STORAGE_KEY, serialized);
    } catch (e) {
        console.warn("Failed to save state", e);
    }
};

export const loadGameState = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;

        const data = JSON.parse(raw);
        data.hintedChars = new Set(data.hintedChars || []);
        data.crackedWords = new Set(data.crackedWords || []);
        return data;
    } catch (e) {
        console.warn("Failed to load state", e);
        return null;
    }
};

export const clearGameState = () => {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
        console.warn("Failed to clear state", e);
    }
};

const HIGH_SCORE_KEY = 'crypto_puzzle_high_score';

export const saveHighScore = (score) => {
    try {
        const current = loadHighScore();
        if (score > current) {
            localStorage.setItem(HIGH_SCORE_KEY, score.toString());
            return true;
        }
        return false;
    } catch (e) {
        console.warn("Failed to save high score", e);
        return false;
    }
};

export const loadHighScore = () => {
    try {
        const raw = localStorage.getItem(HIGH_SCORE_KEY);
        return raw ? parseInt(raw, 10) : 0;
    } catch (e) {
        return 0;
    }
};

const WIN_STREAK_KEY = 'crypto_puzzle_win_streak';

export const loadWinStreak = () => {
    try {
        const raw = localStorage.getItem(WIN_STREAK_KEY);
        return raw ? Math.max(0, parseInt(raw, 10) || 0) : 0;
    } catch {
        return 0;
    }
};

export const saveWinStreak = (streak) => {
    try {
        localStorage.setItem(WIN_STREAK_KEY, String(Math.max(0, streak)));
    } catch {}
};

const PULSE_MODE_KEY = 'crypto_puzzle_pulse_mode';

export const loadPulseMode = () => {
    try {
        const raw = localStorage.getItem(PULSE_MODE_KEY);
        return raw === null ? true : raw === 'true';
    } catch {
        return true;
    }
};

export const savePulseMode = (enabled) => {
    try {
        localStorage.setItem(PULSE_MODE_KEY, String(Boolean(enabled)));
    } catch {}
};
