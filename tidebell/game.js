(() => {
    const { rooms, gear, exits } = TideWorld;
    const el = id => document.getElementById(id);
    const canvas = el('world');
    const main = document.querySelector('main');
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = () => media.matches || GameSettings.get().reducedMotion;
    const saveKey = 'tidebell_island_v1';
    const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const same = (a, b) => a.x === b.x && a.y === b.y;
    const cell = a => ({ x: Math.round(a.x), y: Math.round(a.y) });
    const pixel = a => ({ x: a.x * 16 + 8, y: a.y * 16 + 8 });
    const tile = a => ({ x: Math.floor(a.x / 16), y: Math.floor(a.y / 16) });
    const at = (items, pos) => items.find(o => same(o, pos));
    const maxHealth = () => 4 + Number(has('vital')) + Number(has('shell'));
    const fresh = () => ({
        room: 4, hp: 4, pearls: 0, inventory: [], visited: [], bells: [], cleared: [], solved: [],
        taken: [], mirrors: [true, true, false, true], spawn: { x: 7, y: 7 }, won: false
    });
    let s = fresh();
    try {
        const previous = JSON.parse(localStorage.getItem(saveKey));
        if (previous && rooms[previous.room] && previous.spawn &&
            Object.keys(s).every(key => Array.isArray(s[key]) ? Array.isArray(previous[key]) : typeof previous[key] === typeof s[key])) {
            s = previous;
        }
    } catch { }
    let g, held, redraw = true, paused = false, equipped = 'blade', time = 0, saveFailed = false;
    const keys = new Set();
    const has = name => s.inventory.includes(name);
    const solved = () => s.solved.includes(s.room);
    const itemInfo = {
        ...gear, edge: ['Sunsteel', 'Your cutlass and maul now strike for one extra point of damage.'],
        vital: ['Moon fruit', 'You gained a permanent heart. Your health has been restored.'],
        shell: ['Pearl charm', 'A fifth pearl for the clasp, and your charm is ready. You gained a permanent heart.']
    };
    function save() {
        try { localStorage.setItem(saveKey, JSON.stringify(s)); }
        catch { saveFailed = true; }
    }
    function sound(from, to, duration = .16) {
        if (!GameSettings.get().sound) return;
        const audio = NeuroAudio.getContext();
        if (!audio) return;
        const o = audio.createOscillator(), vol = audio.createGain(), t = audio.currentTime;
        o.type = 'triangle';
        o.frequency.setValueAtTime(from, t);
        o.frequency.exponentialRampToValueAtTime(to, t + duration);
        vol.gain.setValueAtTime(.16, t);
        vol.gain.exponentialRampToValueAtTime(.001, t + duration);
        o.connect(vol).connect(audio.destination);
        o.start(); o.stop(t + duration);
    }
    function burst(pos, color = '#fff6a1') {
        if (reduced()) return;
        for (let i = 0; i < 10; i++)g.bits.push({ ...pixel(pos), vx: Math.random() * 75 - 38, vy: Math.random() * 75 - 38, life: .35, color });
    }
    function hint(text, seconds = 3) {
        el('hint').textContent = text;
        g.message = seconds;
    }
    function goal() {
        if (s.won) return 'The beacon is lit! Explore the remaining shores.';
        if (!has('blade')) return s.room === 4 ? 'Tap the golden chest to find your first weapon.' : 'Return to Bellhaven for the cutlass.';
        if (!has('wisp')) return 'Go west to Briar Lane. Cut through the thorns.';
        if (!s.bells.includes(0)) return 'Guide the wisp through the flowers at Fern Choir.';
        if (!has('line')) return 'Clear the crabs at Salt Pier, south of Bellhaven.';
        if (!has('maul')) return 'Cross Lily Pool with your line to find the maul.';
        if (!s.bells.includes(2)) return 'Smash through Cinder Pit to reach Kiln Hall.';
        if (!s.bells.includes(8)) return 'Direct the beam onto the bell at Glass Reef.';
        return 'Enter Beacon Hill through the north gate in Bellhaven.';
    }
    function localHint() {
        if ([0, 2, 8].includes(s.room)) {
            if (s.bells.includes(s.room)) return 'Bell restored. Open the map for your next stop.';
            if (solved()) return 'Tap the golden bell to ring it.';
            return ({
                0: has('wisp') ? 'Draw through flowers 1, 2 and 3 with the wisp.' : 'Find the wisp in Briar Lane to the south.',
                2: 'Push both blocks onto gold plates. The blue arrow resets.',
                8: 'Tap the mirrors to reflect light onto the bell.'
            })[s.room];
        }
        switch (s.room) {
            case 1: return s.won ? 'The island can hear the tide again.' : g.foes.length ? 'Dodge the red tiles and defeat the storm crab.' : 'Tap the beacon to call the tide home.';
            case 3: if (!has('blade')) return goal(); if (!has('wisp')) return 'Tap a thorn to cut it. Find the chest to the west.'; break;
            case 5: return has('maul') ? 'Tap cracked rocks to smash a path north.' : 'Find the maul across Lily Pool in the southwest.';
            case 6: return has('line') ? 'Tap a striped post to cross the water.' : 'Find the grappling line at Salt Pier to the east.';
            case 7: if (!has('line')) return g.foes.length ? 'Defeat both crabs to unlock the chest on the pier.' : 'Open the chest on the pier.'; break;
            case 9: return has('shell') ? 'The well restores your hearts.' : 'Trade five pearls for a permanent heart.';
            case 10: return has('edge') ? 'Sunsteel strengthens your melee weapons.' : g.foes.length ? 'Defeat the vault guards to unlock the chest.' : 'The guards are gone. Claim the treasure.';
            case 11: return 'Use the striped posts to explore both banks.';
        }
        return goal();
    }
    function updateHud() {
        TideArt.health(s.hp, maxHealth());
        el('place').textContent = g.room.name;
        el('pearls').textContent = s.pearls;
        el('bells').textContent = s.bells.length + '/3';
        for (const b of el('tools').children) {
            const key = b.dataset.tool, available = has(key);
            b.setAttribute('aria-pressed', available && equipped === key);
            b.setAttribute('aria-label', gear[key][0] + (available ? '' : ' locked'));
            b.querySelector('span').textContent = gear[key][0];
            b.classList.toggle('undiscovered', !available);
            TideArt.icon(b.querySelector('canvas'), key);
        }
        if (!g.message) hint(localHint(), 0);
    }
    function cancelInput() {
        held = null;
        keys.clear();
        g.trace = null;
        g.action = null;
        g.route = [];
    }
    function closePanel() {
        el('overlay').hidden = true;
        main.inert = false;
        paused = false;
        canvas.focus({ preventScroll: true });
        updateHud();
    }
    function panel(title, detail, icon, options = [['Continue']], map = false) {
        cancelInput();
        paused = true;
        redraw = true;
        main.inert = true;
        el('heading').textContent = title;
        el('detail').textContent = detail;
        el('portrait').hidden = !icon;
        if (icon) TideArt.icon(el('portrait'), icon);
        el('atlas').hidden = !map;
        el('options').replaceChildren();
        for (const [label, callback] of options) {
            const button = document.createElement('button');
            button.textContent = label;
            if (!el('options').childElementCount) button.className = 'primary';
            button.onclick = () => {
                if (el('overlay').inert) return;
                closePanel();
                callback?.();
            };
            el('options').append(button);
        }
        el('overlay').hidden = false;
        el('panel').scrollTop = 0;
        el('options').firstChild.focus({ preventScroll: true });
    }
    function pause() {
        if (paused || main.inert) return;
        panel('Paused', saveFailed ? 'Storage unavailable. This run is temporary.' : 'Your discoveries are saved on this device.', 'hero', [
            ['Resume'], ['How to play', help], ['New game', () => panel('Start over?', 'This erases your saved island and equipment.', 'bell', [
                ['Keep playing'], ['Erase and restart', () => { s = fresh(); equipped = 'blade'; enter(4, s.spawn); }]
            ])]
        ]);
    }
    function help() {
        panel('How to play', 'Tap to walk, talk, open a chest or use a tool. Hold and drag to steer. Tap an edge arrow to travel.\n\nSwipe to slash or tap a foe to approach and attack. Select Wisp and draw a path to throw it. Tap the tool again to put it away.\n\nKeyboard: arrows or WASD to move, Space to act, 1–4 for tools, M for map and P to pause.', 'hero');
    }
    function map() {
        el('atlas').replaceChildren();
        const here = s.room > 8 ? g.room.exits.S : s.room;
        rooms.slice(0, 9).forEach((room, id) => {
            const node = document.createElement('div');
            if (id === here) node.className = 'here';
            else if (!s.visited.includes(id)) node.className = 'unknown';
            node.textContent = (id === here ? '◆ ' : s.bells.includes(id) ? '✓ ' : '') + room.name;
            if (room.exits.E !== undefined) node.classList.add('east');
            if (room.exits.S !== undefined) node.classList.add('south');
            el('atlas').append(node);
        });
        panel('Island chart', goal() + '\n' + s.visited.length + ' / 12 places explored   •   ' + s.bells.length + ' / 3 bells\n' +
            (s.room > 8 ? 'Inside ' + g.room.name : '◆ You are here') + (has('edge') ? '   •   Sunsteel equipped' : ''), null, [['Back'], ['How to play', help]], true);
    }
    function earn(name) {
        if (has(name)) return;
        s.inventory.push(name);
        if (gear[name] && name !== 'wisp') equipped = name;
        if (name === 'vital' || name === 'shell') s.hp = maxHealth();
        g.message = 0;
        save(); updateHud();
        GlobalScore.add(25);
        panel(itemInfo[name][0] + ' found', itemInfo[name][1], gear[name] ? name : name === 'edge' ? 'blade' : 'heart');
    }

    function enter(id, spawn) {
        s.room = id;
        s.spawn = { ...spawn };
        if (!s.visited.includes(id)) s.visited.push(id);
        const room = rooms[id];
        g = {
            state: s, room, player: { ...spawn }, objects: [], water: [], route: [], foes: [], dangers: [], bits: [],
            shield: 1.2, hit: 0, slash: 0, cooldown: 0, face: 1, message: 0
        };
        cancelInput();
        const add = (kind, x, y, arg) => {
            const key = id + '-' + x + '-' + y;
            if (!s.taken.includes(key)) g.objects.push({ kind, x, y, arg, key });
        };
        room.objects.forEach(args => add(...args));
        room.tiles.forEach((row, y) => [...row].forEach((c, x) => {
            if (c === 'X' || c === 'K') add(c === 'X' ? 'thorn' : 'crack', x, y);
            if (c === '~') g.water.push([x, y]);
        }));
        if (!s.cleared.includes(id)) for (const [kind, x, y] of room.foes || []) {
            const max = ({ seed: 2, crab: 3, king: 16 })[kind];
            g.foes.push({ kind, x, y, hp: max, max, flash: 0, wait: .8 + g.foes.length * .3, round: 0 });
        }
        if (id === 2 && solved()) {
            const plates = g.objects.filter(o => o.kind === 'plate');
            g.objects.filter(o => o.kind === 'cube').forEach((o, i) => Object.assign(o, cell(plates[i])));
        }
        TideArt.prepare(room, id);
        if (id === 8) reflect();
        if (equipped === 'wisp') equipped = 'blade';
        save(); updateHud();
    }
    function travel(dir) {
        const target = g.room.exits[dir];
        if (target === undefined) return;
        if (target === 1 && s.bells.length < 3) return gateInfo();
        if (s.room > 8) {
            const [, x, y] = rooms[target].objects.find(([kind, , , destination]) => (kind === 'house' || kind === 'door') && destination === s.room);
            return enter(target, { x, y: y + 1 });
        }
        const opposite = { N: 'S', E: 'W', S: 'N', W: 'E' }[dir];
        const [x, y] = exits[opposite];
        enter(target, { x: x === 0 ? 1 : x === 14 ? 13 : x, y: y === 0 ? 1 : y === 10 ? 9 : y });
    }
    function gateInfo() {
        panel('The silent gate', 'Three bells open the way to Beacon Hill. You have rung ' + s.bells.length + ' of them.\n\n' + goal(), 'bell');
    }
    const objectsAt = p => g.objects.filter(o => same(o, p));
    const solid = o => !['pearl', 'post', 'plate'].includes(o.kind) && !(o.kind === 'gate' && s.bells.length === 3);
    function walkable(p) {
        const c = g.room.tiles[p.y]?.[p.x];
        if (!c || 'T#~r'.includes(c)) return false;
        if (s.room === 4 && p.x >= 2 && p.x <= 4 && p.y >= 1 && p.y <= 3) return false;
        return !objectsAt(p).some(solid);
    }
    function adjacent(p) {
        return directions.map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy }));
    }
    // Find a route to the target, or to a reachable stance for interaction.
    function path(start, accept) {
        const queue = [{ ...start, route: [] }], seen = new Set([start.y * 15 + start.x]);
        for (let i = 0; i < queue.length; i++) {
            const p = queue[i];
            if (accept(p)) return p.route;
            for (const next of adjacent(p)) {
                const key = next.y * 15 + next.x;
                if (seen.has(key) || !walkable(next)) continue;
                seen.add(key);
                queue.push({ ...next, route: [...p.route, next] });
            }
        }
        return null;
    }
    function go(test, action) {
        const start = cell(g.player);
        const route = path(start, test);
        if (!route) { hint('No clear path. Try another side.'); return; }
        // Keep moving forward if a drag updates the destination mid-step.
        if (distance(g.player, start) > .01 && (!route.length || distance(g.player, route[0]) >= 1)) route.unshift(start);
        g.route = route;
        g.action = action;
        if (!route.length) arrive();
    }
    function arrive() {
        const action = g.action;
        g.action = null;
        action?.();
    }
    function remove(o) {
        s.taken.push(o.key);
        g.objects = g.objects.filter(item => item !== o);
        burst(o);
        save();
    }
    function collect(pearl) {
        s.pearls++;
        remove(pearl);
        sound(870, 1550);
        updateHud();
        hint(has('shell') ? 'Pearl collected.' : 'Pearl collected. Trade five at Shell House.', 2);
    }
    function onTile() {
        const pearl = at(g.objects, g.player);
        if (pearl?.kind === 'pearl') collect(pearl);
    }
    function push(o) {
        if (solved()) return;
        const p = cell(g.player);
        const to = { x: 2 * o.x - p.x, y: 2 * o.y - p.y };
        if (!walkable(to) || to.y === 10) {
            hint('Blocked. Try another side or tap the blue reset arrow.');
            return;
        }
        Object.assign(o, to);
        sound(160, 70);
        if (g.objects.filter(b => b.kind === 'plate').every(b => objectsAt(b).some(c => c.kind === 'cube'))) solve();
    }
    function solve() {
        if (solved()) return;
        s.solved.push(s.room);
        save();
        sound(350, 1300, .45);
        burst(g.objects.find(o => o.kind === 'bell'));
        hint('The bell is awake. Tap it to ring it!', 4);
    }
    function reflect() {
        const { objects } = g;
        let { x, y } = objects.find(o => o.kind === 'light'), dx = 1, dy = 0;
        g.beam = [pixel({ x, y })];
        for (let i = 0; i < 60; i++) {
            x += dx; y += dy;
            if (x < 0 || x > 14 || y < 0 || y > 10) break;
            g.beam.push(pixel({ x, y }));
            const o = at(objects, { x, y });
            if (o?.kind === 'bell') { solve(); break; }
            if (o?.kind === 'mirror') {
                const flip = s.mirrors[o.arg] ? 1 : -1;
                [dx, dy] = [dy * flip, dx * flip];
            }
        }
    }
    function interact(o) {
        const { kind, arg } = o;
        switch (kind) {
            case 'house': case 'door': enter(arg, { x: 7, y: 8 }); break;
            case 'keeper':
                panel('Ivo, harbor keeper', 'The storm stole our lighthouse song. Ring the bells at Fern Choir, Kiln Hall and Glass Reef to open the north gate.\n\n' + goal(), 'keeper');
                break;
            case 'trader':
                if (has('shell')) panel('Mara, pearl diver', 'The charm suits you. Take a drink at the well before you leave.', 'trader');
                else if (s.pearls < 5) panel('Mara, pearl diver', 'Bring me five pearls and I’ll weave a charm for an extra heart. You have ' + s.pearls + '.', 'trader');
                else panel('Pearl charm', 'Trade five pearls for an extra heart?', 'heart', [['Trade', () => { s.pearls -= 5; earn('shell'); }], ['Later']]);
                break;
            case 'well':
                s.hp = maxHealth(); save(); updateHud(); burst(o, '#76f6ff'); sound(440, 880);
                hint('Fresh water restored all your hearts.');
                break;
            case 'chest':
                if (has(arg)) { hint('This chest is empty.'); break; }
                if ((arg === 'line' || arg === 'edge') && g.foes.length) { hint('Defeat the guards to open this chest.'); break; }
                earn(arg); break;
            case 'thorn': case 'crack': strike(o); break;
            case 'gate': s.bells.length === 3 ? travel('N') : gateInfo(); break;
            case 'post':
                if (!has('line')) { hint('Find the grappling line at Salt Pier.'); break; }
                g.hook = o; sound(220, 720); break;
            case 'mirror':
                if (solved()) break;
                s.mirrors[arg] = !s.mirrors[arg];
                sound(420, 310); reflect(); save(); break;
            case 'light': hint('Rotate the mirrors to send the beam to the bell.'); break;
            case 'reset':
                if (!solved()) enter(2, { x: 7, y: 9 });
                break;
            case 'cube': push(o); break;
            case 'bloom': hint(localHint()); break;
            case 'tablet':
                panel(g.room.name, ({
                    0: 'Select the wisp. Trace one unbroken path through the three flowers in number order, then lift your finger.',
                    2: 'Stand next to a blue block. Tap it to push it one step away from you. Cover both gold plates. Tap the blue arrow to start again.',
                    8: 'Each mirror turns the light by a quarter turn. Tap the mirrors in the path of the beam until it reaches the bell.'
                })[s.room], 'tablet'); break;
            case 'bell':
                if (s.bells.includes(s.room)) { hint('This bell is already ringing.'); break; }
                if (!solved()) { hint(localHint()); break; }
                s.bells.push(s.room); s.hp = maxHealth(); g.message = 0;
                save(); updateHud(); GlobalScore.add(100);
                panel('Bell ' + s.bells.length + ' of 3', 'The chime rolls across the sea. Your hearts are full.\n\n' + goal(), 'bell'); break;
            case 'beacon':
                if (g.foes.length) { hint('Defeat the storm crab first.'); break; }
                if (!s.won) {
                    s.won = true; g.message = 0; save(); GlobalScore.add(250);
                    panel('The tide returns', 'The three bells sing together. The storm lifts and fishing boats follow the beam home.\n\n' + s.visited.length + ' of 12 places explored. Your island stays open.', 'bell', [['Keep exploring']]);
                } else hint('The beacon shines over Bellhaven.');
                break;
        }
    }

    function equip(key) {
        if (paused || main.inert || g.hook || g.flight) return;
        if (!has(key)) {
            hint(({
                blade: 'Find the cutlass in Bellhaven.', wisp: 'Find the wisp in Briar Lane.',
                line: 'Find the line at Salt Pier.', maul: 'Find the maul across Lily Pool.'
            })[key]);
            return;
        }
        cancelInput();
        equipped = equipped === key ? 'blade' : key;
        updateHud();
        hint(({
            blade: 'Swipe to slash or tap a target.', wisp: 'Draw a path, then lift to send the wisp.',
            line: 'Tap a striped post to cross water or a pearl to reel it in.', maul: 'Tap cracked rocks or swipe for a heavy strike.'
        })[equipped], equipped === 'wisp' ? 0 : 3);
    }
    for (const [key, [name]] of Object.entries(gear)) {
        const b = document.createElement('button'), icon = document.createElement('canvas');
        b.dataset.tool = key; b.title = name;
        icon.width = icon.height = 16;
        b.append(icon, document.createElement('span'));
        b.onclick = () => equip(key);
        el('tools').append(b);
    }
    function hurtFoe(e, damage) {
        if (!g.foes.includes(e)) return;
        e.hp -= damage; e.flash = .17;
        burst(e, '#ffb65a');
        if (e.hp > 0) return;
        g.foes = g.foes.filter(enemy => enemy !== e);
        g.dangers = g.dangers.filter(d => d.source !== e);
        if (!g.foes.length) {
            s.cleared.push(s.room);
            save();
            hint(localHint());
        }
    }
    function strike(target) {
        if (g.cooldown > 0) return;
        if (target?.kind === 'crack' && !has('maul')) { hint('This rock needs a maul. Look across Lily Pool.'); return; }
        if (!has('blade') && !has('maul')) { hint('Find the cutlass in Bellhaven first.'); return; }
        const heavy = target?.kind === 'crack' || equipped === 'maul';
        g.cooldown = heavy ? .48 : .28;
        g.slash = .18;
        g.heavy = heavy;
        sound(heavy ? 240 : 620, 60);
        GameSettings.vibrate(12);
        for (const e of g.foes) {
            if (distance(g.player, e) <= 1.85) hurtFoe(e, (heavy ? 3 : 2) + Number(has('edge')));
        }
        for (const o of g.objects) {
            if (distance(g.player, o) > 1.5) continue;
            if (o.kind === 'thorn' && has('blade') || o.kind === 'crack' && has('maul') && heavy) remove(o);
        }
    }
    function damage() {
        if (g.shield > 0) return;
        g.shield = 1.2;
        g.hit = .45;
        s.hp--;
        sound(260, 45, .3);
        GameSettings.vibrate(55);
        updateHud();
        if (s.hp) { save(); return; }
        s.hp = maxHealth();
        enter(4, { x: 7, y: 7 });
        panel('Washed ashore', 'Ivo carried you back to Bellhaven. You kept your equipment, pearls and bells.', 'keeper');
    }
    function enemies(dt) {
        for (const e of g.foes) {
            e.flash = Math.max(0, e.flash - dt);
            e.wait -= dt;
            if (e.wait > 0) continue;
            const boss = e.kind === 'king';
            const player = cell(g.player), gap = distance(e, player);
            if (!boss && gap > 5) continue;
            e.wait = boss ? .94 : e.kind === 'seed' ? 1.15 : 1.35;
            if (gap <= 1.6 || boss && e.round % 2 === 0) {
                const tiles = [player];
                if (boss) tiles.push(...adjacent(player).filter(walkable));
                g.dangers.push({ tiles, source: e, wait: boss ? .65 : .75 });
                e.round++;
            } else {
                const route = path(e, p => same(p, player));
                if (route?.length && !at(g.foes, route[0])) Object.assign(e, route[0]);
                e.round++;
            }
        }
        for (const d of g.dangers) {
            d.wait -= dt;
            if (d.wait <= 0) {
                burst(d.tiles[0], '#ff7859');
                if (d.tiles.some(a => distance(a, g.player) < .78)) damage();
                if (paused) return;
            }
        }
        g.dangers = g.dangers.filter(d => d.wait > 0);
    }

    // Resample the gesture at pixel scale, so even a fast stroke intersects
    // every flower on its path. Only the outward flight counts for the puzzle.
    function launch(points) {
        const path = [pixel(g.player), ...points];
        g.flight = { ...path[0], path, index: 1, hits: new Set(), order: [], back: false };
        equipped = 'blade';
        g.trace = null;
        g.message = 0; updateHud(); sound(350, 930, .24);
    }
    function fly(dt) {
        const f = g.flight;
        let budget = dt * 200;
        while (budget > 0) {
            const dest = f.path[f.index];
            if (!dest) {
                if (f.back) { g.flight = null; return; }
                if (s.room === 0 && !solved()) {
                    if (f.order.join('') === '123') solve();
                    else hint('Try again. Trace 1 → 2 → 3 in one throw.');
                }
                f.back = true;
                f.index = 1;
                f.path.reverse();
                f.hits.clear();
                continue;
            }
            const d = distance(f, dest);
            if (d < .1) { f.index++; continue; }
            const step = Math.min(2, d, budget);
            f.x += (dest.x - f.x) * step / d;
            f.y += (dest.y - f.y) * step / d;
            budget -= step;
            for (const e of g.foes) if (!f.hits.has(e) && distance(pixel(e), f) < 12) {
                f.hits.add(e); hurtFoe(e, 1);
            }
            if (!f.back) for (const o of g.objects) {
                if (o.kind !== 'bloom' || f.order.includes(o.arg) || distance(pixel(o), f) > 12) continue;
                f.order.push(o.arg);
                burst(o); sound(450, 780);
            }
        }
    }
    function exitAt(pos) {
        return Object.keys(g.room.exits).find(dir => {
            const [x, y] = exits[dir]; return pos.x === x && pos.y === y;
        });
    }
    function tap(pos) {
        const dir = exitAt(pos);
        if (dir) {
            if (s.room === 4 && dir === 'N' && s.bells.length < 3) return gateInfo();
            return go(p => same(pos, p), () => travel(dir));
        }
        const pearl = at(g.objects, pos);
        if (equipped === 'line' && pearl?.kind === 'pearl' && distance(pos, g.player) <= 6.25) {
            g.cast = { ...pos, life: .22 };
            return collect(pearl);
        }
        const foe = at(g.foes, pos) || g.foes.find(e => e.kind === 'king' && distance(e, pos) <= 1);
        if (foe) return go(p => distance(p, foe) <= 1.5, () => strike(foe));
        const o = objectsAt(pos).find(o => !['plate', 'pearl'].includes(o.kind)) ||
            g.objects.find(o => o.kind === 'house' && Math.abs(o.x - pos.x) <= 1 && pos.y >= 1 && pos.y <= 3);
        if (!o) {
            if (walkable(pos)) go(p => same(p, pos));
            else hint(g.room.tiles[pos.y]?.[pos.x] === '~' ? 'Look for striped posts to cross deep water.' : 'Tap a clear patch of ground.');
            return;
        }
        if (['mirror', 'light', 'reset', 'gate', 'bloom'].includes(o.kind)) return interact(o);
        if (o.kind === 'post') {
            if (!has('line')) return interact(o);
            return go(p => distance(p, o) <= 6.25, () => interact(o));
        }
        if (o.kind === 'cube' && distance(cell(g.player), o) !== 1) {
            return go(p => distance(p, o) === 1, () => hint('Tap the block again to push it away from you.'));
        }
        go(p => distance(p, o) === 1, () => interact(o));
    }

    function point(e) {
        const bounds = canvas.getBoundingClientRect();
        return {
            x: Math.max(0, Math.min(239, (e.clientX - bounds.left) * 240 / bounds.width)),
            y: Math.max(0, Math.min(175, (e.clientY - bounds.top) * 176 / bounds.height))
        };
    }
    function steer(to) {
        const pos = tile(to);
        const dir = exitAt(pos);
        if (walkable(pos)) go(p => same(p, pos), dir ? () => travel(dir) : null);
    }
    canvas.onpointerdown = e => {
        if (held || paused || g.hook || e.button !== 0) return;
        e.preventDefault();
        canvas.setPointerCapture(e.pointerId);
        const start = point(e);
        held = { id: e.pointerId, start, to: start, age: 0 };
        g.action = null;
        g.route = [];
        if (equipped === 'wisp' && !g.flight) g.trace = [start];
    };
    canvas.onpointermove = e => {
        if (e.pointerId !== held?.id) return;
        held.to = point(e);
        if (g.trace && distance(held.to, g.trace.at(-1)) >= 2) {
            g.trace.push(held.to);
            if (g.trace.length === 300) {
                launch(g.trace);
                held = null;
            }
        }
    };
    canvas.onpointerup = e => {
        if (e.pointerId !== held?.id) return;
        const to = point(e), press = held;
        held = null;
        if (g.trace) return launch([...g.trace, to]);
        if (press.age < .24 && distance(press.start, to) > 11) {
            g.face = press.start.x > to.x ? -1 : 1;
            strike();
        } else if (press.age < .24 || distance(press.start, to) < 7) tap(tile(to));
        else { g.route = []; g.action = null; }
    };
    canvas.onlostpointercapture = canvas.onpointercancel = e => {
        if (held?.id === e.pointerId) cancelInput();
    };
    canvas.oncontextmenu = e => e.preventDefault();
    const movement = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };
    document.addEventListener('keydown', e => {
        if (e.ctrlKey || e.altKey || e.metaKey || el('overlay').inert) return;
        if (paused) {
            if (e.code === 'Escape') closePanel();
            return;
        }
        if (main.inert || e.repeat) return;
        const key = e.code;
        if (key === 'Escape' || key === 'KeyP') pause();
        else if (key === 'KeyM') map();
        else if (key in movement) { keys.add(key); e.preventDefault(); }
        else if (/^Digit[1-4]$/.test(key)) equip(Object.keys(gear)[Number(key.slice(-1)) - 1]);
        else if (key === 'Space' && !e.target.closest('button,a')) {
            e.preventDefault();
            const nearby = g.objects.filter(o => solid(o) && distance(o, g.player) <= 1.1);
            if (g.foes.some(o => distance(o, g.player) <= 1.85)) strike();
            else if (nearby.length) tap(nearby[0]);
            else strike();
        }
    });
    document.addEventListener('keyup', e => keys.delete(e.code));
    function walk(dt) {
        if (g.hook) {
            const d = distance(g.player, g.hook);
            if (d < dt * 18) {
                Object.assign(g.player, cell(g.hook)); g.hook = null; burst(g.player);
            } else {
                g.player.x += (g.hook.x - g.player.x) * dt * 18 / d;
                g.player.y += (g.hook.y - g.player.y) * dt * 18 / d;
            }
            return;
        }
        if (held && !g.trace) {
            held.age += dt;
            if (held.age >= .24 && !same(held.last || {}, tile(held.to))) {
                held.last = tile(held.to);
                steer(held.to);
            }
        }
        if (!g.route.length && keys.size) {
            const index = movement[[...keys].at(-1)];
            const pos = adjacent(cell(g.player))[index];
            if (walkable(pos)) {
                g.route = [pos];
                const dir = exitAt(pos);
                if (dir) g.action = () => travel(dir);
            }
        }
        if (!g.route.length) return;
        const dest = g.route[0], p = g.player, d = distance(p, dest);
        if (dest.x !== p.x) g.face = dest.x > p.x ? 1 : -1;
        const step = dt * 6.4;
        if (d <= step) {
            Object.assign(p, dest);
            g.route.shift();
            onTile();
            if (!g.route.length) arrive();
        } else {
            p.x += (dest.x - p.x) * step / d;
            p.y += (dest.y - p.y) * step / d;
        }
    }
    function tick(dt) {
        time += dt;
        if (g.message > 0) {
            g.message -= dt;
            if (g.message <= 0) hint(localHint(), 0);
        }
        for (const key of ['shield', 'hit', 'slash', 'cooldown']) g[key] = Math.max(0, g[key] - dt);
        walk(dt);
        if (paused) return;
        if (g.flight) fly(dt);
        if (g.cast) {
            g.cast.life -= dt;
            if (g.cast.life <= 0) g.cast = null;
        }
        enemies(dt);
        for (const bit of g.bits) {
            bit.x += bit.vx * dt; bit.y += bit.vy * dt; bit.life -= dt;
        }
        if (g.bits.length) g.bits = reduced() ? [] : g.bits.filter(b => b.life > 0);
    }
    el('sound').onclick = () => { GameSettings.toggle('sound'); sound(450, 810); };
    GameSettings.subscribe(settings => el('sound').setAttribute('aria-pressed', settings.sound));
    el('btnToggleFullscreen').onclick = toggleFullscreen;
    el('pause').onclick = pause;
    el('map').onclick = map;
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
    enter(s.room, s.spawn);
    let previous = performance.now();
    function frame(now) {
        const dt = Math.min(.06, (now - previous) / 1000);
        previous = now;
        if (!paused && !main.inert) tick(dt);
        if ((!paused && !main.inert) || redraw) {
            TideArt.draw(g, reduced() ? 0 : time);
            redraw = false;
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
