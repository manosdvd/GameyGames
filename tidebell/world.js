// Each shore is a 15 x 11 screen. Edge arrows line up with the next screen.
// T tree, # cliff, r boulder, ~ sea, = planks, X thorns, K fractured rock.
const TideWorld = (() => {
    const rooms = [
        {
            name: 'Fern Choir', theme: 'moss', exits: { S: 3 },
            tiles: [
                'TT############T',
                'T*..,,,,,,,..*T',
                'T..,,r,,,r,,..T',
                'T.,~~~~~~~~~,.*',
                '#.,~~~~~~~~~,.#',
                '#.,~~~~~~~~~,.#',
                'T.,~~~~~~~~~,.T',
                'T*.,,,,,,,,,.*T',
                'Tr..*..:..*..rT',
                'TT....:::...*TT',
                'TTTTTTT:TTTTTTT'
            ],
            objects: [['bell', 7, 1], ['bloom', 4, 5, 1], ['bloom', 7, 3, 2], ['bloom', 10, 5, 3], ['tablet', 5, 8], ['pearl', 12, 2]]
        },
        {
            name: 'Beacon Hill', theme: 'storm', exits: { S: 4 },
            tiles: [
                '~~~~#######~~~~', '~~##,,,,,,,##~~', '~#,,,,,,,,,,,#~',
                '~#,,,,,,,,,,,#~', '~#,,,,,,,,,,,#~', '~#,,,,,,,,,,,#~',
                '~#,,,,,,,,,,,#~', '~#,,,,,,,,,,,#~', '~~#,,,,,,,,,#~~',
                '~~~###===###~~~', '~~~~~~~=~~~~~~~'
            ],
            objects: [['beacon', 7, 1]], foes: [['king', 7, 4]]
        },
        {
            name: 'Kiln Hall', theme: 'kiln', exits: { S: 5 },
            tiles: [
                '###############', '##,,,,,,,,,,,##', '##,,#,,,,,#,,##',
                '#,,,,,,,,,,,,,#', '#,,,,,,#,,,,,,#', '#,,,#,,,,,#,,,#',
                '#,,,,,,#,,,,,,#', '#,,,,,,,,,,,,,#', '##,,#,,,,,#,,##',
                '###,,,,,,,,,###', '#######,#######'
            ],
            objects: [['bell', 7, 1], ['plate', 3, 3], ['plate', 11, 3], ['cube', 5, 6], ['cube', 9, 6], ['tablet', 7, 7], ['reset', 12, 8]]
        },
        {
            name: 'Briar Lane', theme: 'moss', exits: { N: 0, S: 6, E: 4 },
            tiles: [
                'TTTTTTT:TTTTTTT', 'TT*...:::TXTTTT', 'T..r...:.TX..*T',
                'T*....T:..X..rT', 'TT::..T:.*X...T', 'T..:::::::X::::',
                'T*..rr.:..X..*T', 'TT.....:..X...T', 'T..*..T:..XTr.T',
                'TTT...:::TX*TTT', 'TTTTTTT:TTTTTTT'
            ],
            objects: [['chest', 2, 3, 'wisp'], ['pearl', 2, 8], ['pearl', 8, 2]],
            foes: [['seed', 5, 3], ['seed', 8, 7]]
        },
        {
            name: 'Bellhaven', theme: 'meadow', exits: { N: 1, W: 3, E: 5, S: 7 },
            tiles: [
                'TTTTTT#:#TTTTTT', 'TT*...:::..*TTT', 'T......:..*...T',
                'T....*.:....*.T', 'T*.:...:..*...T', ':::::::::::::::',
                'T.....:::...::T', 'TT.*...:..*.:~~', 'T...*..:..::~~~',
                'TTTT..:::~~~~~~', 'TTTTTTT:~~~~~~~'
            ],
            objects: [['house', 3, 3, 9], ['keeper', 5, 5], ['chest', 10, 3, 'blade'], ['gate', 7, 1], ['pearl', 12, 7], ['well', 3, 8]]
        },
        {
            name: 'Cinder Pit', theme: 'kiln', exits: { N: 2, S: 8, W: 4 },
            tiles: [
                '#######:#######', '#...rK:::.,,,,#', '#.r..K.:..,,,r#',
                '#...*KKKKKKKKK#', '#..r.K.::.r.r.#', ':::::K::::::::#',
                '#....K.:...r..#', '#..r.K.:.r...*#', '#....K.:...r..#',
                '#.rr.K:::..*.##', '#######:#######'
            ],
            objects: [['door', 11, 1, 10], ['pearl', 2, 2], ['pearl', 12, 7]],
            foes: [['seed', 8, 4], ['crab', 11, 6]]
        },
        {
            name: 'Lily Pool', theme: 'moss', exits: { N: 3, E: 7 },
            tiles: [
                'TTTTTTT:TTTTTTT', 'T.*....:...*.TT', 'T...r..::...r.T',
                'T*...=..:..*..T', '~~~~~=~~:~~*..T', '~~~~~~~~~::::::',
                '~~~~~~~~~~~~~~~', '~~~~~=~~~~~~~~~', 'T*...=....*...T',
                'TT.*......r..TT', 'TTTTTTTTTTTTTTT'
            ],
            objects: [['post', 5, 3], ['post', 5, 8], ['chest', 8, 8, 'maul'], ['door', 12, 8, 11], ['pearl', 2, 2]]
        },
        {
            name: 'Salt Pier', theme: 'coast', exits: { N: 4, E: 8, W: 6 },
            tiles: [
                'TTTTTTT:TTTTTTT', 'TT..*..::..*.TT', 'T..r.:::::..r.T',
                'T...:::::::...T', '::::::r::::r:::', ':::::::::::::::',
                '~~:::::::::::~~', '~~~~::===::~~~~', '~~~~~~===~~~~~~',
                '~~~~~~===~~~~~~', '~~~~~~~~~~~~~~~'
            ],
            objects: [['chest', 7, 8, 'line'], ['pearl', 2, 4], ['pearl', 12, 4]],
            foes: [['crab', 5, 4], ['crab', 9, 6]]
        },
        {
            name: 'Glass Reef', theme: 'coast', exits: { N: 5, W: 7 },
            tiles: [
                '~~~~~~~=~~~~~~~', '~~,,,,,=,,,,,~~', '~~,,,,,,,,,,,~~',
                '~~,,,,,,,,,,,~~', '~~,,,~~~~~,,,~~', '==,,,~~~~~,,,~~',
                '~~,,,~~~~~,,,~~', '~~,,,,,,,,,,,~~', '~~,,,,,,,,,,,~~',
                '~~,,,,,,,,,,,~~', '~~~~~~~~~~~~~~~'
            ],
            objects: [['bell', 7, 8], ['light', 3, 8], ['mirror', 4, 8, 0], ['mirror', 4, 2, 1], ['mirror', 11, 2, 2], ['mirror', 11, 8, 3], ['tablet', 3, 6]]
        },
        {
            name: 'Shell House', theme: 'home', exits: { S: 4 },
            tiles: [
                '###############', '###############', '###=========###',
                '###=========###', '###==:::::==###', '###==:::::==###',
                '###==:::::==###', '###=========###', '###=========###',
                '#######=#######', '#######=#######'
            ],
            objects: [['trader', 7, 3], ['well', 4, 6], ['pearl', 10, 7]]
        },
        {
            name: 'Ember Vault', theme: 'kiln', exits: { S: 5 },
            tiles: [
                '###############', '##,,,,,,,,,,,##', '##,,,,,,,,,,,##',
                '#,,,##,,,##,,,#', '#,,,,,,,,,,,,,#', '#,,,,,,,,,,,,,#',
                '#,,,,,,,,,,,,,#', '#,,,##,,,##,,,#', '##,,,,,,,,,,,##',
                '###,,,,,,,,,###', '#######,#######'
            ],
            objects: [['chest', 7, 2, 'edge'], ['pearl', 3, 5], ['pearl', 11, 5]],
            foes: [['crab', 7, 4], ['seed', 5, 6], ['seed', 9, 6]]
        },
        {
            name: 'Moon Grotto', theme: 'storm', exits: { S: 6 },
            tiles: [
                '###############', '#,,,~~~~~~~,,,#', '#,,,~~~~~~~,,,#',
                '#,,,~~~~~~~,,,#', '#,,,~~~~~~~,,,#', '#,,,~~~~~~~,,,#',
                '##~~~~~~~~~~~##', '##~~~~~~~~~~~##', '###,,,,,,,,,###',
                '###,,,,,,,,,###', '#######,#######'
            ],
            objects: [['post', 5, 8], ['post', 9, 8], ['post', 2, 5], ['post', 12, 5], ['chest', 12, 2, 'vital'], ['pearl', 2, 2]]
        }
    ];
    const exits = { N: [7, 0], E: [14, 5], S: [7, 10], W: [0, 5] };
    const gear = {
        blade: ['Cutlass', 'Swipe to slash, or tap a foe or thorn bush to approach and cut it.'],
        wisp: ['Wisp', 'Select Wisp, draw a path and lift your finger. It flies out and back through foes and flowers.'],
        line: ['Line', 'Tap a striped post to cross water. Equip the line to reel in pearls up to six tiles away.'],
        maul: ['Maul', 'Tap a cracked boulder to smash it. Equip the maul to strike harder in combat.']
    };
    return { rooms, exits, gear };
})();
