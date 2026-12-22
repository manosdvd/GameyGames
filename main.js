// Main JS for NEURO_HUB

document.addEventListener('DOMContentLoaded', () => {
    initializeHeaderControls();
    initializeProgression();
    initializeFavorites();
    initializeDiscovery();
    initializeWellbeingDialog();
    initializePWA();
});

function getPlayCounts() {
    try {
        const stored = localStorage.getItem('neuro_hub_all_time_plays');
        return stored ? JSON.parse(stored) : {};
    } catch (e) {
        return {};
    }
}

function getGameTitleById(id) {
    const card = document.querySelector(`#allGamesGrid .cyber-card[data-game-id="${id}"]`);
    const titleEl = card ? card.querySelector('.card-title') : null;
    return titleEl ? titleEl.textContent : id;
}

/**
 * Header quick-toggle controls synced with window.GameSettings & Fullscreen API
 */
function initializeHeaderControls() {
    const btnSound = document.getElementById('btnToggleSound');
    const btnHaptics = document.getElementById('btnToggleHaptics');
    const btnScanlines = document.getElementById('btnToggleScanlines');
    const btnFullscreen = document.getElementById('btnToggleFullscreen');
    const reducedToggle = document.getElementById('reducedMotionToggle');

    function syncButton(btn, enabled, iconOn, iconOff) {
        if (!btn) return;
        btn.setAttribute('aria-pressed', String(Boolean(enabled)));
        const icon = btn.querySelector('.material-symbols-outlined');
        if (icon && iconOn && iconOff) {
            icon.textContent = enabled ? iconOn : iconOff;
        }
    }

    if (window.GameSettings) {
        window.GameSettings.subscribe((state) => {
            syncButton(btnSound, state.sound, 'volume_up', 'volume_off');
            syncButton(btnHaptics, state.haptics, 'vibration', 'mobile_off');
            syncButton(btnScanlines, state.scanlines, 'tv', 'tv_off');
            if (reducedToggle) reducedToggle.checked = Boolean(state.reducedMotion);
        });

        btnSound?.addEventListener('click', () => {
            const on = window.GameSettings.toggle('sound');
            if (on) window.GlobalScore?.playDopamineChime();
        });
        btnHaptics?.addEventListener('click', () => {
            const on = window.GameSettings.toggle('haptics');
            if (on) window.GameSettings.vibrate(25);
        });
        btnScanlines?.addEventListener('click', () => window.GameSettings.toggle('scanlines'));
        reducedToggle?.addEventListener('change', (e) => {
            window.GameSettings.set('reducedMotion', e.target.checked);
        });
    }

    if (btnFullscreen) {
        const updateFs = () => {
            const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
            syncButton(btnFullscreen, isFs, 'fullscreen_exit', 'fullscreen');
        };
        document.addEventListener('fullscreenchange', updateFs);
        document.addEventListener('webkitfullscreenchange', updateFs);
        btnFullscreen.addEventListener('click', () => {
            if (window.toggleFullscreen) window.toggleFullscreen();
        });
        updateFs();
    }
}

/**
 * Subscribe to GlobalScore & live daily playtime for the compact Neuro Core strip
 */
function initializeProgression() {
    const dLevel = document.getElementById('globalLevelValue');
    const dStreak = document.getElementById('globalStreakValue');
    const dRank = document.getElementById('globalRankValue');
    const dCurrentXP = document.getElementById('currentLevelXP');
    const dTotalXP = document.getElementById('totalXPValue');
    const dMultiplier = document.getElementById('globalMultiplierValue');
    const dProgressBar = document.getElementById('globalXPProgressBar');
    const dProgressTrack = document.getElementById('xpProgressTrack');
    const dToday = document.getElementById('todayPlaytimeValue');

    if (window.GlobalScore) {
        window.GlobalScore.subscribe((score) => {
            const levelXP = score % 1000;
            if (dLevel) dLevel.textContent = window.GlobalScore.getLevel();
            if (dStreak) dStreak.textContent = window.GlobalScore.getStreak();
            if (dRank) dRank.textContent = window.GlobalScore.getRank().replace(/_/g, ' ');
            if (dCurrentXP) dCurrentXP.textContent = levelXP;
            if (dTotalXP) dTotalXP.textContent = `${score.toLocaleString()} total`;
            if (dMultiplier) dMultiplier.textContent = `${window.GlobalScore.getMultiplier().toFixed(1)}x`;
            if (dProgressBar) dProgressBar.style.width = `${window.GlobalScore.getLevelProgress()}%`;
            if (dProgressTrack) dProgressTrack.setAttribute('aria-valuenow', String(levelXP));
        });
    }

    function updateTodayDisplay() {
        if (!dToday || !window.WellbeingStats) return;
        const usage = window.WellbeingStats.getTodayUsage();
        const mins = Math.floor((usage.globalSeconds || 0) / 60);
        dToday.textContent = mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
    }

    updateTodayDisplay();
    setInterval(updateTodayDisplay, 30000);
}

/**
 * Populate play-count badges and dynamically render top 4 favorites
 */
function initializeFavorites() {
    const favoritesGrid = document.getElementById('favoritesGrid');
    const allGamesGrid = document.getElementById('allGamesGrid');
    if (!favoritesGrid || !allGamesGrid) return;

    const allCards = Array.from(allGamesGrid.querySelectorAll('.cyber-card'));
    if (allCards.length === 0) return;

    const allTimePlays = getPlayCounts();

    // Update subtle play-count badges on cards
    allCards.forEach(card => {
        const id = card.getAttribute('data-game-id');
        const count = allTimePlays[id] || 0;
        const badge = card.querySelector('.card-plays');
        if (badge && count > 0) {
            badge.textContent = `${count}×`;
            badge.hidden = false;
        }
    });

    const totalPlays = Object.values(allTimePlays).reduce((sum, count) => sum + count, 0);
    let topCards = [];

    if (totalPlays === 0) {
        const curatedDefaultIds = ['wordle', 'hexenergy', 'cryptograms', 'bejewelled'];
        curatedDefaultIds.forEach(id => {
            const card = allCards.find(c => c.getAttribute('data-game-id') === id);
            if (card) topCards.push(card);
        });
        if (topCards.length < 4) {
            allCards.forEach(card => {
                if (topCards.length < 4 && !topCards.includes(card)) topCards.push(card);
            });
        }
    } else {
        topCards = [...allCards]
            .sort((a, b) => {
                const playsA = allTimePlays[a.getAttribute('data-game-id')] || 0;
                const playsB = allTimePlays[b.getAttribute('data-game-id')] || 0;
                if (playsB !== playsA) return playsB - playsA;
                return allCards.indexOf(a) - allCards.indexOf(b);
            })
            .slice(0, 4);
    }

    favoritesGrid.innerHTML = '';
    topCards.forEach(card => {
        favoritesGrid.appendChild(card.cloneNode(true));
    });
}

/**
 * Search, Category Filter Pills, Empty State & Random Game Launcher
 */
function initializeDiscovery() {
    const searchInput = document.getElementById('gameSearch');
    const filterPills = Array.from(document.querySelectorAll('.filter-pill'));
    const allCards = Array.from(document.querySelectorAll('#allGamesGrid .cyber-card'));
    const favoritesSection = document.getElementById('favoritesSection');
    const emptyState = document.getElementById('emptyState');
    const btnResetFilters = document.getElementById('btnResetFilters');
    const btnRandom = document.getElementById('btnRandomGame');
    const searchStatus = document.getElementById('searchStatus');

    let activeCategory = 'all';

    function applyFilters() {
        const query = (searchInput?.value || '').trim().toLowerCase();
        const isFiltering = activeCategory !== 'all' || query.length > 0;
        let visibleCount = 0;

        allCards.forEach(card => {
            const cat = card.getAttribute('data-category') || '';
            const title = (card.querySelector('.card-title')?.textContent || '').toLowerCase();
            const desc = (card.querySelector('.card-desc')?.textContent || '').toLowerCase();

            const matchCat = activeCategory === 'all' || cat === activeCategory;
            const matchQuery = !query || title.includes(query) || desc.includes(query) || cat.includes(query);
            const show = matchCat && matchQuery;

            card.hidden = !show;
            if (show) visibleCount++;
        });

        if (favoritesSection) favoritesSection.hidden = isFiltering;
        if (emptyState) emptyState.hidden = visibleCount > 0;
        if (searchStatus) {
            searchStatus.textContent = isFiltering
                ? `Showing ${visibleCount} of ${allCards.length} games.`
                : '';
        }
    }

    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            activeCategory = pill.getAttribute('data-filter') || 'all';
            filterPills.forEach(p => {
                const active = p === pill;
                p.classList.toggle('is-active', active);
                p.setAttribute('aria-pressed', String(active));
            });
            applyFilters();
        });
    });

    searchInput?.addEventListener('input', applyFilters);

    btnResetFilters?.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        activeCategory = 'all';
        filterPills.forEach(p => {
            const active = p.getAttribute('data-filter') === 'all';
            p.classList.toggle('is-active', active);
            p.setAttribute('aria-pressed', String(active));
        });
        applyFilters();
        searchInput?.focus();
    });

    btnRandom?.addEventListener('click', () => {
        const visibleCards = allCards.filter(c => !c.hidden);
        if (visibleCards.length === 0) return;
        const pick = visibleCards[Math.floor(Math.random() * visibleCards.length)];
        const href = pick.getAttribute('href');
        if (href) window.location.href = href;
    });
}

/**
 * Native <dialog> for Digital Wellbeing & Reduced Motion settings
 */
function initializeWellbeingDialog() {
    const dialog = document.getElementById('wellbeingDialog');
    const btnOpen = document.getElementById('btnOpenWellbeing');
    const btnClose = document.getElementById('btnCloseWellbeing');
    const wbToggle = document.getElementById('wellbeingToggle');
    const wbConfig = document.getElementById('wellbeingConfig');
    const iGlobal = document.getElementById('globalLimit');
    const iGame = document.getElementById('gameLimit');
    const iPlay = document.getElementById('playLimit');
    const iCutoff = document.getElementById('cutoffTime');
    const summaryTime = document.getElementById('summaryTodayTime');
    const summaryTop = document.getElementById('summaryTopGame');

    if (!dialog || !btnOpen) return;

    if (window.attachDialogLightDismiss) {
        window.attachDialogLightDismiss(dialog);
    }

    function refreshSummary() {
        if (!window.WellbeingStats) return;
        const usage = window.WellbeingStats.getTodayUsage();
        const mins = Math.floor((usage.globalSeconds || 0) / 60);
        if (summaryTime) summaryTime.textContent = mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins} min`;

        if (summaryTop) {
            const entries = Object.entries(usage.gameSeconds || {});
            if (entries.length === 0) {
                summaryTop.textContent = '—';
            } else {
                entries.sort((a, b) => b[1] - a[1]);
                summaryTop.textContent = getGameTitleById(entries[0][0]);
            }
        }
    }

    function updateIndicator(enabled) {
        btnOpen.classList.toggle('is-active', Boolean(enabled));
    }

    btnOpen.addEventListener('click', () => {
        refreshSummary();
        dialog.showModal();
    });

    btnClose?.addEventListener('click', () => dialog.close());

    if (window.ResponsibleSettings) {
        const rules = window.ResponsibleSettings.get();
        wbToggle.checked = Boolean(rules.enabled);
        wbConfig.hidden = !rules.enabled;
        updateIndicator(rules.enabled);
        iGlobal.value = rules.globalMinutes;
        iGame.value = rules.perGameMinutes;
        iPlay.value = rules.maxPlaysPerGame;
        iCutoff.value = rules.cutoffTime || '';

        const saveWB = () => {
            window.ResponsibleSettings.set('enabled', wbToggle.checked);
            window.ResponsibleSettings.set('globalMinutes', Math.max(0, parseInt(iGlobal.value, 10) || 0));
            window.ResponsibleSettings.set('perGameMinutes', Math.max(0, parseInt(iGame.value, 10) || 0));
            window.ResponsibleSettings.set('maxPlaysPerGame', Math.max(0, parseInt(iPlay.value, 10) || 0));
            window.ResponsibleSettings.set('cutoffTime', iCutoff.value);
            updateIndicator(wbToggle.checked);
        };

        wbToggle.addEventListener('change', (e) => {
            wbConfig.hidden = !e.target.checked;
            saveWB();
        });
        [iGlobal, iGame, iPlay, iCutoff].forEach(el => el.addEventListener('change', saveWB));
    }
}

/**
 * Service Worker Registration & PWA Install Banner
 */
function initializePWA() {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js').catch(err => {
                console.warn('[PWA] Service Worker registration failed:', err);
            });
        });
    }

    let deferredPrompt = null;
    const installPanel = document.getElementById('pwaInstallPanel');
    const installBtn = document.getElementById('pwaInstallBtn');
    const dismissBtn = document.getElementById('pwaDismissBtn');

    if (!installPanel || !installBtn) return;

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        installPanel.hidden = false;
    });

    installBtn.addEventListener('click', () => {
        if (!deferredPrompt) return;
        installPanel.hidden = true;
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome !== 'accepted') {
                installPanel.hidden = false;
            }
            deferredPrompt = null;
        });
    });

    dismissBtn?.addEventListener('click', () => {
        installPanel.hidden = true;
    });

    window.addEventListener('appinstalled', () => {
        installPanel.hidden = true;
        deferredPrompt = null;
    });
}
