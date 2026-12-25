/**
 * Shared Settings, Audio, Global Score & Dialog Utilities for NEURO_HUB
 * Persists preferences and XP to localStorage with safe fallbacks.
 */
(function () {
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
        } catch (e) {
            // Ignore quota / privacy mode storage errors
        }
    }

    /**
     * Singleton Web Audio Context helper to prevent AudioContext exhaustion
     */
    window.NeuroAudio = {
        _ctx: null,
        getContext() {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return null;
            if (!this._ctx || this._ctx.state === 'closed') {
                this._ctx = new AudioContextClass();
            }
            if (this._ctx.state === 'suspended') {
                this._ctx.resume().catch(() => {});
            }
            return this._ctx;
        }
    };

    document.addEventListener('visibilitychange', () => {
        const ctx = window.NeuroAudio && window.NeuroAudio._ctx;
        if (!ctx || ctx.state === 'closed') return;
        if (document.hidden && ctx.state === 'running') {
            ctx.suspend().catch(() => {});
        } else if (!document.hidden && ctx.state === 'suspended' && window.GameSettings?.get().sound) {
            ctx.resume().catch(() => {});
        }
    });

    /**
     * Shared Settings Manager
     * Persists sound, haptics, scanlines, and reducedMotion preferences to localStorage.
     */
    class GameSettingsManager {
        constructor() {
            this.defaults = {
                sound: true,
                haptics: true,
                scanlines: true,
                reducedMotion: false,
                fullscreen: true
            };
            this.state = this.load();
            this.listeners = [];
            this.syncBodyClasses();

            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.syncBodyClasses());
            }

            window.addEventListener('storage', (e) => {
                if (e.key === 'neuro_hub_settings') {
                    this.state = this.load();
                    this.syncBodyClasses();
                    this.notify();
                }
            });
        }

        load() {
            try {
                const stored = safeGetItem('neuro_hub_settings');
                return stored ? { ...this.defaults, ...JSON.parse(stored) } : { ...this.defaults };
            } catch (e) {
                return { ...this.defaults };
            }
        }

        syncBodyClasses() {
            if (!document.body) return;
            document.body.classList.toggle('no-scanlines', !this.state.scanlines);
            document.body.classList.toggle('reduce-motion', Boolean(this.state.reducedMotion));
        }

        save() {
            safeSetItem('neuro_hub_settings', JSON.stringify(this.state));
            this.syncBodyClasses();
            this.notify();
        }

        get() {
            return { ...this.state };
        }

        set(key, value) {
            if (key in this.state) {
                this.state[key] = value;
                this.save();
            }
        }

        toggle(key) {
            if (key in this.state) {
                this.state[key] = !this.state[key];
                this.save();
                return this.state[key];
            }
            return undefined;
        }

        subscribe(callback) {
            this.listeners.push(callback);
            callback(this.state);
            return () => {
                this.listeners = this.listeners.filter(l => l !== callback);
            };
        }

        notify() {
            this.listeners.forEach(l => l(this.state));
        }

        // Helper for games to safely trigger haptic feedback honoring user setting
        vibrate(pattern) {
            try {
                if (!this.state.haptics) return;
                if (navigator.vibrate) navigator.vibrate(pattern);
            } catch (e) {}
        }

        injectSettingsUI() {}
    }

    window.GameSettings = new GameSettingsManager();

    /**
     * Non-blocking toast container for Level-Up and hub notifications
     */
    let toastTimer = null;
    function getToastRegion() {
        let region = document.getElementById('neuro-toast-region');
        if (!region && document.body) {
            region = document.createElement('div');
            region.id = 'neuro-toast-region';
            region.className = 'neuro-toast-region';
            region.setAttribute('aria-live', 'polite');
            region.setAttribute('aria-atomic', 'true');
            document.body.appendChild(region);
        }
        return region;
    }

    window.showNeuroToast = function (title, subtitle, duration = 3500) {
        const region = getToastRegion();
        if (!region) return;

        region.innerHTML = '';
        const toast = document.createElement('div');
        toast.className = 'neuro-toast';

        const titleEl = document.createElement('div');
        titleEl.className = 'neuro-toast-title';
        titleEl.textContent = title;
        toast.appendChild(titleEl);

        if (subtitle) {
            const subEl = document.createElement('div');
            subEl.className = 'neuro-toast-sub';
            subEl.textContent = subtitle;
            toast.appendChild(subEl);
        }

        region.appendChild(toast);
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, duration);
    };

    /**
     * Global Score Manager
     * Persists points across all games to localStorage with singleton audio chime & cooldown.
     */
    class GlobalScoreManager {
        constructor() {
            this.score = this.load();
            this.listeners = [];
            this._lastChimeTime = 0;

            window.addEventListener('storage', (e) => {
                if (e.key === 'neuro_hub_global_score' || e.key === 'neuro_hub_daily_streak') {
                    this.score = this.load();
                    this.notify();
                }
            });
        }

        load() {
            try {
                const stored = safeGetItem('neuro_hub_global_score');
                const parsed = stored ? parseInt(stored, 10) : 0;
                return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
            } catch (e) {
                return 0;
            }
        }

        save() {
            safeSetItem('neuro_hub_global_score', this.score.toString());
            this.notify();
        }

        get() {
            return this.score;
        }

        getLevel() {
            return Math.floor(this.score / 1000) + 1;
        }

        getLevelProgress() {
            return (this.score % 1000) / 10;
        }

        getRank() {
            const xp = this.score;
            if (xp < 1000) return 'NEURO_INITIATE';
            if (xp < 3000) return 'SYNAPSE_DECODER';
            if (xp < 7000) return 'LOGIC_OPERATOR';
            if (xp < 15000) return 'COGNITIVE_SURGEON';
            if (xp < 30000) return 'QUANTUM_MATRICIAN';
            return 'NEURO_MASTER';
        }

        updateStreak() {
            try {
                const todayStr = new Date().toDateString();
                const storedDate = safeGetItem('neuro_hub_last_play_date');
                let streak = parseInt(safeGetItem('neuro_hub_daily_streak') || '0', 10) || 0;

                if (storedDate === todayStr) {
                    return streak || 1;
                }

                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toDateString();

                if (storedDate === yesterdayStr) {
                    streak++;
                } else {
                    streak = 1;
                }

                safeSetItem('neuro_hub_last_play_date', todayStr);
                safeSetItem('neuro_hub_daily_streak', streak.toString());
                return streak;
            } catch (e) {
                return 1;
            }
        }

        getStreak() {
            try {
                const storedDate = safeGetItem('neuro_hub_last_play_date');
                if (!storedDate) return 0;

                const todayStr = new Date().toDateString();
                if (storedDate === todayStr) {
                    return parseInt(safeGetItem('neuro_hub_daily_streak') || '1', 10) || 1;
                }

                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toDateString();
                if (storedDate === yesterdayStr) {
                    return parseInt(safeGetItem('neuro_hub_daily_streak') || '1', 10) || 1;
                }

                safeSetItem('neuro_hub_daily_streak', '0');
                return 0;
            } catch (e) {
                return 0;
            }
        }

        getMultiplier() {
            const streak = this.getStreak();
            if (streak <= 1) return 1.0;
            if (streak === 2) return 1.1;
            if (streak === 3) return 1.2;
            if (streak === 4) return 1.3;
            return 1.5;
        }

        // Singleton AudioContext + 350ms cooldown prevents leaks and overlapping noise
        playDopamineChime() {
            try {
                if (window.GameSettings && !window.GameSettings.get().sound) return;
                const nowMs = performance.now();
                if (nowMs - this._lastChimeTime < 350) return;
                this._lastChimeTime = nowMs;

                const audioCtx = window.NeuroAudio.getContext();
                if (!audioCtx) return;

                const now = audioCtx.currentTime;
                const playNote = (freq, time, duration) => {
                    const osc = audioCtx.createOscillator();
                    const gainNode = audioCtx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, time);
                    gainNode.gain.setValueAtTime(0.09, time);
                    gainNode.gain.exponentialRampToValueAtTime(0.004, time + duration);
                    osc.connect(gainNode);
                    gainNode.connect(audioCtx.destination);
                    osc.start(time);
                    osc.stop(time + duration);
                };

                playNote(523.25, now, 0.1);
                playNote(659.25, now + 0.06, 0.1);
                playNote(783.99, now + 0.12, 0.14);
                playNote(1046.50, now + 0.18, 0.25);
            } catch (e) {
                console.warn('Audio chime failed to play:', e);
            }
        }

        triggerDopamineHaptic() {
            try {
                if (window.GameSettings && !window.GameSettings.get().haptics) return;
                if (navigator.vibrate) {
                    navigator.vibrate([35, 25, 35]);
                }
            } catch (e) {}
        }

        add(points) {
            if (typeof points === 'number' && Number.isFinite(points) && points > 0) {
                this.updateStreak();
                const mult = this.getMultiplier();
                const adjustedPoints = Math.round(points * mult);

                const oldLevel = this.getLevel();
                this.score += adjustedPoints;
                this.save();

                this.playDopamineChime();
                this.triggerDopamineHaptic();

                const newLevel = this.getLevel();
                if (newLevel > oldLevel) {
                    const rankLabel = this.getRank().replace(/_/g, ' ');
                    window.showNeuroToast(`LEVEL UP • LVL ${newLevel}`, rankLabel, 3800);
                }
            }
        }

        subscribe(callback) {
            this.listeners.push(callback);
            callback(this.score);
            return () => {
                this.listeners = this.listeners.filter(l => l !== callback);
            };
        }

        notify() {
            this.listeners.forEach(l => l(this.score));
        }
    }

    window.GlobalScore = new GlobalScoreManager();

    /**
     * Fullscreen manager — defaults ON across the hub and all games.
     * Browsers require a user gesture to enter Fullscreen API mode, so we attempt on load
     * (for runtimes that permit it) and automatically on the first gesture per page when enabled.
     */
    function isFullscreenActive() {
        return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    }

    function requestFullscreenNow() {
        try {
            if (isFullscreenActive()) return;
            const el = document.documentElement;
            const fn = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
            if (typeof fn === 'function') {
                const res = fn.call(el);
                if (res && typeof res.catch === 'function') res.catch(() => {});
            }
        } catch (e) {}
    }

    function exitFullscreenNow() {
        try {
            const fn = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
            if (typeof fn === 'function') {
                const res = fn.call(document);
                if (res && typeof res.catch === 'function') res.catch(() => {});
            }
        } catch (e) {}
    }

    window.toggleFullscreen = function () {
        if (isFullscreenActive()) {
            window.GameSettings?.set('fullscreen', false);
            exitFullscreenNow();
        } else {
            window.GameSettings?.set('fullscreen', true);
            requestFullscreenNow();
        }
    };

    let autoFullscreenDone = false;
    function tryAutoFullscreen(e) {
        if (autoFullscreenDone) return;
        if (window.GameSettings && !window.GameSettings.get().fullscreen) {
            autoFullscreenDone = true;
            return;
        }
        // Let the user click the fullscreen toggle button directly without double-triggering
        if (e && e.target && typeof e.target.closest === 'function' && e.target.closest('#btnToggleFullscreen')) {
            autoFullscreenDone = true;
            return;
        }
        // Skip if already in fullscreen or native fullscreen PWA display mode
        if (isFullscreenActive() || window.matchMedia?.('(display-mode: fullscreen)').matches) {
            autoFullscreenDone = true;
            return;
        }
        autoFullscreenDone = true;
        requestFullscreenNow();
    }

    document.addEventListener('pointerdown', tryAutoFullscreen, { capture: true, passive: true });
    document.addEventListener('keydown', tryAutoFullscreen, { capture: true, passive: true });

    /**
     * Light-dismiss fallback for native <dialog closedby="any">
     */
    window.attachDialogLightDismiss = function (dialog) {
        if (!dialog || ('closedBy' in HTMLDialogElement.prototype)) return;
        const outside = (e) => {
            const r = dialog.getBoundingClientRect();
            return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => {
            pressedOutside = outside(e);
        });
        dialog.addEventListener('pointerup', (e) => {
            if (pressedOutside && outside(e) && dialog.open) {
                dialog.close();
            }
        });
    };

    /**
     * Responsible Gaming Manager
     * Stores user preferences for the Digital Wellbeing controls.
     */
    class ResponsibleGamingManager {
        constructor() {
            this.defaults = {
                enabled: false,
                globalMinutes: 60,
                perGameMinutes: 0,
                maxPlaysPerGame: 0,
                cutoffTime: ''
            };
            this.state = this.load();
            this.listeners = [];
        }

        load() {
            try {
                const stored = safeGetItem('neuro_hub_responsible_settings');
                return stored ? { ...this.defaults, ...JSON.parse(stored) } : { ...this.defaults };
            } catch (e) {
                return { ...this.defaults };
            }
        }

        save() {
            safeSetItem('neuro_hub_responsible_settings', JSON.stringify(this.state));
            this.notify();
        }

        get() {
            return { ...this.state };
        }

        set(key, value) {
            if (key in this.state) {
                this.state[key] = value;
                this.save();
            }
        }

        subscribe(callback) {
            this.listeners.push(callback);
            callback(this.state);
            return () => {
                this.listeners = this.listeners.filter(l => l !== callback);
            };
        }

        notify() {
            this.listeners.forEach(l => l(this.state));
        }
    }

    window.ResponsibleSettings = new ResponsibleGamingManager();
})();
