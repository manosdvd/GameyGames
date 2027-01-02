// Original sprites use a shared indexed palette. One world tile is 16 pixels.
const TideArt = (() => {
    const canvas = document.getElementById('world');
    const base = document.createElement('canvas');
    base.width = 240;
    base.height = 176;
    let ctx;
    const ink = '#22223b', cream = '#fff5cb', gold = '#ffca42', sea = '#259fc0';
    const palette = {
        k: ink, w: '#fffee7', c: cream, g: gold, o: '#f18336', r: '#c04b36', p: '#ff897d', b: '#924534',
        h: '#5d3237', l: '#78edb0', a: '#2b9766', f: '#196557', u: '#244d76', d: '#357ac3', s: '#6ee5f3',
        m: '#91a9be', n: '#51657f', e: '#cce1d8', v: '#9957ad', i: '#e2a5f8', y: '#fff690'
    };
    function rect(x, y, w, h, c) {
        ctx.fillStyle = c;
        ctx.fillRect(Math.round(x), Math.round(y), w, h);
    }
    function box(x, y, w, h, c) {
        rect(x + 1, y, w - 2, h, c);
        rect(x, y + 1, w, h - 2, c);
    }
    function line(x, y, a, b, c, size = 1) {
        const len = Math.max(1, Math.ceil(Math.hypot(a - x, b - y)));
        for (let i = 0; i <= len; i++)rect(x + (a - x) * i / len, y + (b - y) * i / len, size, size, c);
    }
    function sprite(data, x, y) {
        const rows = data.split('/');
        rows.forEach((row, j) => {
            for (let i = 0; i < row.length; i++) {
                if (palette[row[i]]) rect(x + i - Math.floor(rows[0].length / 2), y + j - Math.floor(rows.length / 2), 1, 1, palette[row[i]]);
            }
        });
    }
    const sprites = {
        blade: '...........kk/..........kwk/.........kwsk/........kwsk./.......kwsk../..kk..kwsk.../..kgkkwsk..../...kogsk...../....kgogk..../...kbkkogk.../..kbk..kgk.../.kgk....k..../..k..........',
        line: '.....kkk...../....kwemk..../....kmkkk..../....kmk....../.k..kmk...k../kwkkkmkkkewk./.kmmeeeemmk../..kkkgkkkk.../....kok....../..kkkggkk..../.kogkooogk.../.kgkkkkkgk.../..kgggggk..../...kkkkk.....',
        maul: '...kkkk....../..kwmemkk..../.kwmnnmemkk../.kmenngnmemk./..kmmoggnnmk./...kkmmennmk./....kbkkmmk../...kgok.kk.../..kbok......./.kgok......../.kok........./..k..........',
        wisp: '......g....../.ww..ygy..ww./.wsww.g.wwsw./..wsswcwssw../...wdugudw.../....kgogk..../..wswkgkwsw../.wsdwwkwwdsw./.ww..w.w..ww./....y...y....',
        lock: '....nnnn..../...neeeen.../..nen..nen../..nen..nen../..nnnnnnnn../.nmmmmmmmmn./.nmmmnnmmmn./.nmmmnnmmmn./.nmmmmmmmmn./..nnnnnnnn..',
        map: '......kk...../..kkkkyykk..k/.kyyygcccykkg/.kygccaccaayg/.kcaafgccaggg/.kyccgsccppyg/.kygsdsccpryg/.kycsscccggyg/.kgccagyyccgg/.kggaygkkgyyg/.kygkkk..kkgk/.kk........k.',
        heart: '.kkk...kkk./kpppkkkpppk/kpwwrrrrrpk/kpwrrrrrrrk/krrrrrrrrrk/.krrrrrrbk./..krrrrbk../...krrbk.../....kbk..../.....k.....',
        pearl: '....kkk..../..kkwwwkk../.kwweeesdk./.kweeessdk./kweesssssdk/kweesssssdk/kessssssddk/.ksssssddk./.kdsddduuk./..kkduukk../....kkk....',
        hero: '...kk....kk..../..kwwk..kwwk.../..kwpk..kpwk.../..kwpk..kpwk.../..kwckkkkcwk.../.kwwwwwwwwwk.../.kwwwwwwwwwwk../kwwwkkwwkkwwk../kwwwkkwwkkwwk../kwppwwhhwwppk../.kewwwwwwwwek../..kkcccccwkk.../..kggggggggokk./.kddooooooork../.kwddssobdwk.../..kuddbgdduk.../..kubbddddkk.../...kkkkkkk.....',
        keeper: '...kk.....kk.../..kgokkkkkoak../..kgoogggookk../.koocccccccook./.kocchccchccok./.khcchccchcchk./.khccckkkccchk./..kccccccccck../...kkgggggkk.../..kffagygaafk../.kgoaaagaagook./.khkffagffakhk./..kkhhhhhhhkk../...kkk...kkk...',
        trader: '.....kkkk....../..kkkiiiikkk.../.kviivvvvviik../.kvvkkkkkkvvk../kvkkggggggkkvk/kikcckcckcckik/.kccckcckccck../.kcccchhcccck../..kkcccccckk.../..kvvgyygvvk.../.kckvvggvvkck../.kkvviigivvkk../..kkkkkkkkkk...',
        chest: '..kkkkkkkkkk../.kggggggggggk./kgyyyyyygggggk/kgorrrrggrrrok/kgobbbbggrbbok/kkkkkkkkkkkkkk/kggggkyykggggk/krrrbkggkbrrrk/kgobbkkkkbbogk/kgobbbbbbbbogk/kggggggggggggk/.kkkkkkkkkkkk.',
        open: '..kkkkkkkkkk../.kbbbbbbbbbbk./khhhhhhhhhhhhk/kkkkkkkkkkkkkk/khhhhhhhhhhhhk/kkkkkkkkkkkkkk/kobbbbbbbbbbok/kbhhhhhhhhhhbk/kooooooooooook/.kkkkkkkkkkkk.',
        seed: '.....f..fff..../....flfflaf..../....fafaff...../....kkakk....../..kkviiivkk..../.kvippppivvk.../kvipkkkkppvvk../kvvkyykyykvvk../.kvkkkkkkkvk.../.kviivvvvvik.../..kkkkkkkkk..../..khhk..khhk...',
        crab: '.kk.kk...kk.kk./kppkpk...kpkppk/kporrk...krropk/.krrkkkkkkkrrk./..kkpopppopkk../..kppkkkkkppk../.korkgykygkrok./.krrkkkkkkkrrk./.kkrroooorrrkk./kbkkrbbbbbrkkbk/kk..kkkkkkk..kk',
        bell: '.....kkk...../....kgogk..../....kkkkk..../...kgggggk.../..kyyygggok../..kywggggok../..kyyggggok../.kgggggggook./.kgggggggook./koyyyyyyyygok/kgggggggggggk/.kkkkkkkkkkk./.....kok...../......k......',
        tablet: '..kkkkkkkkk../.kweeeeeeekk./.keggggggmnk./.kemmmmmmmnk./.kemnnnnnmnk./.kemmmmmmmnk./.kemnnnmmmnk./.kemmmmmmmnk./.kmmmmmmmmnk./kmmmmmmmmmmnk/knnnnnnnnnnnk/kkkkkkkkkkkkk',
        post: '...kkkkkkk.../..kcyyyyygk../.kggggoogggk./.kgbbbbbbogk./.krwwwwwwwrk./.krpprrrrrrk./.krwwwwwwwrk./.krpprrrrrrk./.khbbbbbbbhk./.koyyyyyygok./kbbhhhhhhhbbk/kkkkkkkkkkkkk',
        rock: '....kkkkkk..../...keeeeewk.../..kemmmmmmek../.kemmmmmmnmk../.kmmnnmmmnmnk./kmnnmmmnnnmnk./kmnnmmmnnnnnk./knnnnnnnnnnnk./.kkkkkkkkkkk..',
        crack: '....kkkkkk..../..kkeeekwwkk../.keemmkymmmmk./.kemmkymmmmnk./kmmmkgggggnnnk/kmmmmmmkgmnnnk/kmmmmmkgmnnnnk/knnnmkgmnnnnnk/.knnkkgnnnnnk./..kkkkkkkkkk..',
        thorn: '..f.....ff..../..la..flaf..f./.fallffaff.fa./ffaafflfaaalf./.ffrrfffrraff./.frprrfrprrff./faffffafffffaf/fflafflafflaff/.fffafffffaff./..ffffffffff..',
        well: '...kkkkkkkkk.../.kkweemeeemekk./kweemeeemeeemmk/kemkkkkkkkkkmnk/knkdsddssdddkmk/knkduuuuuuudkmk/kemkkkkkkkkkmnk/kmmmeemeeemmmnk/.kmmnmnnmnmmnk./.knnnnnnnnnnnk./..kkkkkkkkkkk..',
        reset: '....kkkkk..../..kkssssskk../.kskkkksssk../ksssk..ksssk./.ksk....kssk./..k.....kssk./.......kssk../.kk...ksssk../.ksskksssk.../..ksssssk..../...kkkkk.....',
    };
    function icon(target, name) {
        ctx = target.getContext('2d');
        ctx.clearRect(0, 0, target.width, target.height);
        sprite(sprites[name], target.width / 2, target.height / 2);
    }
    const title = document.getElementById('title');
    ctx = title.getContext('2d');
    [[31, 4, 4, 4, 4, 4, 4], [31, 4, 4, 4, 4, 4, 31], [30, 17, 17, 17, 17, 17, 30], [31, 16, 16, 30, 16, 16, 31],
    [30, 17, 17, 30, 17, 17, 30], [31, 16, 16, 30, 16, 16, 31], [16, 16, 16, 16, 16, 16, 31], [16, 16, 16, 16, 16, 16, 31]].forEach((rows, i) => {
        rows.forEach((bits, j) => {
            for (let n = 0; n < 5; n++)if (bits & (16 >> n)) {
                rect(1 + i * 8 + n, j + 3, 2, 1, '#995136');
                rect(1 + i * 8 + n, j + 1, 2, 1, j < 2 ? '#fff4b2' : gold);
            }
        });
    });
    document.querySelectorAll('[data-icon]').forEach(c => icon(c, c.dataset.icon));
    function health(hp, max) {
        const life = document.getElementById('life');
        life.setAttribute('aria-label', hp + ' of ' + max + ' hearts');
        ctx = life.getContext('2d');
        ctx.clearRect(0, 0, 71, 11);
        for (let i = 0; i < max; i++) {
            ctx.globalAlpha = i < hp ? 1 : .26;
            sprite(sprites.heart, 5 + 12 * i, 5);
        }
        ctx.globalAlpha = 1;
    }
    let seed;
    function rand(n) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return Math.floor(seed / 4294967296 * n);
    }
    function shadow(x, y, w = 12) {
        box(x - w / 2, y + 4, w, 4, '#12334059');
    }
    function tree(x, y, theme) {
        const colors = theme === 'kiln' ? ['#7f383d', '#bc5534', '#e48b35', '#ffcf59'] :
            theme === 'moss' ? ['#12434c', '#14665b', '#23986a', '#6bc466'] :
                ['#144b44', '#157350', '#3aa748', '#88cf3f'];
        shadow(x, y, 18);
        rect(x - 4, y, 8, 8, ink); rect(x - 3, y, 6, 7, '#944a32'); rect(x - 2, y, 2, 6, '#dd8846');
        const clumps = [[-5, -4, 5], [5, -4, 5], [0, -1, 5], [0, -9, 7]];
        for (const [dx, dy, r] of clumps) {
            box(x + dx - r, y + dy - r, 2 * r + 1, 2 * r + 1, colors[0]);
            box(x + dx - r + 1, y + dy - r + 1, 2 * r - 1, 2 * r - 2, colors[1]);
            box(x + dx - r + 1, y + dy - r + 1, 2 * r - 2, r + 1, colors[2]);
            box(x + dx - r + 2, y + dy - r + 1, r, 3, colors[3]);
            for (let i = 0; i < 6; i++)rect(x + dx - r + 1 + rand(2 * r - 2), y + dy - r + 1 + rand(2 * r - 2), 2, 1, colors[1 + rand(3)]);
        }
    }
    function cottage(x, y) {
        box(x - 21, y - 24, 42, 33, ink);
        rect(x - 19, y - 16, 38, 23, '#e58f51');
        for (let j = -12; j <= 5; j += 4)rect(x - 19, y + j, 38, 2, '#ffe096');
        for (const i of [-19, 16]) {
            rect(x + i, y - 14, 3, 21, '#874533');
            rect(x + i, y - 14, 1, 21, '#bc6336');
        }
        for (const i of [-13, 12]) {
            box(x + i - 4, y - 7, 9, 10, '#58313a');
            rect(x + i - 3, y - 6, 7, 7, '#4c8dac');
            rect(x + i - 3, y - 6, 7, 2, '#8ce6e0');
            rect(x + i, y - 6, 1, 7, cream);
            rect(x + i - 3, y - 3, 7, 1, cream);
            rect(x + i - 5, y + 3, 11, 2, '#78423c');
        }
        box(x - 6, y - 9, 13, 18, ink);
        box(x - 5, y - 8, 11, 15, '#784139');
        rect(x - 4, y - 6, 8, 13, '#a9542b');
        rect(x + 2, y, 2, 2, gold);
        rect(x - 7, y + 6, 15, 2, '#dbb27d');
        rect(x + 11, y - 38, 7, 17, ink);
        rect(x + 12, y - 37, 5, 15, '#d18b6b');
        rect(x + 10, y - 39, 9, 3, ink);
        for (let i = 0; i < 6; i++) {
            const w = 14 + 2 * i;
            rect(x - w, y - 34 + i * 4, w * 2 + 1, 6, '#64323b');
            rect(x - w + 1, y - 33 + i * 4, w * 2 - 1, 3, '#dc5235');
            for (let j = -w + 1; j < w - 2; j += 5) {
                rect(x + j, y - 33 + i * 4, 4, 1, '#ff984c');
                rect(x + j + 3, y - 32 + i * 4, 1, 2, '#b33832');
            }
        }
        box(x - 6, y - 26, 13, 13, '#78333a');
        box(x - 5, y - 25, 11, 11, '#ffbe5c');
        box(x - 4, y - 24, 9, 9, '#22506a');
        rect(x - 3, y - 22, 7, 2, '#60d9d8');
        rect(x, y - 24, 1, 9, cream); rect(x - 4, y - 20, 9, 1, cream);
    }
    function lily(x, y, flower) {
        box(x - 6, y - 3, 13, 9, '#157570');
        box(x - 5, y - 4, 11, 8, '#65bd48');
        rect(x - 4, y - 4, 8, 2, '#abd854');
        rect(x, y, 7, 1, sea);
        if (flower) sprite('p..w..p/pwpwpwp/.pwwwp./..ygy..', x, y - 3);
    }
    function prepare(room, id) {
        ctx = base.getContext('2d');
        seed = 1245 + id;
        const color = ({ moss: '#74bd69', meadow: '#96ce56', storm: '#586983', kiln: '#d6905a', coast: '#a9d967' })[room.theme];
        room.tiles.forEach((row, j) => [...row].forEach((tile, i) => {
            const x = i * 16, y = j * 16;
            const path = tile === ':';
            const floor = tile === ',';
            rect(x, y, 16, 16, path ? '#f5d287' : floor ? '#6d8490' : color);
            if (tile === '~') {
                rect(x, y, 16, 16, sea);
                for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
                    const edge = room.tiles[j + dy]?.[i + dx];
                    if (!edge || '~='.includes(edge)) continue;
                    for (let k = 0; k < 16; k += 2) {
                        const xx = x + (dx > 0 ? 15 : dx === 0 ? k : 0), yy = y + (dy > 0 ? 15 : dy === 0 ? k : 0);
                        for (let l = 0; l <= 5; l++)rect(xx - l * dx, yy - l * dy, dx ? 1 : 2, dy ? 1 : 2, l < 2 ? '#fff3af' : l === 2 ? '#b5ffec' : '#46dad0');
                    }
                }
            } else if (tile === '=') {
                rect(x, y, 16, 16, '#68383b');
                for (let k = 0; k < 16; k += 4) {
                    rect(x, y + k, 15, 3, '#bb7045');
                    rect(x, y + k, 15, 1, '#e9a75b');
                    rect(x + 1 + rand(10), y + k + 1, 4, 1, '#955439');
                }
            } else if (tile === '#') {
                rect(x, y, 16, 16, '#373449');
                for (let k = 0; k < 2; k++) {
                    box(x, y + 8 * k, 15, 8, '#735769');
                    rect(x + 1, y + 8 * k, 13, 2, '#b68b83');
                    rect(x + 1, y + 8 * k + 2, 11, 3, '#957378');
                }
            } else if (floor) {
                box(x, y, 15, 15, room.theme === 'kiln' ? '#bc856c' : '#aab1ac');
                rect(x + 1, y, 13, 1, '#e5d8ba');
                rect(x + 3 + rand(8), y + rand(12), 3, 2, '#524f6b26');
            } else {
                for (let n = 0; n < 10; n++) {
                    const xx = x + rand(15), yy = y + rand(15);
                    rect(xx, yy, 1 + rand(3), 1, rand(2) ? '#fff69468' : '#75472326');
                    if (!path && n === 1) {
                        rect(xx, yy - 1, 1, 2, '#25704a6e');
                        rect(xx + 2, yy - 2, 1, 2, '#25704a6e');
                    }
                }
                if (path) {
                    for (let n = 0; n < 16; n += 2) {
                        for (const d of [-1, 1]) {
                            const tint = '#dba95f';
                            if (row[i + d] !== ':') rect(x + (d < 0 ? 0 : 14), y + n, rand(3), 2, tint);
                            if (room.tiles[j + d]?.[i] !== ':') rect(x + n, y + (d < 0 ? 0 : 14), 2, rand(3), tint);
                        }
                    }
                }
                if (tile === '*') {
                    for (const [a, b] of [[4, 4], [11, 8], [6, 12]]) {
                        rect(x + a - 1, y + b, 3, 3, '#318a4f');
                        const c = rand(2) ? '#fffcec' : '#ff7381';
                        rect(x + a - 2, y + b - 1, 5, 2, c);
                        rect(x + a - 1, y + b - 2, 3, 4, c);
                        rect(x + a, y + b - 1, 1, 2, '#ffbe38');
                    }
                }
            }
        }));
        room.tiles.forEach((row, j) => [...row].forEach((tile, i) => {
            if (tile === 'T') tree(16 * i + 8, 16 * j + 8, room.theme);
            if (tile === 'r') sprite(sprites.rock, 16 * i + 8, 16 * j + 8);
        }));
        if (id === 6 || id === 0) {
            for (const [x, y] of (id === 6 ? [[1, 5], [2, 5], [3, 6], [10, 6], [12, 6], [13, 7], [8, 7]] : [[3, 4], [9, 4], [11, 3], [5, 6]])) {
                lily(x * 16 + 7, y * 16 + 7, x % 2 === 0);
            }
        }
        if (room.theme === 'coast' || id === 4) {
            for (const [x, y] of (id === 4 ? [[13, 9], [10, 10]] : id === 7 ? [[1, 8], [5, 9], [11, 8], [13, 7]] : [[1, 4], [13, 7], [14, 3]])) {
                sprite('..u....u./..d..u.u./.uddusuud/u..d.ds../.udsddsu./..udddu..', x * 16 + 6, y * 16 + 8);
            }
        }
        if (id === 2 || id === 10 || id === 11 || id === 9) {
            for (const x of [2, 12]) {
                const y = id === 2 ? 0 : 1;
                sprite('..k...k../.kvkkkvk./.kviyivk./.kvigivk./.kviyivk./.kvvivvk./.kvi.ivk./.kk...kk.', x * 16 + 8, 16 * y + 10);
            }
        }
        for (const [kind, x, y] of room.objects) if (kind === 'house') cottage(x * 16 + 8, y * 16 + 8);
    }

    function arrow(x, y, dir) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(['N', 'E', 'S', 'W'].indexOf(dir) * Math.PI / 2);
        box(-7, -6, 15, 13, '#123444cc');
        for (let i = 0; i < 5; i++) {
            rect(-i, -3 + i, 2, 3, cream);
            rect(i - 1, -3 + i, 2, 3, cream);
        }
        ctx.restore();
    }
    function sparkle(x, y, c = cream) {
        rect(x - 2, y, 5, 1, c); rect(x, y - 2, 1, 5, c);
    }
    function object(o, s, t) {
        const { kind, arg } = o, x = o.x * 16 + 8, y = o.y * 16 + 8;
        const bob = Math.round(Math.sin(t * 3));
        if (kind === 'house') {
            for (let i = 0; i < 3; i++)box(x + 12 + i * 2, y - 43 - i * 5 + bob, 4 + i, 4 + i, '#ffffff9c');
            return;
        }
        if (kind === 'plate') {
            box(x - 7, y - 7, 14, 14, ink);
            box(x - 6, y - 6, 12, 12, gold);
            box(x - 4, y - 4, 8, 8, '#7e3846');
            rect(x - 2, y - 2, 4, 4, gold);
            return;
        }
        if (kind === 'mirror' || kind === 'light') {
            box(x - 7, y - 7, 15, 15, ink);
            box(x - 6, y - 6, 13, 13, '#326086');
            if (kind === 'mirror') {
                const d = s.mirrors[arg] ? 4 : -4;
                line(x - 4, y - d, x + 4, y + d, '#4abce1', 3);
                line(x - 4, y - d, x + 4, y + d, cream, 2);
            } else box(x - 4, y - 4, 9, 9, gold);
            return;
        }
        if (kind === 'bloom') {
            for (let i = 0; i < 8; i++) {
                const a = i * Math.PI / 4;
                const px = x + Math.round(Math.cos(a) * 7), py = y + Math.round(Math.sin(a) * 7);
                box(px - 3, py - 3, 7, 7, '#c23666');
                box(px - 2, py - 3, 5, 5, '#ff9b9e');
            }
            box(x - 6, y - 7, 12, 14, ink);
            const number = [[2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 7, 1, 7]][arg - 1];
            number.forEach((v, j) => { for (let i = 0; i < 3; i++)if (v & (4 >> i)) rect(x - 3 + i * 2, y - 5 + j * 2, 2, 2, cream) });
            return;
        }
        shadow(x, y);
        if (kind === 'beacon' || kind === 'gate' || kind === 'door') {
            const sealed = kind === 'gate' && s.bells.length < 3;
            box(x - 12, y - 15, 25, 23, ink);
            box(x - 11, y - 14, 23, 22, '#738094');
            box(x - 10, y - 14, 21, 4, '#c5d4c3');
            box(x - 7, y - 9, 15, 17, ink);
            rect(x - 5, y - 7, 11, 15, '#322842');
            if (kind === 'gate') {
                for (let i = 0; i < 3; i++)rect(x - 7 + 6 * i, y - 13, 3, 3, s.bells.length > i ? gold : '#63566d');
                if (sealed) sprite(sprites.lock, x, y);
            }
            if (kind === 'beacon') {
                if (s.won) {
                    rect(x - 2, 0, 5, y, cream);
                    sparkle(x - 10, y - 7 + bob);
                    sparkle(x + 10, y - 4 - bob);
                }
                sprite(sprites.bell, x, y - 1);
            }
            return;
        }
        if (kind === 'cube') {
            box(x - 7, y - 8, 15, 16, ink);
            box(x - 6, y - 7, 13, 12, '#595671');
            box(x - 5, y - 6, 11, 10, '#a4bec2');
            rect(x - 4, y - 5, 9, 2, cream);
            rect(x - 2, y - 2, 5, 4, '#607590');
            return;
        }
        if (kind === 'bell' && !s.bells.includes(s.room) && !s.solved.includes(s.room)) ctx.globalAlpha = .62;
        const opened = kind === 'chest' && s.inventory.includes(arg);
        sprite(sprites[opened ? 'open' : kind], x, y - 1 + (kind === 'pearl' || kind === 'bell' ? bob : 0));
        ctx.globalAlpha = 1;
        if (kind === 'chest' && !opened || kind === 'bell' && s.solved.includes(s.room) || kind === 'pearl') {
            sparkle(x + 5, y - 9 + bob);
        }
        if (kind === 'keeper' || kind === 'trader') {
            box(x - 6, y - 22 + bob, 13, 10, ink); box(x - 5, y - 21 + bob, 11, 8, cream);
            for (let i = -3; i <= 3; i += 3)rect(x + i, y - 17 + bob, 1, 2, ink);
        }
    }

    function draw(g, t) {
        const { room, state: s, player: p } = g;
        ctx = canvas.getContext('2d');
        ctx.drawImage(base, 0, 0);
        for (const [i, j] of g.water) {
            const x = i * 16 + 5 + Math.round(2 * Math.sin(i + t * 2)), y = j * 16 + 5 + Math.round(Math.sin(j + t));
            rect(x, y, 6, 1, '#8ff7df99');
            rect(x + 2, y + 6, 4, 1, '#047faf77');
            if (Math.sin(i + j * 2 + t * 2) > .96) sparkle(x + 2, y);
        }
        for (const dir of Object.keys(room.exits)) {
            const [x, y] = TideWorld.exits[dir];
            arrow(x * 16 + 8, y * 16 + 8, dir);
        }
        for (const o of g.objects) object(o, s, t);
        if (g.beam) for (let i = 1; i < g.beam.length; i++) {
            const a = g.beam[i - 1], b = g.beam[i];
            line(a.x, a.y, b.x, b.y, '#ffed7999', 3);
            line(a.x + 1, a.y + 1, b.x + 1, b.y + 1, '#fffadd');
        }
        for (const danger of g.dangers) {
            for (const a of danger.tiles) {
                const x = 16 * a.x + 1, y = 16 * a.y + 1;
                box(x, y, 14, 14, '#f3343c8c');
                rect(x + 6, y + 2, 2, 6, '#fff8d4');
                rect(x + 6, y + 10, 2, 2, '#fff8d4');
            }
        }
        for (const point of g.route) {
            box(point.x * 16 + 6, point.y * 16 + 6, 4, 4, '#ffffd8bb');
        }
        for (const e of g.foes) {
            const boss = e.kind === 'king', x = e.x * 16 + 8, y = e.y * 16 + 8;
            shadow(x, y, boss ? 26 : 14);
            ctx.save();
            ctx.translate(Math.round(x), Math.round(y) - 2 + Math.round(Math.sin(t * 5)));
            if (boss) ctx.scale(2, 2);
            if (e.flash > 0) ctx.globalAlpha = .42;
            sprite(sprites[boss ? 'crab' : e.kind], 0, 0);
            if (boss) sprite('g..g..g/ggggggg/ogogogo', 0, -7);
            ctx.restore();
            const w = boss ? 30 : 12;
            rect(x - w / 2, y + (boss ? 12 : 6), w, 2, ink);
            rect(x - w / 2, y + (boss ? 12 : 6), Math.ceil(w * e.hp / e.max), 1, '#ff5555');
        }
        const x = Math.round(p.x * 16 + 8), y = Math.round(p.y * 16 + 8);
        if (g.hook) line(x, y, g.hook.x * 16 + 8, g.hook.y * 16 + 8, cream);
        if (g.cast) {
            const a = g.cast.life / .22;
            const u = x + (g.cast.x * 16 + 8 - x) * a;
            const v = y + (g.cast.y * 16 + 8 - y) * a;
            line(x, y, u, v, cream);
            sprite(sprites.pearl, u, v);
        }
        shadow(x, y);
        ctx.save();
        ctx.translate(x, y - 3);
        if (g.face < 0) ctx.scale(-1, 1);
        if (g.hit > 0) ctx.globalAlpha = .6;
        const step = g.route.length && Math.sin(t * 26) > 0 ? 1 : 0;
        rect(-4, 8 - step, 4, 3, ink); rect(1, 8 + step, 4, 3, ink);
        sprite(sprites.hero, 0, -step);
        ctx.restore();
        if (g.slash > 0) {
            for (let a = 0; a < 5; a += .05) {
                const b = a - g.slash * 18;
                rect(x + 18 * Math.cos(b), y + 15 * Math.sin(b), 2, 2, g.heavy ? gold : cream);
            }
            const angle = g.slash * 23;
            sprite(g.heavy ? sprites.maul : sprites.blade, x + 16 * Math.cos(angle), y + 13 * Math.sin(angle));
        }
        const trail = g.trace || g.flight?.path;
        if (trail) for (let i = 1; i < trail.length; i++)line(trail[i - 1].x, trail[i - 1].y, trail[i].x, trail[i].y, '#fff7ab', 2);
        if (g.flight) sprite(sprites.wisp, g.flight.x, g.flight.y);
        for (const bit of g.bits) rect(bit.x, bit.y, 2, 2, bit.color);
    }
    return { draw, prepare, health, icon };
})();
