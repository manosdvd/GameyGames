// Synthesized Web Audio sound engine for Cryptograms (uses NEURO_HUB NeuroAudio singleton)

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98];

let fallbackAc = null;

function getCtx() {
    if (window.GameSettings && !window.GameSettings.get().sound) return null;
    try {
        const ac = window.NeuroAudio?.getContext
            ? window.NeuroAudio.getContext()
            : (fallbackAc || (fallbackAc = new (window.AudioContext || window.webkitAudioContext)()));
        if (!ac) return null;
        if (ac.state === 'suspended') ac.resume().catch(() => {});
        return ac;
    } catch {
        return null;
    }
}

function playTone(ac, { freq, endFreq = null, duration = 0.08, type = 'sine', volume = 0.05, delay = 0 }) {
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null && endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
}

export function playKeyPop(progressRatio = 0, matchCount = 1) {
    const ac = getCtx();
    if (!ac) return;
    try {
        const base = 440 + Math.round(progressRatio * 260);
        playTone(ac, { freq: base, endFreq: base * 1.14, duration: 0.055, type: 'triangle', volume: 0.045 });
        if (matchCount >= 3) {
            // Extra crystalline overtone when a single guess illuminates 3+ cells across the quote
            playTone(ac, { freq: base * 1.5, duration: 0.08, type: 'sine', volume: 0.032, delay: 0.025 });
        }
    } catch {}
}

export function playErase() {
    const ac = getCtx();
    if (!ac) return;
    try {
        playTone(ac, { freq: 340, endFreq: 210, duration: 0.055, type: 'triangle', volume: 0.035 });
    } catch {}
}

export function playDuplicateWarn() {
    const ac = getCtx();
    if (!ac) return;
    try {
        playTone(ac, { freq: 240, endFreq: 195, duration: 0.08, type: 'sawtooth', volume: 0.038 });
        playTone(ac, { freq: 195, endFreq: 170, duration: 0.09, type: 'sawtooth', volume: 0.035, delay: 0.065 });
    } catch {}
}

export function playWordCrack(streak = 1) {
    const ac = getCtx();
    if (!ac) return;
    try {
        const idx = Math.min(PENTATONIC.length - 3, Math.max(0, streak - 1));
        const root = PENTATONIC[idx];
        const third = PENTATONIC[idx + 1];
        const fifth = PENTATONIC[idx + 2];
        playTone(ac, { freq: root, duration: 0.11, type: 'triangle', volume: 0.065, delay: 0 });
        playTone(ac, { freq: third, duration: 0.12, type: 'sine', volume: 0.06, delay: 0.05 });
        playTone(ac, { freq: fifth, duration: 0.19, type: 'triangle', volume: 0.07, delay: 0.1 });
    } catch {}
}

export function playOverdriveReady() {
    const ac = getCtx();
    if (!ac) return;
    try {
        [587.33, 880, 1174.66, 1567.98].forEach((f, i) => {
            playTone(ac, { freq: f, duration: 0.16, type: 'sine', volume: 0.055, delay: i * 0.045 });
        });
    } catch {}
}

export function playHintZap(isFreeScan = false) {
    const ac = getCtx();
    if (!ac) return;
    try {
        if (isFreeScan) {
            playTone(ac, { freq: 420, endFreq: 1260, duration: 0.14, type: 'sawtooth', volume: 0.045 });
            playTone(ac, { freq: 1046.5, duration: 0.2, type: 'triangle', volume: 0.075, delay: 0.07 });
        } else {
            playTone(ac, { freq: 660, endFreq: 990, duration: 0.12, type: 'sine', volume: 0.06 });
            playTone(ac, { freq: 990, duration: 0.14, type: 'triangle', volume: 0.05, delay: 0.06 });
        }
    } catch {}
}

export function playClearGlitch(removedCount = 0) {
    const ac = getCtx();
    if (!ac) return;
    try {
        if (removedCount > 0) {
            playTone(ac, { freq: 380, endFreq: 110, duration: 0.14, type: 'sawtooth', volume: 0.055 });
            playTone(ac, { freq: 240, endFreq: 85, duration: 0.12, type: 'square', volume: 0.035, delay: 0.05 });
        } else {
            playTone(ac, { freq: 523.25, duration: 0.08, type: 'sine', volume: 0.045 });
            playTone(ac, { freq: 659.25, duration: 0.11, type: 'sine', volume: 0.045, delay: 0.06 });
        }
    } catch {}
}

export function playVictoryFanfare() {
    const ac = getCtx();
    if (!ac) return;
    try {
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
        notes.forEach((f, i) => {
            playTone(ac, { freq: f, duration: i === notes.length - 1 ? 0.55 : 0.2, type: 'triangle', volume: 0.075, delay: i * 0.07 });
        });
        playTone(ac, { freq: 261.63, duration: 0.65, type: 'sine', volume: 0.06, delay: 0.18 });
    } catch {}
}

export function playUiClick(freq = 560) {
    const ac = getCtx();
    if (!ac) return;
    try {
        playTone(ac, { freq, duration: 0.045, type: 'sine', volume: 0.04 });
    } catch {}
}
