// The world is drawn on a 252-pixel-high grid. Cache scenery in separate
// repeating strips so the camera can move each layer at its own speed.
const EmberArt = (() => {
    const world = document.getElementById('world');
    let ctx = world.getContext('2d');
    const ink = '#231b38';
    const rect = (x, y, w, h, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };

    function sprite(rows, colors, x, y) {
        rows.forEach((row, j) => {
            for (let i = 0; i < row.length; i++) {
                if (colors[row[i]]) rect(x + i, y + j, 1, 1, colors[row[i]]);
            }
        });
    }

    // Five-bit rows, with extra weight on the title.
    const glyphs = {
        E: [31, 16, 16, 30, 16, 16, 31], M: [17, 27, 21, 21, 17, 17, 17],
        B: [30, 17, 17, 30, 17, 17, 30], R: [30, 17, 17, 30, 20, 18, 17],
        H: [17, 17, 17, 31, 17, 17, 17], O: [14, 17, 17, 17, 17, 17, 14],
        P: [30, 17, 17, 30, 16, 16, 16], '-': [0, 0, 0, 14, 0, 0, 0],
        0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14],
        2: [14, 17, 1, 2, 4, 8, 31], 3: [30, 1, 1, 14, 1, 1, 30],
        4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 16, 30, 1, 1, 30],
        6: [14, 16, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8],
        8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 1, 14]
    };
    function lettering(text, x, y, color, weight = 1) {
        for (const c of text) {
            glyphs[c].forEach((bits, j) => {
                for (let i = 0; i < 5; i++) {
                    if (bits & (16 >> i)) rect(x + i, y + j, weight, 1, color);
                }
            });
            x += 5 + weight + (weight > 1 ? 1 : 0);
        }
    }
    ctx = document.getElementById('logo').getContext('2d');
    lettering('EMBER', 1, 2, '#7182a2', 2);
    lettering('EMBER', 1, 0, '#fff9eb', 2);
    lettering('HOP', 46, 2, '#c54b2c', 2);
    lettering('HOP', 46, 0, '#ffb139', 2);
    ctx = world.getContext('2d');

    let seed;
    function rand(n) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return Math.floor(seed / 4294967296 * n);
    }
    function oval(x, y, rx, ry, color) {
        for (let j = -ry; j <= ry; j += 2) {
            const w = Math.round(Math.sqrt(1 - (j / ry) ** 2) * rx);
            rect(x - w, y + j, 2 * w, 2, color);
        }
    }
    function cloud(x, y, s, shade, highlight) {
        const puffs = [[0, 0, 9], [12, -6, 12], [26, -12, 16], [42, -4, 11], [51, 0, 8]];
        for (const [dy, color] of [[4, shade], [0, highlight]]) {
            for (const [a, b, r] of puffs) {
                oval(x + a * s, y + b * s + dy, Math.round(r * s), Math.round(r * s), color);
            }
            rect(x - 13 * s, y + dy, Math.round(77 * s), 5, color);
        }
        rect(x - 22 * s, y + 6, Math.round(18 * s), 2, shade);
        rect(x + 53 * s, y + 10, Math.round(20 * s), 2, shade);
    }

    const palettes = [
        ['#44b4fa', '#b0f1ff', '#fff7c3', '#b4e6fa', '#88c8ee', '#6daee0', '#53b6bc', '#238b94'],
        ['#9668d9', '#ffb096', '#ffeaaf', '#ffe0c7', '#da9cbd', '#b17db1', '#826da6', '#654d85'],
        ['#192960', '#655bb3', '#ffacc4', '#a5a6ea', '#6d72bd', '#454999', '#374980', '#283566']
    ];
    function sky(stage) {
        const [top, mid, low, shade, rock, shadow] = palettes[stage];
        const grad = ctx.createLinearGradient(0, 0, 0, 184);
        grad.addColorStop(0, top);
        grad.addColorStop(.7, mid);
        grad.addColorStop(1, low);
        rect(0, 0, 600, 252, grad);
        if (stage === 2) {
            for (let i = 0; i < 100; i++) rect(rand(600), rand(110), 1, 1, 'white');
        }
        oval(376, 58, 25, 25, '#ffffdb44');
        oval(376, 58, 20, 20, '#fffbd1');
        if (stage === 2) oval(385, 52, 17, 17, '#4a4a9e');
        const highlight = ['#fffdf0', '#fff4cf', '#cec6fe'][stage];
        cloud(34, 68, 1.2, shade, highlight);
        cloud(173, 43, .6, shade, highlight);
        cloud(315, 77, .7, shade, highlight);
        cloud(449, 51, 1.4, shade, highlight);
        cloud(254, 102, 1.25, shade, highlight);
        cloud(111, 109, .8, shade, highlight);
        // Snowfields follow the two sides of each ridge.
        for (const [x, y, w] of [[35, 104, 100], [157, 89, 118], [297, 117, 90], [460, 93, 115], [538, 118, 65], [220, 68, 119]]) {
            for (let i = -w; i < w; i += 2) {
                const d = Math.abs(i) / w;
                const edge = Math.round((y + d * (186 - y) + Math.sin(i / 7) * 3 + rand(3)) / 2) * 2;
                const lit = i < Math.sin(d * 11) * 6;
                rect(x + i, edge, 2, 200 - edge, lit ? rock : shadow);
                const snow = Math.round((y + 24 + Math.sin(i / 4) * 5 + Math.sin(i / 10) * 6 + rand(4) - edge) / 2) * 2;
                if (snow > 0) rect(x + i, edge, 2, snow, lit ? highlight : shade);
            }
        }
        const haze = ctx.createLinearGradient(0, 90, 0, 180);
        haze.addColorStop(0, '#ffffff00');
        haze.addColorStop(1, mid + 'db');
        rect(0, 90, 600, 115, haze);
        for (const x of [130, 143, 154, 292, 306]) {
            const y = 60 + rand(16);
            rect(x, y, 2, 1, shadow);
            rect(x + 2, y + 1, 2, 1, shadow);
            rect(x + 4, y + 2, 1, 1, shadow);
            rect(x + 5, y + 1, 2, 1, shadow);
            rect(x + 7, y, 2, 1, shadow);
        }
    }

    function woods(stage) {
        for (let i = 0; i < 2; i++) {
            const color = palettes[stage][6 + i];
            for (let x = 0; x < 600; x += 3) {
                const y = Math.round(161 + 25 * i + 10 * Math.sin(x * Math.PI / 100 + i * 2) + 5 * Math.sin(x * Math.PI / 60));
                rect(x, y, 3, 252 - y, color);
                const h = rand(12 + i * 9) + 5;
                for (let j = 0; j < h; j += 2) {
                    const w = Math.floor(j / 5 + (j % 6) / 3);
                    rect(x - w, y - h + j, w * 2 + 1, 2, color);
                }
            }
        }
    }

    function leaves(x, y, r) {
        const colors = ['#125458', '#13734d', '#20a94b', '#76d735', '#c6ef4d'];
        const lumps = [[0, 0, r], [-r * .6, 1, r * .64], [r * .63, 2, r * .57], [r * .2, -r * .4, r * .65]];
        for (let layer = 0; layer < colors.length; layer++) {
            for (const [dx, dy, size] of lumps) {
                const radius = Math.round(size * (1 - layer * .115));
                const cx = x + dx - layer * r * .055;
                const cy = y + dy - layer * r * .108;
                oval(cx, cy, radius, Math.ceil(radius * .73), colors[layer]);
                for (let i = 0; i < radius; i++) {
                    const angle = rand(64) / 10;
                    const px = cx + Math.cos(angle) * radius;
                    const py = cy + Math.sin(angle) * radius * .71;
                    rect(px, py, 2 + rand(3), 2 + rand(3), colors[layer]);
                    if (r > 20 && layer > 0) {
                        rect(px - 3, py - 3, 3, 2, colors[layer - 1]);
                        rect(px - 1, py - 5, 4, 2, colors[layer]);
                    }
                }
            }
        }
    }
    function tree(x, y, height) {
        for (let i = 0; i < height; i++) {
            const w = 7 + Math.max(0, 10 - i);
            const dx = Math.round(2 * Math.sin(i / 13));
            rect(x - w + dx, y - i, w * 2, 1, '#533044');
            rect(x - w + dx + 2, y - i, w, 1, '#99503d');
            rect(x - w + dx + 3, y - i, 2, 1, '#df8948');
            for (const sign of [-1, 1]) {
                const branch = i - Math.floor(height * .34) + 4 * sign;
                if (branch < 0 || branch > height * .56) continue;
                const bx = x + sign * branch * .65;
                rect(bx - 4, y - i, 9, 1, '#533044');
                rect(bx - 3, y - i, 5, 1, '#99503d');
                rect(bx - 3, y - i, 1, 1, '#df8948');
            }
        }
        leaves(x - 21, y - height + 27, 26);
        leaves(x + 24, y - height + 25, 23);
        leaves(x + 2, y - height, 32);
    }

    function ground(length, y, floating) {
        const height = floating ? 18 : 252 - y;
        rect(0, 0, length, height, '#502b40');
        // Staggered rock courses with chipped corners and inset highlights.
        for (let j = 7; j < height; j += 10) {
            for (let i = rand(12) - 15; i < length;) {
                const w = 10 + rand(12);
                const c = ['#a94d32', '#bf6033', '#8c4234', '#a75036'][rand(4)];
                rect(i + 1, j, w - 2, 9, c);
                rect(i, j + 2, w, 5, c);
                rect(i + 2, j, w - 6, 2, '#db7b40');
                rect(i + 3, j + 2, 3, 1, '#ffad59');
                rect(i + 4, j + 7, w - 6, 2, '#763438');
                rect(i + rand(w - 3), j + 4, 3, 2, '#873b32');
                i += w + 1;
            }
        }
        rect(0, 0, length, 10, '#542c33');
        for (let i = 0; i < length; i += 3) {
            const h = 6 + rand(4);
            rect(i, 0, 3, h + 1, '#155035');
            rect(i, 0, 3, h - 1, '#269c37');
            rect(i, 0, 3, 3 + rand(3), '#81da26');
            rect(i, 0, 3, 2, '#dfff60');
        }
        for (let i = 3; i < length; i += 33 + rand(45)) {
            for (let j = 6; j < 10 + rand(height - 6); j += 3) {
                rect(i, j, 2, 4, '#205832');
                rect(i + (j % 2 ? -2 : 1), j, 3, 2, '#5fba25');
            }
        }
        rect(0, height - 2, length, 2, '#4a2936');
    }
    function flower(x, y) {
        rect(x, y - 8, 1, 8, '#185b37');
        rect(x - 2, y - 4, 2, 2, '#9bdb26');
        rect(x + 1, y - 5, 2, 2, '#a7df22');
        const c = ['#fffceb', '#fffceb', '#ffa6bf', '#ffdd43'][rand(4)];
        rect(x - 3, y - 9, 7, 3, c);
        rect(x - 1, y - 11, 3, 7, c);
        rect(x - 1, y - 9, 3, 3, '#ff902e');
    }

    function surface(w, h, draw) {
        const layer = document.createElement('canvas');
        layer.width = w;
        layer.height = h;
        const previous = ctx;
        ctx = layer.getContext('2d');
        draw();
        ctx = previous;
        return layer;
    }
    let layers, terrain;
    function prepare(level, stage) {
        seed = 21;
        layers = [sky, woods].map(draw => surface(600, 252, () => draw(stage)));
        terrain = surface(level.end + 160, 252, () => {
            for (const { x, y, w, ledge } of level.platforms) {
                if (!ledge) {
                    if (w > 180) tree(x + 14, y, 96 + rand(32));
                    for (let i = 4; i < w; i += 60 + rand(52)) leaves(x + i, y, 8 + rand(9));
                }
                for (let i = 1; i < w - 3; i += 2 + rand(6)) {
                    const h = 1 + rand(4);
                    rect(x + i, y - h, 2, h, '#76c62a');
                    if (rand(7) === 0) flower(x + i, y);
                }
                ctx.drawImage(surface(w, ledge ? 18 : 252 - y, () => ground(w, y, ledge)), x, y);
            }
            // Wooden trail marker.
            rect(110, 182, 6, 28, '#4a2630');
            rect(112, 182, 2, 28, '#b76536');
            rect(100, 181, 26, 18, '#502633');
            rect(102, 183, 22, 14, '#c36a2f');
            rect(102, 183, 22, 2, '#ffbe5d');
            rect(106, 189, 13, 3, '#fff6d0');
            for (let i = 0; i < 5; i++) rect(114 + i, 185 + i, 3, 11 - 2 * i, '#fff6d0');
        });
    }

    const foxColors = { k: ink, o: '#ff7221', y: '#ffbd42', r: '#bf3925', w: '#fff9dc', s: '#52f6ed', b: '#02859c' };
    const head = [
        '..kk.........kk..',
        '..kokk......kok..',
        '..kryokk..kkyrk..',
        '..krwoykkkyowrk..',
        '..krooyyyyoorrk..',
        '.kooyyyyyyyyook..',
        '.koyyooooooooook.',
        'koooowoooooowook.',
        'koookkoooookkook.',
        'krookkoooookkook.',
        'kwwwkkoowwwkkwwk.',
        '.kwwwwwkkkwwwwk..',
        '..kkwwwwkwwwwk...',
        '....kkkkkkkkk....'
    ];
    const tail = [
        'kkkkk......',
        'kwwwwkk....',
        'kwwwwyokk..',
        'kwywyooook.',
        '.koyoooookk',
        '.kkoooorrkk',
        '..kkrrrkk..',
        '....kkkk...'
    ];
    function fox(p, t, invulnerable) {
        const run = Math.abs(p.vx) > 10;
        const step = run && p.grounded ? Math.floor(t * 13) % 2 : 0;
        const bob = p.grounded && !run ? Math.floor(t * 2) % 2 : step;
        ctx.save();
        ctx.translate(Math.round(p.x), Math.round(p.y));
        ctx.scale(p.face, 1);
        if (invulnerable) ctx.globalAlpha = .55;
        sprite(tail, foxColors, -15, -11 + bob);
        rect(-6, -11, 12, 9, ink);
        rect(-5, -9, 10, 6, foxColors.o);
        rect(1, -9, 4, 6, foxColors.w);
        const stride = !p.grounded || step ? 2 : 0;
        rect(-5 - stride, -4, 5, 4, ink);
        rect(2 + stride, -4, 5, 4, ink);
        sprite(head, foxColors, -6, -23 + bob);
        rect(-7, -11 + bob, 13, 3, ink);
        rect(-6, -10 + bob, 11, 2, foxColors.s);
        rect(-9, -10 + bob, 4, 2, foxColors.b);
        rect(-12, -9 + bob, 5, 2, foxColors.s);
        ctx.restore();
    }
    const slime = [
        '....kk........kk....',
        '....kwkk....kkwk....',
        '...kkyykkkkkkyykk...',
        '...kppllllllllppk...',
        '..kplwwlpppppppppk..',
        '..kplwpppppppppppk..',
        '.kpplpkppppppkppppk.',
        '.kpppwkkppppkkwpppk.',
        'kppppwkkppppkkwppppk',
        'kvpppwwwppppwwwpppvk',
        'kvvppppppppppppppvvk',
        '.kvvvvvvvvvvvvvvvvk.',
        '..kkkkkkkkkkkkkkkk..'
    ];
    function coin(x, y) {
        sprite([
            '...oooo...', '..oyyyyo..', '.oywwyyyo.', 'oywwoggnyo',
            'oywygngnyo', 'oyyygngnyo', 'oyyygngnyo', 'ongygngnyo',
            '.onyggnyo.', '..onnnno..', '...oooo...'
        ], { o: '#9d420c', y: '#ffdf17', w: '#ffffd4', g: '#ffb000', n: '#ef8504' }, x - 5, y - 5);
    }
    function block(b) {
        const x = b.x - 10, y = b.y - Math.round(3 * Math.sin(b.bump * Math.PI));
        rect(x, y, 20, 20, '#65283c');
        rect(x + 1, y + 1, 18, 18, b.used ? '#955443' : '#ef6924');
        rect(x + 2, y + 2, 16, 14, b.used ? '#a96d57' : '#ffac24');
        rect(x + 2, y + 1, 16, 2, b.used ? '#e59969' : '#fff187');
        for (const i of [2, 16]) for (const j of [3, 15]) rect(x + i, y + j, 2, 2, '#8d3c29');
        if (!b.used) sprite([
            '.....w.....', '....www....', '....www....', 'wwwwwwwwwww',
            '.wwwwwwwww.', '..wwwwwww..', '..wwwwwww..', '..www.www..',
            '.ww.....ww.', '.w.......w.'
        ], { w: '#fffadd' }, x + 5, y + 5);
    }
    function lantern({ x, y, lit }) {
        rect(x - 2, y - 40, 4, 40, ink);
        rect(x - 9, y - 36, 18, 19, ink);
        rect(x - 6, y - 40, 12, 5, ink);
        rect(x - 7, y - 34, 14, 14, lit ? '#ff9529' : '#777698');
        rect(x - 4, y - 32, 8, 10, lit ? '#fff36c' : '#b5c8e3');
        rect(x - 2, y - 30, 4, 6, 'white');
    }
    function flag(x, y, t) {
        rect(x - 2, y - 72, 4, 72, ink);
        rect(x - 1, y - 72, 2, 70, '#fff6cf');
        for (let i = 0; i < 31; i++) {
            const h = Math.round(2 * Math.sin(i * .22 - t * 6));
            rect(x + 2 + i, y - 68 + h, 1, 22, '#921f47');
            rect(x + 2 + i, y - 67 + h, 1, 18, '#ff3c56');
            if (i % 10 < 5) rect(x + 2 + i, y - 67 + h, 1, 4, '#fffad8');
        }
        coin(x, y - 74);
    }

    function badge(x, w) {
        rect(x + 2, 9, w - 4, 19, '#102040ed');
        rect(x, 11, 2, 15, '#102040ed');
        rect(x + w - 2, 11, 2, 15, '#102040ed');
    }
    function hud(game, w) {
        badge(10, 52);
        for (let i = 0; i < 3; i++) sprite([
            '.kkk...kkk.', 'kwwwkkkrrrk', 'kwrrrrrrrrk', 'krrrrrrrrrk',
            'krrrrrrrrdk', '.krrrrrrdk.', '..krrrrdk..', '...krrdk...',
            '....kdk....', '.....k.....'
        ], i < game.health ? { k: ink, w: '#ffceba', r: '#ff405d', d: '#c11f4d' } :
            { k: ink, w: '#535c7d', r: '#535c7d', d: '#333e60' }, 16 + i * 14, 14);
        badge(67, game.coins >= 100 ? 46 : 40);
        coin(78, 18);
        lettering(String(game.coins).padStart(2, '0'), 89, 15, '#fff4d1');
        badge(w - 106, 41);
        rect(w - 99, 13, 1, 11, '#fff');
        rect(w - 98, 13, 7, 5, '#ff5265');
        lettering('1-' + (game.stage + 1), w - 88, 15, '#fff');
        badge(w - 60, 50);
        lettering(String(game.score).padStart(6, '0'), w - 52, 15, '#fff');
    }

    function draw(game, t, reduced) {
        const { level, player, camera, particles } = game;
        const w = world.width;
        if (reduced) t = 0;
        layers.forEach((layer, i) => {
            const offset = Math.round(camera * (reduced ? 0 : i ? .46 : .13)) % layer.width;
            ctx.drawImage(layer, -offset, 0);
            ctx.drawImage(layer, layer.width - offset, 0);
        });
        ctx.save();
        ctx.translate(-Math.round(camera), 0);
        rect(0, 237, terrain.width, 15, '#2e91ce');
        for (let i = Math.floor(camera / 20) * 20; i < camera + w; i += 20) {
            const y = 235 + Math.round(1.5 * Math.sin(i * .2 + t * 3));
            rect(i, y, 20, 5, '#4bcfd9');
            rect(i, y, 20, 2, '#cffeff');
            rect(i + 6, y + 7, 7, 1, '#7ceaed');
        }
        ctx.drawImage(terrain, 0, 0);
        lantern(level.checkpoint);
        flag(level.end, level.floor, t);
        for (const b of level.blocks) block(b);
        for (const c of level.coins) {
            if (c.taken || c.x < camera - 10 || c.x > camera + w + 10) continue;
            const y = c.y + Math.round(1.5 * Math.sin(4 * t + c.x * .07));
            coin(c.x, y);
            if (Math.sin(t * 4 + c.x) > .84) {
                rect(c.x + 4, y - 7, 1, 5, 'white');
                rect(c.x + 2, y - 5, 5, 1, 'white');
            }
        }
        for (const e of level.enemies) {
            if (e.dead || e.x < camera - 12 || e.x > camera + w + 12) continue;
            const bob = Math.sin(t * 9 + e.min) > 0 ? 1 : 0;
            sprite(slime, { k: ink, w: 'white', p: '#a042eb', l: '#e192ff', v: '#6027b6', y: '#ffcd45' }, e.x - 10, e.y - 13 + bob);
        }
        fox(player, t, game.invincible > 0);
        for (const p of particles) rect(p.x, p.y, 2, 2, p.color);
        ctx.restore();
        hud(game, w);
    }
    return { prepare, draw };
})();
