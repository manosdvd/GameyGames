(() => {
    const byId = id => document.getElementById(id);
    const canvas = byId('world');
    const main = document.querySelector('main');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = () => motion.matches || GameSettings.get().reducedMotion;
    const stageNames = ['Sunny Ridge', 'Apricot Falls', 'Moonlit Peaks'];
    const bestKey = 'emberhop_best';
    let best = 0;
    try { best = Number(localStorage.getItem(bestKey)) || 0; } catch { }
    let game, mode, stageStart, jumpBuffer, grace, time = 0;
    const keys = new Set();
    const touches = new Map();
    const pad = document.querySelector('.pad');
    const buttons = pad.querySelectorAll('[data-key]');
    const actions = {
        ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
        Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', ShiftLeft: 'run', ShiftRight: 'run'
    };
    function held(action) {
        for (const code of keys) if (actions[code] === action) return true;
        for (const key of touches.values()) if (key === action) return true;
        return false;
    }

    function buildLevel(stage) {
        // Ground segments are [left, width, surface]. Ledges can be jumped
        // through from below. Positions for actors refer to their feet.
        const ground = [
            [[0, 344, 210], [398, 274, 210], [733, 140, 190], [921, 302, 210], [1295, 196, 210], [1558, 310, 210]],
            [[0, 243, 210], [310, 154, 190], [525, 170, 176], [767, 300, 210], [1146, 147, 186], [1368, 140, 160], [1572, 193, 189], [1841, 243, 210]],
            [[0, 238, 210], [320, 128, 188], [524, 96, 162], [705, 128, 190], [919, 263, 210], [1268, 128, 190], [1482, 93, 175], [1653, 126, 150], [1865, 100, 182], [2048, 270, 210]]
        ][stage];
        const ledges = [
            [[165, 74, 160], [339, 64, 120], [490, 65, 159], [595, 59, 110], [851, 104, 145], [1074, 64, 154], [1190, 70, 107], [1410, 93, 153], [1592, 84, 161]],
            [[126, 74, 153], [220, 60, 103], [426, 80, 138], [698, 65, 132], [906, 68, 155], [1015, 60, 103], [1247, 77, 130], [1522, 76, 111], [1692, 68, 135], [1912, 78, 156]],
            [[135, 60, 151], [245, 57, 110], [410, 73, 136], [628, 58, 112], [817, 64, 140], [1056, 55, 154], [1168, 67, 104], [1351, 72, 134], [1550, 52, 114], [1815, 56, 114], [1979, 63, 130], [2128, 80, 155]]
        ][stage];
        const platforms = [...ground, ...ledges].map(([x, w, y], i) => ({ x, w, y, ledge: i >= ground.length }));
        const coins = [];
        function row(x, y, count, dx = 22) {
            for (let i = 0; i < count; i++) coins.push({ x: x + i * dx, y });
        }
        for (const [x, w, y] of ledges) row(x + Math.round(w / 2) - 20, y - 21, 3, 20);
        const enemies = [];
        for (const [i, [x, w, y]] of ground.entries()) {
            if (i === 0) row(139, 178, 1);
            else if (w > 110) row(x + 22, y - 22, 3);
            if (i > 0 && w < 155) row(x - 30, y - 38, 1);
            if (w < 110 || (stage === 0 && i === 2)) continue;
            const min = x + (i === 0 ? (stage === 0 ? 237 : 150) : w > 240 ? 99 : 12);
            const max = x + w - (i === ground.length - 1 ? 105 : 14);
            enemies.push({ x: (min + max) / 2, y, min, max, vx: -(27 + stage * 9) });
        }
        if (stage === 0) row(369, 164, 1);
        const blocks = [
            [[279, 143], [635, 143], [983, 143], [1356, 143], [1726, 143]],
            [[361, 123], [605, 109], [839, 143], [1180, 119], [1620, 122], [2012, 143]],
            [[361, 121], [747, 123], [988, 143], [1308, 123], [1718, 83], [2241, 143]]
        ][stage].map(([x, y]) => ({ x, y, bump: 0, used: false }));
        const [mid, , height] = ground[stage === 2 ? 4 : 3];
        const [last, w, floor] = ground.at(-1);
        return { platforms, coins, enemies, blocks, checkpoint: { x: mid + 62, y: height, lit: false }, end: last + w - 52, floor };
    }

    function release() {
        keys.clear();
        touches.clear();
        jumpBuffer = 0;
        updatePad();
    }
    function spawn() {
        const cp = game.level.checkpoint;
        const x = cp.lit ? cp.x : 68;
        game.player = { x, y: cp.lit ? cp.y : 210, vx: 0, vy: 0, face: 1, grounded: true };
        game.camera = Math.max(0, x - canvas.width * .3);
        grace = .1;
        jumpBuffer = 0;
    }
    function begin(stage, score = 0, coins = 0) {
        stageStart = { score, coins };
        game = { stage, score, coins, health: 3, level: buildLevel(stage), particles: [], invincible: 0 };
        EmberArt.prepare(game.level, stage);
        spawn();
        resume();
        announce('Stage 1-' + (stage + 1) + ' • ' + stageNames[stage]);
    }
    function announce(message) {
        byId('status').textContent = message;
    }
    function effect(start, end, length = .1, shape = 'square') {
        if (!GameSettings.get().sound) return;
        const ctx = NeuroAudio.getContext();
        if (!ctx) return;
        const osc = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime;
        osc.type = shape;
        osc.frequency.setValueAtTime(start, now);
        osc.frequency.exponentialRampToValueAtTime(end, now + length);
        gain.gain.setValueAtTime(.045, now);
        gain.gain.exponentialRampToValueAtTime(.0001, now + length);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + length);
    }
    function burst(x, y, color) {
        if (reduced()) return;
        for (let i = 0; i < 10; i++) game.particles.push({
            x, y, color, vx: Math.random() * 120 - 60, vy: -Math.random() * 120, life: .35
        });
    }
    function award(points) {
        game.score += points;
        if (game.score > best) {
            best = game.score;
            try { localStorage.setItem(bestKey, String(best)); } catch { }
        }
    }
    function collect(x, y, count = 1) {
        game.coins += count;
        award(100 * count);
        burst(x, y, '#ffed58');
        effect(930, 1790, .14);
        GameSettings.vibrate(10);
    }
    function hurt(fell) {
        if (!fell && game.invincible > 0) return;
        game.health--;
        effect(240, 50, .28, 'sawtooth');
        GameSettings.vibrate(70);
        if (!game.health) {
            showPanel('lost', 'Out of hearts', 'Score ' + game.score + '   •   Best ' + best, 'Retry stage');
            return;
        }
        game.invincible = 1.6;
        if (fell) spawn();
        else {
            game.player.vy = -185;
            game.player.vx = -game.player.face * 105;
            game.player.grounded = false;
            grace = 0;
        }
        announce(game.health + ' hearts left');
    }
    function finish() {
        award(500 + game.health * 100);
        const won = game.stage === stageNames.length - 1;
        const xp = won ? 150 : 75;
        const before = GlobalScore.get();
        GlobalScore.add(xp);
        showPanel(won ? 'won' : 'clear', won ? 'All stages clear!' : 'Stage clear!',
            stageNames[game.stage] + '  •  +' + (GlobalScore.get() - before) + ' XP\nScore ' + game.score + '   •   Best ' + best,
            won ? 'Play again' : 'Next stage');
    }

    const halfWidth = 6, height = 21;
    // The input buffer accepts slightly early jumps. Grace time accepts a
    // jump just after leaving an edge. Both are consumed on takeoff.
    function move(dt) {
        const { player: p, level } = game;
        const dir = Number(held('right')) - Number(held('left'));
        // Touch players can run and jump with just two thumbs.
        const speed = held('run') || touches.size ? 202 : 141;
        const accel = dt * (p.grounded ? 1230 : 800);
        p.vx += Math.max(-accel, Math.min(accel, dir * speed - p.vx));
        if (dir) p.face = dir;
        if (p.grounded) grace = .095;
        else grace -= dt;
        if (jumpBuffer > 0 && grace > 0) {
            p.vy = -368;
            p.grounded = false;
            jumpBuffer = grace = 0;
            effect(270, 760, .17, 'triangle');
        }
        jumpBuffer -= dt;
        // Releasing jump early cuts the arc. A full walking jump travels
        // about 110 pixels, enough for every mandatory gap.
        p.vy = Math.min(510, p.vy + dt * (p.vy < -140 && !held('jump') ? 2260 : 930));
        const oldX = p.x, oldY = p.y;
        p.x = Math.max(halfWidth, Math.min(level.end + 32, p.x + p.vx * dt));
        function sides(left, right, top, bottom) {
            if (p.y <= top || p.y - height >= bottom) return;
            if (oldX + halfWidth <= left && p.x + halfWidth > left) { p.x = left - halfWidth; p.vx = 0; }
            if (oldX - halfWidth >= right && p.x - halfWidth < right) { p.x = right + halfWidth; p.vx = 0; }
        }
        for (const f of level.platforms) if (!f.ledge) sides(f.x, f.x + f.w, f.y, 270);
        for (const b of level.blocks) sides(b.x - 10, b.x + 10, b.y, b.y + 20);

        p.y += p.vy * dt;
        if (p.y < height + 2) {
            p.y = height + 2;
            p.vy = 0;
        }
        p.grounded = false;
        function land(left, right, y) {
            if (p.x + halfWidth > left && p.x - halfWidth < right && oldY <= y && p.y >= y) {
                p.y = y;
                p.vy = 0;
                p.grounded = true;
            }
        }
        for (const f of level.platforms) land(f.x, f.x + f.w, f.y);
        for (const b of level.blocks) {
            b.bump = Math.max(0, b.bump - 6 * dt);
            land(b.x - 10, b.x + 10, b.y);
            if (Math.abs(p.x - b.x) < 10 + halfWidth && oldY - height >= b.y + 20 && p.y - height < b.y + 20) {
                p.y = b.y + 20 + height;
                p.vy = 0;
                if (!b.used) {
                    b.used = true;
                    b.bump = 1;
                    collect(b.x, b.y, 3);
                    game.health = Math.min(3, game.health + 1);
                    announce('Star block! Three coins and ' + game.health + ' hearts');
                }
            }
        }
        return oldY;
    }

    function tick(dt) {
        const { player: p, level, particles } = game;
        game.invincible = Math.max(0, game.invincible - dt);
        const oldY = move(dt);
        if (p.y > 280) return hurt(true);
        for (const c of level.coins) {
            if (!c.taken && Math.abs(c.x - p.x) < 12 && c.y > p.y - height - 6 && c.y < p.y + 6) {
                c.taken = true;
                collect(c.x, c.y);
            }
        }
        for (const e of level.enemies) {
            if (e.dead) continue;
            e.x += e.vx * dt;
            if (e.x <= e.min || e.x >= e.max) e.vx *= -1;
            if (Math.abs(e.x - p.x) >= 14 || p.y < e.y - 12 || p.y - height >= e.y) continue;
            if (p.vy >= 0 && oldY <= e.y - 7) {
                e.dead = true;
                p.y = e.y - 12;
                p.vy = held('jump') ? -330 : -216;
                p.grounded = false;
                grace = 0;
                burst(e.x, e.y - 6, '#ec9aff');
                effect(420, 110, .12);
                award(200);
            } else {
                hurt(false);
                if (mode !== 'play') return;
            }
        }
        const cp = level.checkpoint;
        if (!cp.lit && p.x >= cp.x) {
            cp.lit = true;
            award(250);
            burst(cp.x, cp.y - 30, '#fff4ac');
            effect(410, 1200, .26, 'triangle');
            announce('Checkpoint lit');
        }
        for (const bit of particles) {
            bit.x += bit.vx * dt;
            bit.y += bit.vy * dt;
            bit.vy += 350 * dt;
            bit.life -= dt;
        }
        if (particles.length) game.particles = particles.filter(bit => bit.life > 0);
        game.camera += (cameraTarget() - game.camera) * Math.min(1, dt * 12);
        if (p.x >= level.end) finish();
    }

    function cameraTarget() {
        return Math.max(0, Math.min(game.level.end + 52 - canvas.width, game.player.x - canvas.width * .31));
    }

    function showPanel(next, title, detail, button) {
        needsDraw = true;
        mode = next;
        byId('pause').disabled = next !== 'paused' && next !== 'help';
        byId('pause').setAttribute('aria-label', 'Resume');
        byId('pause').title = 'Resume (P)';
        byId('help').disabled = true;
        release();
        byId('heading').textContent = title;
        byId('detail').textContent = detail;
        byId('primary').textContent = button;
        byId('restart').hidden = next === 'won' || next === 'help';
        byId('panel').hidden = false;
        byId('primary').focus({ preventScroll: true });
    }
    function resume() {
        mode = 'play';
        byId('pause').disabled = false;
        byId('pause').setAttribute('aria-label', 'Pause');
        byId('pause').title = 'Pause (P)';
        byId('help').disabled = false;
        release();
        byId('panel').hidden = true;
        if (document.activeElement !== document.body) canvas.focus({ preventScroll: true });
    }
    function pause() {
        if (mode === 'play') {
            showPanel('paused', 'Paused', stageNames[game.stage] + '  •  Best ' + best, 'Resume');
        } else if (mode === 'paused' || mode === 'help') resume();
    }
    byId('primary').onclick = () => {
        if (mode === 'clear') begin(game.stage + 1, game.score, game.coins);
        else if (mode === 'lost') begin(game.stage, stageStart.score, stageStart.coins);
        else if (mode === 'won') begin(0);
        else resume();
    };
    byId('restart').onclick = () => begin(0);
    byId('pause').onclick = pause;
    byId('help').onclick = () => {
        if (mode !== 'play') return;
        const controls = pad.offsetWidth
            ? 'Hold an arrow to run. Slide between arrows to turn. Hold Jump with your other thumb to jump higher.'
            : 'Move with arrows or A/D. Hold Shift to run and Space to jump higher.';
        showPanel('help', 'How to play',
            controls + '\n\nBounce on slimes, hit star blocks from below and pass the checkpoint lantern on your way to the red flag.', 'Got it');
    };
    byId('sound').onclick = () => {
        GameSettings.toggle('sound');
        effect(540, 880);
        if (mode === 'play') canvas.focus({ preventScroll: true });
    };
    GameSettings.subscribe(state => byId('sound').setAttribute('aria-pressed', state.sound));
    byId('btnToggleFullscreen').onclick = () => {
        toggleFullscreen();
        if (mode === 'play') canvas.focus({ preventScroll: true });
    };
    document.addEventListener('keydown', e => {
        if (main.inert || e.ctrlKey || e.altKey || e.metaKey) return;
        if (e.code === 'KeyP' || e.code === 'Escape') {
            if (!e.repeat) pause();
            return;
        }
        if (mode !== 'play' || !actions[e.code]) return;
        if (e.code === 'Space' && e.target.closest?.('button,a')) return;
        e.preventDefault();
        if (!e.repeat && actions[e.code] === 'jump') jumpBuffer = .13;
        keys.add(e.code);
    });
    document.addEventListener('keyup', e => keys.delete(e.code));
    function updatePad() {
        const active = new Set(touches.values());
        for (const button of buttons) button.classList.toggle('held', active.has(button.dataset.key));
    }

    // Each thumb keeps its own pointer. The direction thumb can cross the
    // gap between arrows without releasing the independent jump button.
    const left = pad.querySelector('[data-key=left]');
    const right = pad.querySelector('[data-key=right]');
    pad.onpointerdown = e => {
        const button = e.target.closest('[data-key]');
        if (!button || mode !== 'play' || e.button !== 0) return;
        e.preventDefault();
        pad.setPointerCapture(e.pointerId);
        const key = button.dataset.key;
        touches.set(e.pointerId, key);
        if (key === 'jump') jumpBuffer = .13;
        updatePad();
    };
    pad.onpointermove = e => {
        const key = touches.get(e.pointerId);
        if (!key || key === 'jump') return;
        const target = key === 'left' ? right : left;
        const bounds = target.getBoundingClientRect();
        if (e.clientX >= bounds.left && e.clientX <= bounds.right &&
            e.clientY >= bounds.top - 12 && e.clientY <= bounds.bottom + 12) {
            touches.set(e.pointerId, target.dataset.key);
            updatePad();
        }
    };
    pad.onlostpointercapture = pad.onpointercancel = pad.onpointerup = e => {
        if (touches.delete(e.pointerId)) updatePad();
    };
    pad.oncontextmenu = e => e.preventDefault();

    function autoPause() {
        if (mode === 'play') pause();
    }
    window.addEventListener('blur', autoPause);
    document.addEventListener('visibilitychange', () => { if (document.hidden) autoPause(); });
    new MutationObserver(() => { if (main.inert) autoPause(); }).observe(main, { attributes: true, attributeFilter: ['inert'] });

    let needsDraw = true;
    function resize() {
        let width = 480;
        if (innerWidth < 716 && innerHeight >= innerWidth) {
            // Show more of the level on short screens so the pad stays in view.
            const body = getComputedStyle(document.body);
            const padding = parseFloat(body.paddingTop) + parseFloat(body.paddingBottom);
            const controls = main.offsetHeight - canvas.offsetHeight;
            const available = Math.max(1, innerHeight - padding - controls);
            const fit = Math.ceil(canvas.clientWidth * canvas.height / available);
            width = Math.min(480, Math.max(274, Math.round(innerWidth * .72), fit));
        }
        if (width === canvas.width) return;
        canvas.width = width;
        needsDraw = true;
        if (game) game.camera = cameraTarget();
    }
    window.addEventListener('resize', resize);
    resize();
    begin(0);
    let previous = performance.now(), accumulator = 0;
    // Fixed physics steps keep narrow platforms and fast landings
    // consistent across refresh rates. Ignore long background stalls.
    const step = 1 / 120;
    function frame(now) {
        accumulator += Math.min(.08, (now - previous) / 1000);
        previous = now;
        while (accumulator >= step) {
            if (mode === 'play' && !main.inert) {
                time += step;
                tick(step);
            }
            accumulator -= step;
        }
        if (mode === 'play' || needsDraw) {
            EmberArt.draw(game, time, reduced());
            needsDraw = false;
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
