const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Helper to run commands
const run = (cmd, cwd) => {
    console.log(`> Running: ${cmd} in ${cwd || '.'}`);
    execSync(cmd, { stdio: 'inherit', cwd: cwd || process.cwd() });
};

// Helper for recursive copy
const copyRecursiveWithLog = (src, dest) => {
    console.log(`> Copying sanitized ${src} to ${dest}`);
    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }
    
    const excludePatterns = [
        'node_modules',
        '.git',
        '.vscode',
        'package-lock.json',
        'package.json',
        'README.md',
        '.DS_Store'
    ];
    
    fs.cpSync(src, dest, { 
        recursive: true,
        filter: (srcPath) => {
            const relPath = path.relative(src, srcPath);
            if (!relPath) return true; // Include root itself
            const parts = relPath.split(path.sep);
            const shouldExclude = parts.some(part => excludePatterns.includes(part));
            return !shouldExclude;
        }
    });
};

const hasNodeModules = (dir) => fs.existsSync(path.join(dir, 'node_modules'));

// Mobile perf: turn pages that compile JSX/Tailwind in the browser into static assets.
// Each page is restored to its original markup if anything fails, so the build never breaks a game.
const RUNTIME_PAGES = [
    'wordle/index.html',
    'spellingbee/index.html',
    'anxiety3/index.html',
    'anxiety3/dyslexia.html',
    'anxiety3/discalculia.html'
];
const optimizeRuntimePages = (distDir, toolModules) => {
    console.log('> Precompiling in-browser Babel/Tailwind pages for mobile...');
    let esbuild = null;
    try {
        esbuild = require(path.join(toolModules, 'esbuild'));
    } catch (e) {
        console.warn('  ⚠️ esbuild unavailable; leaving in-browser Babel pages as-is');
    }
    const twBin = path.join(toolModules, '.bin', process.platform === 'win32' ? 'tailwindcss.cmd' : 'tailwindcss');
    const hasTailwind = fs.existsSync(twBin);
    if (!hasTailwind) console.warn('  ⚠️ tailwindcss CLI unavailable; leaving Tailwind CDN pages as-is');

    let hasLocalReact = false;
    if (esbuild) {
        try {
            const reactOutDir = path.join(distDir, 'shared');
            fs.mkdirSync(reactOutDir, { recursive: true });
            const reactOut = path.join(reactOutDir, 'react18-umd.min.js');
            esbuild.buildSync({
                stdin: {
                    contents: `import React from 'react'; import * as ReactDOM from 'react-dom'; import * as ReactDOMClient from 'react-dom/client'; window.React = React; window.ReactDOM = Object.assign({}, ReactDOM, ReactDOMClient);`,
                    resolveDir: path.dirname(toolModules),
                    loader: 'js'
                },
                bundle: true,
                minify: true,
                format: 'iife',
                target: 'es2019',
                define: { 'process.env.NODE_ENV': '"production"' },
                legalComments: 'none',
                outfile: reactOut
            });
            hasLocalReact = fs.existsSync(reactOut);
            if (hasLocalReact) {
                console.log('  -> shared/react18-umd.min.js bundled locally for offline React pages');
            }
        } catch (e) {
            console.warn(`  ⚠️ Could not bundle local React 18 (${e.message}); keeping unpkg.com script tags`);
        }
    }

    const reactTagRe = /<script src="https:\/\/unpkg\.com\/react@18\/umd\/react\.(?:production\.min|development)\.js"><\/script>\s*<script src="https:\/\/unpkg\.com\/react-dom@18\/umd\/react-dom\.(?:production\.min|development)\.js"><\/script>/;

    RUNTIME_PAGES.forEach(rel => {
        const htmlPath = path.join(distDir, rel);
        if (!fs.existsSync(htmlPath)) return;
        const original = fs.readFileSync(htmlPath, 'utf8');
        const dir = path.dirname(htmlPath);
        const base = path.basename(rel, '.html');
        const written = [];
        let html = original;
        try {
            // 0. Replace unpkg React 18 UMD pair with single local deferred bundle
            if (hasLocalReact && reactTagRe.test(html)) {
                html = html.replace(reactTagRe, '<script defer src="../shared/react18-umd.min.js"></script>');
            }

            // A. JSX -> plain deferred script (deferred classic scripts keep global scope and run
            //    right before DOMContentLoaded, matching when @babel/standalone would have run them).
            if (esbuild && html.includes('<script type="text/babel">')) {
                let index = 0;
                html = html.replace(/<script type="text\/babel">([\s\S]*?)<\/script>/g, (_m, code) => {
                    const out = esbuild.transformSync(code, {
                        loader: 'jsx',
                        jsxFactory: 'React.createElement',
                        jsxFragment: 'React.Fragment',
                        target: 'es2019',
                        minify: true,
                        legalComments: 'none'
                    });
                    const name = `${base}.app${index ? '-' + index : ''}.js`;
                    index++;
                    fs.writeFileSync(path.join(dir, name), out.code, 'utf8');
                    written.push(name);
                    return `<script defer src="${name}"></script>`;
                });
                html = html.replace(/\s*<script src="https:\/\/unpkg\.com\/@babel\/standalone\/babel\.min\.js"><\/script>/, '');
            }

            // B. Tailwind Play CDN -> static minified CSS linked at the end of <head>
            //    (the CDN appends its <style> last, so cascade order is preserved).
            const cdnTag = '<script src="https://cdn.tailwindcss.com"></script>';
            if (hasTailwind && html.includes(cdnTag)) {
                const cssName = `${base}.tw.css`;
                const content = [htmlPath, ...written.map(n => path.join(dir, n))];
                const assetsDir = path.join(dir, 'assets');
                if (rel === 'anxiety3/index.html' && fs.existsSync(assetsDir)) {
                    fs.readdirSync(assetsDir).filter(f => f.endsWith('.js')).forEach(f => content.push(path.join(assetsDir, f)));
                }
                const input = path.join(dir, `.${base}.tw.in.css`);
                const config = path.join(dir, `.${base}.tw.config.js`);
                fs.writeFileSync(input, '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n', 'utf8');
                fs.writeFileSync(config, `module.exports = { content: ${JSON.stringify(content)}, theme: { extend: {} }, plugins: [] };\n`, 'utf8');
                try {
                    execSync(`"${twBin}" -c "${config}" -i "${input}" -o "${path.join(dir, cssName)}" --minify`, { stdio: 'pipe' });
                } finally {
                    fs.rmSync(input, { force: true });
                    fs.rmSync(config, { force: true });
                }
                written.push(cssName);
                html = html.replace(/\s*<script src="https:\/\/cdn\.tailwindcss\.com"><\/script>/, '');
                html = html.replace('</head>', `    <link rel="stylesheet" href="${cssName}">\n</head>`);
            }

            if (html !== original) {
                fs.writeFileSync(htmlPath, html, 'utf8');
                console.log(`  -> ${rel}: precompiled (${written.join(', ')})`);
            }
        } catch (e) {
            console.warn(`  ⚠️ Could not precompile ${rel} (${e.message}); keeping runtime version`);
            fs.writeFileSync(htmlPath, original, 'utf8');
            written.forEach(n => fs.rmSync(path.join(dir, n), { force: true }));
        }
    });
};

// Main Build Process
try {
    const distDir = path.join(__dirname, 'dist');

    // 1. Clean dist
    if (fs.existsSync(distDir)) {
        console.log('> Cleaning dist directory...');
        fs.rmSync(distDir, { recursive: true, force: true });
    }
    fs.mkdirSync(distDir);

    // A. Ensure dictionary.js is compiled/updated from raw master dictionary
    console.log('> Compiling/Verifying shared dictionary from master source...');
    const masterDictPath = path.join(__dirname, 'master_dictionary.json');
    const dictionaryPath = path.join(__dirname, 'shared', 'dictionary.js');

    if (!fs.existsSync(masterDictPath)) {
        throw new Error('master_dictionary.json not found in the root directory! Please run the copy/generate step.');
    }

    let commonSeed = "THE AND FOR ARE BUT NOT YOU ALL ANY CAN HAD HAS HIM HIS HOW MAN NEW NOW OLD ONE OUR OUT SAY SEE SHE SIT TOO USE WAY WHO WHY YES ACT ADD AGE AIR AGO ART ASK BAD BAG BED BET BIG BIT BOX BOY BUS CAR CAT CUP CUT DAD DAY DID DOG DRY EAR EAT EGG END EYE FAR FAT FEW FIT FLY FUN GET GOT GUN GUY GYM HAT HER HIT HOT HUT ICE ILL INK JAR JOB JOY KEY KID KIT LAW LAY LEG LIE LIP LOW MAD MAP MIX MUD NET NOD NOR NUT OFF OIL OWN PAY PEN PET PIE PIG PIN POT PUT RAN RED RIP RUN SAD SAW SEA SET SEX SIN SIT SIX SKY SON SUN TAX TEA TEN TIE TIP TOE TOP TOY TRY TWO VAN WAR WET WIN YES YET ABLE ACID AGED ALSO AREA ARMY AWAY BABY BACK BALL BAND BANK BASE BATH BEAR BEAT BEER BELL BELT BEST BIRD BLOW BLUE BOAT BODY BOND BONE BORN BOSS BOTH BOWL BURN BUSH BUSY CALL CALM CAMP CARD CARE CASE CASH CAST CELL CHAT CHIP CITY CLUB COAL COAT CODE COLD COME COOK COOL COPY CORE COST CREW CROP DARK DATE DEAD DEAL DEAR DEBT DEEP DENY DESK DIET DIRT DISC DISK DOES DONE DOOR DOWN DRAW DRESS DRINK DRIVE DROP DRUG DUST DUTY EACH EARN EAST EASY EDGE ELSE EVEN EVER EVIL EXIT FACE FACT FAIL FAIR FALL FARM FAST FEAR FEED FEEL FEET FELL FILL FILM FIND FINE FIRE FIRM FISH FIVE FLAT FLOW FOOD FOOT FORD FORM FORT FOUR FREE FROM FULL FUND GAIN GAME GATE GAVE GEAR GIFT GIRL GIVE GLAD GOAL GOES GOLD GOLF GONE GOOD GRAY GREW GREY GROW GULF HAIR HALF HALL HAND HANG HARD HARM HATE HAVE HEAD HEAR HEAT HELD HELL HELP HERE HERO HIGH HILL HIRE HOLD HOLE HOLY HOME HOPE HOST HOUR HUGE HUNG HUNT HURT IDEA INCH INTO IRON ITEM JACK JOIN JUMP JUST KEPT KEEP KICK KILL KIND KING KNEE KNEE KNEW KNOW LACK LADY LAID LAKE LAND LANE LAST LATE LEAD LEFT LESS LIFE LIFT LIKE LINE LINK LIST LIVE LOAD LOAN LOCK LONG LOOK LORD LOSS LOST LOTS LOVE LUCK MADE MAIL MAIN MAKE MALE MANY MARK MASS MEAL MEAN MEAT MEET MILE MILK MILL MIND MINE MISS MODE MOOD MOON MORE MOST MOVE MUCH MUST NAME NEAR NECK NEED NEWS NEXT NICE NINE NONE NOSE NOTE OKAY ONCE ONLY OPEN ORAL OVER PACE PACK PAGE PAID PAIN PAIR PARK PART PASS PAST PATH PEAK PICK PILE PINK PIPE PLAN PLAY PLOT PLUS POET POOL POOR POST PULL PURE PUSH QUIT RACE RAIN RANK RARE RATE READ REAL REAR RELY RENT REST RICE RICH RIDE RING RISE RISK ROAD ROCK ROLE ROLL ROOF ROOM ROOT ROSE RULE RUSH SAFE SAID SAKE SALE SALT SAME SAND SAVE SEAT SEED SEEK SEEM SEEN SELF SELL SEND SENT SETS SHED SHIP SHOE SHOP SHUT SICK SIDE SIGN SILK SITE SIZE SKIN SLIP SLOW SNOW SOFT SOIL SOLD SOLE SOME SONG SOON SORT SOUL SPOT STAR STAY STEP STOP SUCH SUIT SURE SWIM TAKE TALK TALL TANK TAPE TASK TEAM TEAR TELL TENT TERM TEST TEXT THAN THAT THEM THEN THEY THIN THIS TIDE TILL TIME TINY TOLD TOOK TOOL TOUR TOWN TREE TRIP TRUE TUBE TURN TWIN TYPE UNIT UPON USER USUAL VARY VERY VIEW VILL VOTE WAIT WAKE WALK WALL WANT WARM WASH WAVE WEAR WEEK WELL WENT WERE WEST WHAT WHEN WIDE WIFE WILD WILL WIND WINE WING WIRE WISH WITH WOOD WOOL WORD WORK WARD YARD YEAR ZERO ZONE";

    const CONNECTIONS_CATEGORIES = {
        "Vibrant Colors": ["RED", "BLUE", "GREEN", "YELLOW", "PINK", "PURPLE", "ORANGE", "BROWN"],
        "Loyal Animals": ["DOG", "CAT", "LION", "BEAR", "TIGER", "WOLF", "DEER", "HORSE"],
        "Sweet Fruits": ["APPLE", "PEACH", "PEAR", "GRAPE", "BANANA", "CHERRY", "LEMON", "ORANGE"],
        "Body Parts": ["HEAD", "HAND", "FOOT", "FACE", "NECK", "EYE", "NOSE", "EAR", "BACK", "ARM", "LEG"],
        "Units of Time": ["SECOND", "MINUTE", "HOUR", "DAY", "WEEK", "MONTH", "YEAR"],
        "Strong Emotions": ["JOY", "ANGER", "FEAR", "LOVE", "HATE", "SAD", "HAPPY"],
        "Vehicles": ["CAR", "BUS", "TRAIN", "BOAT", "PLANE", "TRUCK", "SHIP"],
        "Musical Instruments": ["DRUM", "HARP", "FLUTE", "PIANO", "GUITAR", "VIOLIN"],
        "Kitchen Items": ["SPOON", "FORK", "KNIFE", "PLATE", "CUP", "BOWL"],
        "Clothing Items": ["SHIRT", "PANTS", "DRESS", "SHOE", "HAT", "GLOVE", "COAT", "SOCK"],
        "Natural Elements": ["TREE", "FLOWER", "GRASS", "BUSH", "MOSS", "LEAF", "WOOD", "SOIL"],
        "Noble Professions": ["DOCTOR", "NURSE", "TEACHER", "PILOT", "COACH", "ARTIST", "ACTOR", "JUDGE"],
        "Geometrical Shapes": ["CIRCLE", "SQUARE", "LINE", "OVAL", "STAR", "RING", "CONE"],
        "Valuable Materials": ["GOLD", "SILVER", "IRON", "BRONZE", "RUBY", "PEARL", "STONE", "GLASS"],
        "Weather States": ["RAIN", "SNOW", "WIND", "STORM", "CLOUD", "HAIL", "MIST", "HEAT"],
        "Water Bodies": ["OCEAN", "SEA", "RIVER", "LAKE", "POND", "WAVE", "GULF", "BAY"],
        "Astronomy": ["SUN", "MOON", "STAR", "SKY", "EARTH", "ORBIT", "SPACE", "COMET"],
        "Types of Rooms": ["BEDROOM", "KITCHEN", "OFFICE", "GYM", "HALL", "BATH", "LOFT"],
        "Card Suits / Games": ["SPADE", "HEART", "CLUB", "DIAMOND", "DECK", "GAME", "PLAY"],
        "Metals": ["IRON", "GOLD", "COPPER", "BRASS", "LEAD", "STEEL", "ZINC", "TIN"],
        "Furniture": ["DESK", "CHAIR", "TABLE", "BED", "SOFA", "BENCH", "SHELF"],
        "Footwear": ["SHOE", "BOOT", "SLIPPER", "SANDAL", "HEEL", "CLOG"],
        "Container Types": ["BOX", "BAG", "JAR", "CUP", "BOWL", "TUBE", "TANK", "CAN"],
        "Jewelry": ["RING", "BAND", "PEARL", "CHAIN", "GEM", "BEAD", "CROWN"],
        "Limb Extremities": ["TOE", "LIP", "NECK", "KNEE", "HEEL", "SOLE"],
        "Weaponry": ["SWORD", "BOW", "GUN", "AXE", "KNIFE", "SHIELD", "SPEAR"],
        "Buildings": ["HOUSE", "FORT", "TOWER", "HALL", "CABIN", "SHED", "CASTLE", "HOME"],
        "Card/Board Games": ["CHESS", "POKER", "BRIDGE", "DICE", "GAME", "TILE"],
        "Actions with Feet": ["WALK", "RUN", "JUMP", "SKIP", "HOP", "STEP", "TREAD", "KICK"],
        "Types of Fuel": ["OIL", "COAL", "GAS", "WOOD", "PEAT"]
    };

    const wordTags = {};
    for (const [category, wordsList] of Object.entries(CONNECTIONS_CATEGORIES)) {
        wordsList.forEach(w => {
            const lowerW = w.toLowerCase();
            if (!wordTags[lowerW]) {
                wordTags[lowerW] = [];
            }
            wordTags[lowerW].push(category);
        });
    }

    try {
        console.log('  -> Loading master_dictionary.json...');
        const dictContent = fs.readFileSync(masterDictPath, 'utf8');
        const dictObj = JSON.parse(dictContent);
        
        const playableWords = new Set(Object.keys(dictObj).map(w => w.toUpperCase()));
        console.log(`  -> Successfully loaded ${playableWords.size} words from master source.`);

        try {
            const sharedDictCompactPath = path.join(__dirname, 'shared', 'dictionary_compact.json');
            fs.writeFileSync(sharedDictCompactPath, JSON.stringify(dictObj), 'utf8');
            console.log('  -> Compact definitions written to shared/dictionary_compact.json!');
        } catch (e) {
            console.warn('  ⚠️ Failed to write shared/dictionary_compact.json', e.message);
        }

        // Load all cryptogram quotes to build frequencies
        const customQuotesPath = path.join(__dirname, 'cryptograms', 'src', 'data', 'customQuotes.js');
        const bulkQuotesPath = path.join(__dirname, 'cryptograms', 'src', 'data', 'bulkQuotes.json');
        
        let customQuotes = [];
        if (fs.existsSync(customQuotesPath)) {
            try {
                const rawCustom = fs.readFileSync(customQuotesPath, 'utf8');
                const jsModuleText = rawCustom
                    .replace('export const CUSTOM_QUOTES =', 'module.exports =')
                    .replace(/\/\/.*$/gm, '');
                const tempFile = path.join(__dirname, 'customQuotes_temp.js');
                fs.writeFileSync(tempFile, jsModuleText, 'utf8');
                customQuotes = require(tempFile);
                fs.unlinkSync(tempFile);
            } catch(e) {
                console.warn("Failed to load customQuotes dynamically, parsing using Regex fallback:", e.message);
                const rawCustom = fs.readFileSync(customQuotesPath, 'utf8');
                const quoteRegex = /quote:\s*"([^"]+)"/g;
                let match;
                while ((match = quoteRegex.exec(rawCustom)) !== null) {
                    customQuotes.push({ quote: match[1] });
                }
            }
        }

        let bulkQuotes = [];
        if (fs.existsSync(bulkQuotesPath)) {
            try {
                bulkQuotes = JSON.parse(fs.readFileSync(bulkQuotesPath, 'utf8'));
            } catch(e) {
                console.warn("Failed to parse bulkQuotes.json:", e.message);
            }
        }

        // Build word counts from quotes
        const wordCounts = {};
        const addQuoteWords = (quoteText) => {
            if (!quoteText) return;
            const matches = quoteText.toUpperCase().match(/[A-Z']{2,}/g) || [];
            matches.forEach(w => {
                const cleanW = w.replace(/^'|'$/g, '');
                if (cleanW.length >= 2) {
                    wordCounts[cleanW] = (wordCounts[cleanW] || 0) + 1;
                }
            });
        };
        customQuotes.forEach(q => addQuoteWords(q.quote));
        bulkQuotes.forEach(q => addQuoteWords(q.quote));

        let maxCount = 1;
        for (let w in wordCounts) {
            if (wordCounts[w] > maxCount) maxCount = wordCounts[w];
        }

        // Generate rarity score metadata (filtered only to playableWords!)
        const dictionaryMeta = {};
        for (let key of playableWords) {
            const w = key.toLowerCase();
            const count = wordCounts[key] || 0;
            const rarity = 1.0 - (Math.log2(count + 1) / Math.log2(maxCount + 1));
            dictionaryMeta[w] = {
                rarity: parseFloat(rarity.toFixed(4)),
                tags: wordTags[w] || []
            };
        }

        // Write shared metadata file
        const metaPath = path.join(__dirname, 'shared', 'dictionary_meta.json');
        fs.writeFileSync(metaPath, JSON.stringify(dictionaryMeta), 'utf8');
        console.log('  -> shared/dictionary_meta.json compiled successfully!');

        // Calculate Quote Difficulties
        const quoteDifficulties = {};
        const calculateQuoteDifficulty = (quoteText) => {
            const matches = (quoteText.toUpperCase().match(/[A-Z']{3,}/g) || [])
                .map(w => w.replace(/^'|'$/g, ''))
                .filter(w => w.length >= 3);
            if (matches.length === 0) return 0.1;
            let sum = 0;
            matches.forEach(w => {
                const count = wordCounts[w] || 0;
                const rarity = 1.0 - (Math.log2(count + 1) / Math.log2(maxCount + 1));
                const lenFactor = Math.min(1, Math.max(0, (w.length - 3) / 8));
                const wordDiff = 0.6 * rarity + 0.4 * lenFactor;
                sum += wordDiff;
            });
            return parseFloat((sum / matches.length).toFixed(4));
        };

        customQuotes.forEach((q, idx) => {
            quoteDifficulties[`c:${idx}`] = calculateQuoteDifficulty(q.quote);
        });
        bulkQuotes.forEach((q, idx) => {
            quoteDifficulties[`b:${idx}`] = calculateQuoteDifficulty(q.quote);
        });

        // Write Cryptogram difficulties mapping
        const difficultiesPath = path.join(__dirname, 'cryptograms', 'src', 'data', 'quoteDifficulties.json');
        fs.writeFileSync(difficultiesPath, JSON.stringify(quoteDifficulties), 'utf8');
        console.log('  -> cryptograms/src/data/quoteDifficulties.json generated successfully!');

        const commonArr = [];
        commonSeed.split(' ').forEach(w => {
            if(!w) return;
            if(playableWords.has(w)) commonArr.push(w);
        });

        const wordleArr = [];
        for (let key of playableWords) {
            if (key.length === 5) {
                wordleArr.push(key);
            }
        }

        const lexiconArr = [];
        for (let key of playableWords) {
            if (key.length >= 3) {
                lexiconArr.push(key);
            }
        }

        // Compile clean modern-English Spelling Bee dictionary (excludes obsolete, archaic, dialect, slang, and unused terms)
        const EN_STOPWORDS = new Set([
            "the","and","is","to","of","in","that","you","it","for","not","with","are","be","have","was","on","as","we","they",
            "this","but","from","or","by","one","my","all","would","can","your","will","about","if","when","what","so","no",
            "who","an","do","more","their","has","our","his","her","he","she","there","been","were","which","into","out","just",
            "like","time","make","know","people","life","love"
        ]);

        const seenBeeQuotes = new Set();
        const beeQuoteLower = {};
        const addBeeQuoteText = (txt) => {
            if (!txt || typeof txt !== 'string') return;
            const norm = txt.trim().toLowerCase();
            if (norm.length < 10 || seenBeeQuotes.has(norm)) return;
            seenBeeQuotes.add(norm);
            const tokens = txt.match(/[A-Za-z]+/g) || [];
            let stopHits = 0;
            for (const t of tokens) {
                if (EN_STOPWORDS.has(t.toLowerCase())) stopHits++;
            }
            if (stopHits < 2) return;
            for (const t of tokens) {
                if (t.length >= 3 && t === t.toLowerCase()) {
                    beeQuoteLower[t] = (beeQuoteLower[t] || 0) + 1;
                }
            }
        };

        customQuotes.forEach(q => addBeeQuoteText(q.quote));
        bulkQuotes.forEach(q => addBeeQuoteText(q.quote));

        const quotemorePath = path.join(__dirname, 'cryptograms', 'src', 'data', 'quotemore.json');
        if (fs.existsSync(quotemorePath)) {
            try {
                const moreQuotes = JSON.parse(fs.readFileSync(quotemorePath, 'utf8'));
                if (Array.isArray(moreQuotes)) {
                    moreQuotes.forEach(q => addBeeQuoteText(q.Quote || q.quote));
                }
            } catch (e) {}
        }

        const extraQuotesPath = path.join(__dirname, 'cryptograms', 'src', 'data', 'quotes.json');
        if (fs.existsSync(extraQuotesPath)) {
            try {
                const extraQuotes = JSON.parse(fs.readFileSync(extraQuotesPath, 'utf8'));
                if (Array.isArray(extraQuotes)) {
                    extraQuotes.forEach(q => addBeeQuoteText(q.quote || q.text || q.Quote));
                }
            } catch (e) {}
        }

        const meaningfulPath = path.join(__dirname, 'cryptograms', 'src', 'data', 'Meaningful Quotes.txt');
        if (fs.existsSync(meaningfulPath)) {
            try {
                fs.readFileSync(meaningfulPath, 'utf8').split(/\r?\n/).forEach(addBeeQuoteText);
            } catch (e) {}
        }

        const beeDefLower = {};
        for (const [w, def] of Object.entries(dictObj)) {
            if ((beeQuoteLower[w] || 0) >= 5 && typeof def === 'string') {
                const clean = def.replace(/\[[^\]]*\]/g, ' ').replace(/\([^)]*\)/g, ' ');
                const toks = clean.match(/[A-Za-z]{3,}/g) || [];
                for (const t of toks) {
                    if (t === t.toLowerCase()) beeDefLower[t] = (beeDefLower[t] || 0) + 1;
                }
            }
        }

        const BEE_BLOCKLIST = new Set([
            // Archaic/obsolete grammar & literary forms
            "thou","thee","thine","thy","thyself","hath","doth","doeth","shalt","wilt","wert","wast",
            "didst","canst","couldst","wouldst","shouldst","mayst","mightst","hast","hadst","dost",
            "knowest","sayest","seest","goest","comest","makest","takest","givest","lovest","livest",
            "thinkest","speakest","forsooth","prithee","methinks","betwixt","ere","whither","thither",
            "hither","wherefore","heretofore","nigh","verily","fain","sooth","quoth","alack","knave",
            "varlet","wight","trow","swain","twain","yore","zounds","nay","yea","aye","anon","hark",
            "hearken","howbeit","mayhap","meseems","mickle","natheless","naught","nought","peradventure",
            "perchance","sith","ween","wot","wist","dight","eft","erst","clepe","beseem","begone","betake",
            // Non-standalone prefixes, abbreviations, dialect/foreign fragments, internet slang
            "pre","non","dis","mis","sec","org","cal","uni","mrs","etc","tho","thru","cuz","ain","aint",
            "gonna","wanna","gotta","kinda","sorta","dunno","yall","nope","yup","yep","ugh","meh","hmm",
            "ooh","ahh","heh","lol","omg","wtf","fyi","diy","faq","brb","idk","tbh","imo","smh","rofl",
            "lmao","ese","uns","dich","geddit","sae","sed","sez","fer","eff","fop","mog","tac","sep",
            "mes","sau","meu","ava","yos","pos","mos","hui","lif","ami","ria","hom","lex","sou","saut",
            "kief","nisi",
            // Coarse profanity & classroom exclusions
            "fuck","fucked","fucking","fucker","fucks","shit","shitting","shitty","shits","bitch",
            "bitches","asshole","assholes","bastard","bastards","cunt","cunts","dick","dicks","pussy",
            "whore","whores","slut","sluts","crap","piss","pissed","cock","cocks","twat","wanker",
            "bollocks","motherfucker","ass","asses","sex","porn","porno","pornography","dildo","penis",
            "vagina","boob","boobs","tits","titty","titties","nigga","nigger","faggot","fag","fags",
            "retard","retarded","kike","spic","chink","wetback","slutty","pimp","pimps","craps","butts",
            "stripper","strippers"
        ]);
        const BEE_PROFANITY_RE = /(fuck|shit|cunt|bitch|whore|asshole|dumbass|jackass|badass|smartass|fatass|kickass|asswipe|dickhead|cocksucker)/i;

        const BEE_BAD_TAG_RE = /^\((obsolete|archaic|scots|scottish|dialect|spenser|shakespeare|milton|scott|chaucer|old english|old norse|middle english|historical|obsolete slang|short for|tradename|abbreviation|initialism|acronym|australian slang|nz slang|south african slang|cockney|slang|colloquial|low|vulgar|coarse slang|hinglish|tupi|nahuatl|zulu|maori|native australian|gaelic|irish|welsh|cornish|manx|anglo-indian|anglo-irish|northern english|provincial|poetic|rare|hungarian|persian|urdu|malay|dutch|portuguese|chinese|turkish|south african|native american|caribbean|canadian|australian|us slang)\b/i;
        const BEE_BAD_BRACKET_RE = /\[(Obs\.?|Obs\.\s*(&|or)\s*R\.?|Archaic|Dial\.?|Scot\.?|Prov\.?|Local[^\]]*|Low|Slang|Poetic|R\.?)\]/i;
        const BEE_AUTHOR_CITE_RE = /\b(Chaucer|Spenser|Shak\.|Shakespeare|Marston|B\.\s*Jonson|Dryden|Milton|Wyclif|Lydgate|Gower|Cowell)\.\s*$/;
        const BEE_XREF_ONLY_RE = /^(See|Same as|Var\. of|Alt\. of|Obs\.|Archaic|A variant of|Variant of|Obsolete form of|Archaic form of|Euphemism for)\b/i;
        const BEE_FOREIGN_NON_LOAN_RE = /\b(monetary unit of|former French coin|old French|Scots dialect|Scottish dialect|used in old records|dialectal|vulgar|profanity|offensive|slang term|slang for)\b/i;

        const hasModernBeeDefinition = (def) => {
            if (!def || typeof def !== 'string') return false;
            return def.split(/\s+\/\s+/).some((sense) => {
                const s = sense.replace(/^\[[^\]]+\]\s*/, '').trim();
                if (!s || s.length < 4) return false;
                if (BEE_BAD_TAG_RE.test(s)) return false;
                if (BEE_BAD_BRACKET_RE.test(s)) return false;
                if (BEE_AUTHOR_CITE_RE.test(s)) return false;
                if (BEE_XREF_ONLY_RE.test(s)) return false;
                if (BEE_FOREIGN_NON_LOAN_RE.test(s)) return false;
                if (/\b(obsolete|archaic)\b/i.test(s.slice(0, 45))) return false;
                if (/^\(Noun\)\s+[A-Z]/.test(s) && /\b(sculptor|painter|composer|author|president|king|queen|emperor|river|city|country|island|mountain|tribe|genus|family of)\b/i.test(s)) return false;
                return true;
            });
        };

        const beeCuratedSet = new Set();
        commonArr.forEach(w => beeCuratedSet.add(w.toLowerCase()));
        Object.values(CONNECTIONS_CATEGORIES).forEach(list => list.forEach(w => beeCuratedSet.add(w.toLowerCase())));

        const crosswordThemesPath = path.join(__dirname, 'crossword', 'themes.json');
        if (fs.existsSync(crosswordThemesPath)) {
            try {
                const cwThemes = JSON.parse(fs.readFileSync(crosswordThemesPath, 'utf8'));
                if (cwThemes && cwThemes.general && typeof cwThemes.general === 'object') {
                    Object.keys(cwThemes.general).forEach(w => beeCuratedSet.add(w.toLowerCase()));
                }
            } catch (e) {}
        }

        const CLASSIC_BEE_WORDS = [
            "chrysanthemum","pharaoh","silhouette","croissant","quasar","platypus","pterodactyl","chihuahua",
            "zucchini","guacamole","cappuccino","pistachio","bougainvillea","daffodil","eucalyptus","sequoia",
            "flamingo","armadillo","narwhal","pangolin","iguana","tarantula","barracuda","dolphin","penguin",
            "koala","kangaroo","alligator","crocodile","rhinoceros","orangutan","porcupine","squirrel","hedgehog",
            "albatross","stethoscope","kaleidoscope","xylophone","accordion","tambourine","ukulele","glockenspiel",
            "bouquet","chauffeur","entrepreneur","reconnaissance","surveillance","fluorescent","incandescent",
            "phosphorescent","iridescent","effervescent","acquiesce","camouflage","sabotage","espionage","cinnamon",
            "cardamom","turmeric","coriander","oregano","rosemary","cilantro","lasagna","ravioli","gnocchi",
            "risotto","tiramisu","meringue","souffle","baguette","brioche","pretzel","baklava","falafel","hummus",
            "saffron","pomegranate","tangerine","cantaloupe","persimmon","artichoke","asparagus","cauliflower",
            "broccoli","avocado","espresso","spaghetti","rhubarb","rutabaga","quinoa","couscous","turquoise",
            "amethyst","emerald","sapphire","obsidian","alabaster","malachite","mahogany","sycamore","magnolia",
            "hibiscus","hydrangea","poinsettia","rhododendron","wisteria","azalea","carnation","dahlia","geranium",
            "gladiolus","asteroid","supernova","equinox","solstice","penumbra","stratosphere","tsunami","typhoon",
            "avalanche","glacier","fjord","peninsula","isthmus","estuary","tributary","geyser","stalactite",
            "stalagmite","catacomb","mausoleum","acropolis","obelisk","ziggurat","pagoda","minaret","cathedral",
            "citadel","veranda","gazebo","pergola","observatory","planetarium","amphitheater","labyrinth","vignette",
            "etiquette","marionette","roulette","masquerade","serenade","marmalade","facade","aristocrat","oligarchy",
            "hierarchy","archaeology","anthropology","paleontology","entomology","ornithology","etymology",
            "meteorology","oceanography","cartography","calligraphy","choreography","cryptography","bibliography",
            "appendicitis","arthritis","bronchitis","cholesterol","concussion","diabetes","diphtheria","emphysema",
            "epilepsy","glaucoma","hemophilia","hemorrhage","hepatitis","hypertension","hypothermia","influenza",
            "insomnia","jaundice","leukemia","malaria","meningitis","migraine","osteoporosis","pneumonia","psoriasis",
            "rheumatism","sciatica","scoliosis","sinusitis","tonsillitis","tuberculosis","vertigo","anesthesia",
            "cardiologist","dermatologist","neurologist","ophthalmologist","pediatrician","psychiatrist",
            "veterinarian","pharmacist","optometrist","chiropractor","orthodontist","protagonist","antagonist",
            "soliloquy","monologue","epilogue","prologue","allegory","alliteration","anachronism","antithesis",
            "aphorism","apostrophe","assonance","cacophony","catharsis","denouement","dystopia","epiphany","epitaph",
            "euphemism","foreshadowing","hyperbole","innuendo","juxtaposition","malapropism","metonymy","mnemonic",
            "neologism","omniscient","onomatopoeia","oxymoron","palindrome","poignant","portmanteau","pseudonym",
            "repartee","rhetoric","staccato","crescendo","diminuendo","fortissimo","pianissimo","allegro","andante",
            "adagio","vibrato","tremolo","arpeggio","pizzicato","falsetto","overture","symphony","concerto",
            "rhapsody","requiem","symposium","colloquium","compendium","consortium","continuum","curriculum",
            "equilibrium","millennium","moratorium","referendum","ultimatum","verbatim","vicarious","ubiquitous",
            "serendipity","ephemeral","quintessential","idiosyncrasy","perspicacious","magnanimous","pusillanimous",
            "equanimity","verisimilitude","sesquipedalian","conscientious","presumptuous","sumptuous","tempestuous",
            "tumultuous","ambiguous","contiguous","ingenuous","assiduous","deciduous","innocuous","superfluous",
            "conspicuous","mellifluous","fortuitous","gratuitous","circuitous","acrimonious","parsimonious",
            "sanctimonious","erroneous","extraneous","heterogeneous","homogeneous","miscellaneous","simultaneous",
            "spontaneous","subterranean","gerrymander","filibuster","gobbledygook","hullabaloo","kerfuffle",
            "persnickety","rigmarole","shenanigans","brouhaha","discombobulate","flabbergast","flummox","knickknack",
            "lackadaisical","pandemonium","pumpernickel","ragamuffin","rapscallion","razzmatazz","ricochet",
            "scallywag","scuttlebutt","wunderkind","zeitgeist","schadenfreude","doppelganger","wanderlust",
            "kindergarten","poltergeist","kitsch","aficionado","guerrilla","embargo","desperado","vigilante",
            "extravaganza","fiasco","graffiti","impresario","incognito","libretto","maestro","manifesto","paparazzi",
            "propaganda","scenario","stiletto","vendetta","virtuoso","alibi","caveat","consensus","facsimile",
            "impromptu","interim","memento","placebo","quorum","subpoena","algorithm","bandwidth","cybernetic",
            "heuristic","hyperlink","metadata","peripheral","phishing","protocol","quantum","recursive",
            "bioluminescent","photosynthesis","metamorphosis","chromosome","mitochondria","chlorophyll","homeostasis",
            "symbiosis","ecosystem","biodiversity","centrifugal","electromagnetic","thermodynamics","crystallography",
            "nanotechnology","biotechnology","telecommunication","infrastructure","bureaucracy","entrepreneurship",
            "philanthropy","sovereignty","jurisdiction","constitutional","parliamentary","diplomatic","geopolitical",
            "chameleon","hippopotamus","volcano","colossal","accommodate","embarrass","necessary","definitely",
            "separate","privilege","apparent","vacuum","weird","receive","believe","rhythm","mischievous"
        ];
        CLASSIC_BEE_WORDS.forEach(w => beeCuratedSet.add(w));

        const beeWords = [];
        for (const [w, def] of Object.entries(dictObj)) {
            if (!/^[a-z]{3,}$/.test(w)) continue;
            if (BEE_BLOCKLIST.has(w) || BEE_PROFANITY_RE.test(w)) continue;
            if (beeCuratedSet.has(w)) {
                beeWords.push(w.toUpperCase());
                continue;
            }
            const ql = beeQuoteLower[w] || 0;
            const dl = beeDefLower[w] || 0;
            const len = w.length;
            let freqOk = false;
            if (len === 3) freqOk = ql >= 4 || (ql >= 2 && dl >= 5);
            else if (len === 4) freqOk = ql >= 3 || (ql >= 1 && dl >= 5);
            else if (len <= 7) freqOk = ql >= 2 || (ql >= 1 && dl >= 3) || dl >= 8;
            else freqOk = ql >= 1 || dl >= 4;
            if (!freqOk) continue;
            if (ql >= 10 || hasModernBeeDefinition(def)) {
                beeWords.push(w.toUpperCase());
            }
        }
        beeWords.sort();
        const beeDictPath = path.join(__dirname, 'shared', 'spelling_bee_words.json');
        fs.writeFileSync(beeDictPath, JSON.stringify({ count: beeWords.length, words: beeWords.join(' ') }), 'utf8');
        console.log(`  -> shared/spelling_bee_words.json compiled with ${beeWords.length} modern English words!`);

        // DefinitionManager update supporting highly optimized getDetails and plural/inflection resolution
        const managerScript = `
window.DefinitionManager = {
    dict: {}, // Cache of loaded letter chunks, e.g. { a: { apple: "...", ... } }
    meta: null,
    _loadingPromise: null,
    // Builds a read-through view over the compact rarity file so callers can keep using
    // meta[word]?.rarity without materialising ~300k objects (big parse + memory win on phones).
    _buildMeta(compact) {
        const rarity = new Map();
        const buckets = compact.r || {};
        for (const value in buckets) {
            const r = parseFloat(value);
            buckets[value].split(' ').forEach(w => { if (w) rarity.set(w, r); });
        }
        const extra = new Set((compact.x || '').split(' ').filter(Boolean));
        const tags = compact.t || {};
        const fallback = compact.d !== undefined ? compact.d : 1;
        const overrides = new Map();
        let lexicon = null;
        const inLexicon = (w) => {
            if (extra.has(w)) return true;
            if (!lexicon) {
                const src = window.LEXICON_WORDS;
                lexicon = new Set(typeof src === 'string' ? src.toLowerCase().split(' ')
                    : (src && typeof src === 'object' ? Object.keys(src).map(k => k.toLowerCase()) : []));
            }
            return lexicon.has(w);
        };
        const lookup = (key) => {
            if (typeof key !== 'string') return undefined;
            if (overrides.has(key)) return overrides.get(key);
            if (rarity.has(key)) return { rarity: rarity.get(key), tags: tags[key] || [] };
            if (inLexicon(key)) return { rarity: fallback, tags: tags[key] || [] };
            return undefined;
        };
        return new Proxy({}, {
            get: (_t, key) => lookup(key),
            has: (_t, key) => lookup(key) !== undefined,
            set: (_t, key, value) => { overrides.set(key, value); return true; }
        });
    },
    async load() {
        if (this.meta) return;
        if (this._loadingPromise) return this._loadingPromise;
        
        this._loadingPromise = fetch('../shared/dictionary_rarity.json')
            .then(res => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
            .then(data => { this.meta = this._buildMeta(data); })
            .catch(() => fetch('../shared/dictionary_meta.json')
                .then(res => res.json())
                .then(data => { this.meta = data; }))
            .catch(err => {
                console.error("Failed to load local dictionary meta:", err);
                this.meta = {};
            });

        return this._loadingPromise;
    },

    async getChunk(letter) {
        if (this.dict[letter]) return this.dict[letter];
        try {
            const res = await fetch(\`../shared/dict/\${letter}.json\`);
            const data = await res.json();
            this.dict[letter] = data.words || {};
            if (!this.meta) {
                this.meta = {};
                Object.assign(this.meta, data.meta || {});
            }
            return this.dict[letter];
        } catch (e) {
            console.error(\`Failed to load chunk for letter \${letter}:\`, e);
            return {};
        }
    },
    // Resolves plurals, past tense (-ed), active participles (-ing), agent nouns (-er)
    getBaseWord(w, chunk) {
        if (!chunk) return null;
        if (chunk[w]) return { word: w, prefix: "" };
        
        const len = w.length;

        // 1. Plurals ending in -ies -> -y (e.g. berries -> berry)
        if (w.endsWith('ies') && len > 3) {
            const base = w.slice(0, -3) + 'y';
            if (chunk[base]) return { word: base, prefix: \`[Plural of \${base.toUpperCase()}] \` };
        }
        // 2. Plurals ending in -es (e.g. foxes -> fox)
        if (w.endsWith('es') && len > 2) {
            const base = w.slice(0, -2);
            if (chunk[base]) return { word: base, prefix: \`[Plural of \${base.toUpperCase()}] \` };
        }
        // 3. Plurals ending in -s (e.g. dogs -> dog)
        if (w.endsWith('s') && len > 1) {
            const base = w.slice(0, -1);
            if (chunk[base]) return { word: base, prefix: \`[Plural of \${base.toUpperCase()}] \` };
        }
        // 4. Past tense ending in -ed (e.g. walked -> walk, baked -> bake)
        if (w.endsWith('ed') && len > 3) {
            let base = w.slice(0, -2);
            if (chunk[base]) return { word: base, prefix: \`[Past tense of \${base.toUpperCase()}] \` };
            base = w.slice(0, -1); // e.g. baked -> bake
            if (chunk[base]) return { word: base, prefix: \`[Past tense of \${base.toUpperCase()}] \` };
        }
        // 5. Present participle ending in -ing (e.g. walking -> walk)
        if (w.endsWith('ing') && len > 4) {
            const base = w.slice(0, -3);
            if (chunk[base]) return { word: base, prefix: \`[Present participle of \${base.toUpperCase()}] \` };
        }
        // 6. Agent nouns ending in -er (e.g. runner -> run)
        if (w.endsWith('er') && len > 3) {
            const base = w.slice(0, -2);
            if (chunk[base]) return { word: base, prefix: \`[Agent of \${base.toUpperCase()}] \` };
        }

        return null;
    },
    async getDetails(word) {
        if (!word) return { def: "", rarity: 0.5, tags: [] };
        const w = word.toLowerCase().trim();
        const letter = w.charAt(0);
        if (!/[a-z]/.test(letter)) return { def: "", rarity: 0.5, tags: [] };

        const chunk = await this.getChunk(letter);
        const resolved = this.getBaseWord(w, chunk);
        
        if (resolved) {
            const targetWord = resolved.word;
            const metadata = (this.meta && this.meta[targetWord]) || { rarity: 0.5, tags: [] };
            return {
                def: resolved.prefix + (chunk[targetWord] || "A valid English word."),
                rarity: metadata.rarity !== undefined ? metadata.rarity : 0.5,
                tags: metadata.tags || []
            };
        }

        return { def: "", rarity: 0.5, tags: [] };
    },
    async get(word) {
        const details = await this.getDetails(word);
        return details.def || null;
    }
};
`;

        // Compact rarity file for mobile: words at the default rarity (1) are implied by LEXICON_WORDS,
        // so only the ~8% with real frequency data are stored, bucketed by exact rarity value.
        {
            const lexiconLower = new Set(lexiconArr.map(w => w.toLowerCase()));
            const buckets = {};
            const extra = [];
            const tagsOut = {};
            for (const [w, m] of Object.entries(dictionaryMeta)) {
                if (m.tags && m.tags.length) tagsOut[w] = m.tags;
                if (m.rarity === 1) {
                    if (!lexiconLower.has(w)) extra.push(w);
                    continue;
                }
                (buckets[m.rarity] = buckets[m.rarity] || []).push(w);
            }
            const compact = { v: 1, d: 1, r: {}, x: extra.join(' '), t: tagsOut };
            for (const k of Object.keys(buckets)) compact.r[k] = buckets[k].join(' ');
            fs.writeFileSync(path.join(__dirname, 'shared', 'dictionary_rarity.json'), JSON.stringify(compact), 'utf8');
            console.log('  -> shared/dictionary_rarity.json compiled (compact rarity map for mobile)!');
        }

        const jsContent = `window.COMMON_WORDS_SEED = "${commonArr.join(' ')}";\nwindow.WORDLE_WORDS = "${wordleArr.join(' ')}";\nwindow.LEXICON_WORDS = "${lexiconArr.join(' ')}";\n${managerScript}`;
        fs.writeFileSync(dictionaryPath, jsContent, 'utf8');
        console.log('  -> shared/dictionary.js successfully compiled offline fast database!');

        // Write 26 alphabetical dictionary chunks to shared/dict/*.json
        const dictOutputDir = path.join(__dirname, 'shared', 'dict');
        if (!fs.existsSync(dictOutputDir)) {
            fs.mkdirSync(dictOutputDir, { recursive: true });
        } else {
            // Clear existing JSON files in shared/dict/ to avoid orphaned data
            fs.readdirSync(dictOutputDir).forEach(file => {
                if (file.endsWith('.json')) {
                    fs.unlinkSync(path.join(dictOutputDir, file));
                }
            });
        }

        const chunks = {};
        for (let i = 97; i <= 122; i++) {
            chunks[String.fromCharCode(i)] = { words: {}, meta: {} };
        }

        for (let key of playableWords) {
            const w = key.toLowerCase();
            const firstChar = w.charAt(0);
            if (chunks[firstChar]) {
                if (dictObj[w]) {
                    chunks[firstChar].words[w] = dictObj[w];
                }
                if (dictionaryMeta[w]) {
                    chunks[firstChar].meta[w] = dictionaryMeta[w];
                }
            }
        }

        for (let char in chunks) {
            const chunkPath = path.join(dictOutputDir, `${char}.json`);
            fs.writeFileSync(chunkPath, JSON.stringify(chunks[char]), 'utf8');
        }
        console.log('  -> 26 alphabetical dictionary chunks written successfully to shared/dict/*.json!');
    } catch (err) {
        console.error('  ⚠️ Error parsing master dictionary:', err.message);
        process.exit(1);
    }

    // 2. Build Root Assets
    console.log('> Copying root assets...');
    ['index.html', 'style.css', 'main.js', 'manifest.json', 'sw.js'].forEach(file => {
        if (fs.existsSync(file)) {
            fs.copyFileSync(file, path.join(distDir, file));
        }
    });

    // 2b. Copy PWA Icons
    console.log('> Copying PWA Icons...');
    copyRecursiveWithLog(path.join(__dirname, 'icons'), path.join(distDir, 'icons'));

    // 3. Build Cryptograms
    console.log('> Building Cryptograms...');
    const cryptoDir = path.join(__dirname, 'cryptograms');
    const cryptoCmd = hasNodeModules(cryptoDir) ? 'npm run build' : 'npm install && npm run build';
    run(cryptoCmd, cryptoDir);
    copyRecursiveWithLog(path.join(cryptoDir, 'dist'), path.join(distDir, 'cryptograms'));

    // 4. Build Anxiety3 (React)
    console.log('> Building Anxiety3...');
    const anxietyDir = path.join(__dirname, 'anxiety3');
    const anxietyCmd = hasNodeModules(anxietyDir) ? 'npm run build' : 'npm install && npm run build';
    run(anxietyCmd, anxietyDir);
    copyRecursiveWithLog(path.join(anxietyDir, 'dist'), path.join(distDir, 'anxiety3'));

    // 5. Build HexEnergy (Static + Assets)
    console.log('> Building HexEnergy...');
    copyRecursiveWithLog(path.join(__dirname, 'hexenergy'), path.join(distDir, 'hexenergy'));

    // 6. Build Wordle (Static + Assets)
    console.log('> Building Wordle...');
    copyRecursiveWithLog(path.join(__dirname, 'wordle'), path.join(distDir, 'wordle'));

    // 7. Build Bejewelled (Static + Assets)
    console.log('> Building Gem Rush (Bejewelled)...');
    copyRecursiveWithLog(path.join(__dirname, 'bejewelled'), path.join(distDir, 'bejewelled'));

    // 8. Build Lexicon Drop (Static + Assets)
    console.log('> Building Lexicon Drop (Static)...');
    copyRecursiveWithLog(path.join(__dirname, 'lexicondrop'), path.join(distDir, 'lexicondrop'));

    // 8b. Build Lights Out (Static + Assets)
    console.log('> Building Lights Out...');
    copyRecursiveWithLog(path.join(__dirname, 'lightsout'), path.join(distDir, 'lightsout'));

    // 8c. Build Synapse Flow (Static + Assets)
    console.log('> Building Synapse Flow...');
    copyRecursiveWithLog(path.join(__dirname, 'synapseflow'), path.join(distDir, 'synapseflow'));

    // 8d. Build ClusterPuck (Static + Assets)
    console.log('> Building ClusterPuck...');
    copyRecursiveWithLog(path.join(__dirname, 'clusterpurge'), path.join(distDir, 'clusterpurge'));

    // 8e. Build Signal Merge (Static + Assets)
    console.log('> Building Signal Merge...');
    copyRecursiveWithLog(path.join(__dirname, 'signalmerge'), path.join(distDir, 'signalmerge'));

    // 8f. Build Memory Pulse (Static + Assets)
    console.log('> Building Memory Pulse...');
    copyRecursiveWithLog(path.join(__dirname, 'memorypulse'), path.join(distDir, 'memorypulse'));

    // 8g. Build Pixel Decode (Static + Assets)
    console.log('> Building Pixel Decode...');
    copyRecursiveWithLog(path.join(__dirname, 'pixeldecode'), path.join(distDir, 'pixeldecode'));

    // 8h. Build Minesweeper Zen (Static + Assets)
    console.log('> Building Minesweeper Zen...');
    copyRecursiveWithLog(path.join(__dirname, 'minesweeperzen'), path.join(distDir, 'minesweeperzen'));

    // 8i. Build Spelling Bee (Static + Assets)
    console.log('> Building Spelling Bee...');
    copyRecursiveWithLog(path.join(__dirname, 'spellingbee'), path.join(distDir, 'spellingbee'));

    // 8j. Build Tetraflow (Static + Assets)
    console.log('> Building Tetraflow...');
    copyRecursiveWithLog(path.join(__dirname, 'tetris'), path.join(distDir, 'tetris'));

    // 8l. Build GeoSnap (Static + Assets)
    console.log('> Building GeoSnap...');
    copyRecursiveWithLog(path.join(__dirname, 'geopuzzle'), path.join(distDir, 'geopuzzle'));

    // 8m. Build Cyber Crossword (Static + Assets)
    console.log('> Building Cyber Crossword...');
    copyRecursiveWithLog(path.join(__dirname, 'crossword'), path.join(distDir, 'crossword'));

    // 8n. Build Arrow Flow (Static + Assets)
    console.log('> Building Arrow Flow...');
    copyRecursiveWithLog(path.join(__dirname, 'arrowflow'), path.join(distDir, 'arrowflow'));

    // 8o. Build Neon Breaker (Static + Assets)
    console.log('> Building Neon Breaker...');
    copyRecursiveWithLog(path.join(__dirname, 'neonbreaker'), path.join(distDir, 'neonbreaker'));

    // 8p. Build Star Vector (Static + Assets)
    console.log('> Building Star Vector...');
    copyRecursiveWithLog(path.join(__dirname, 'starvector'), path.join(distDir, 'starvector'));

    // 8q. Build Orb Pop (Static + Assets)
    console.log('> Building Orb Pop...');
    copyRecursiveWithLog(path.join(__dirname, 'orbpop'), path.join(distDir, 'orbpop'));

    // 8r. Build Prism Drop (Static + Assets)
    console.log('> Building Prism Drop...');
    copyRecursiveWithLog(path.join(__dirname, 'prismdrop'), path.join(distDir, 'prismdrop'));

    // 8s. Build You Don't Know Squat (Static + Assets)
    console.log('> Building You Don\'t Know Squat...');
    copyRecursiveWithLog(path.join(__dirname, 'dontknowsquat'), path.join(distDir, 'dontknowsquat'));

    // 8t. Build Untangle (Static + Assets)
    console.log('> Building Untangle...');
    copyRecursiveWithLog(path.join(__dirname, 'untangle'), path.join(distDir, 'untangle'));

    // 8u. Build Black Box (Static + Assets)
    console.log('> Building Black Box...');
    copyRecursiveWithLog(path.join(__dirname, 'blackbox'), path.join(distDir, 'blackbox'));

    // 8v. Build Ricochet (Static + Assets)
    console.log('> Building Ricochet...');
    copyRecursiveWithLog(path.join(__dirname, 'ricochet'), path.join(distDir, 'ricochet'));

    // 8w. Build SameGame (Static + Assets)
    console.log('> Building SameGame...');
    copyRecursiveWithLog(path.join(__dirname, 'samegame'), path.join(distDir, 'samegame'));

    // 8x. Build Codebreaker (Static + Assets)
    console.log('> Building Codebreaker...');
    copyRecursiveWithLog(path.join(__dirname, 'codebreaker'), path.join(distDir, 'codebreaker'));

    // 8y. Build Galaxies (Static + Assets)
    console.log('> Building Galaxies...');
    copyRecursiveWithLog(path.join(__dirname, 'galaxies'), path.join(distDir, 'galaxies'));

    // 8z. Build Ember Hop (Static + Assets)
    console.log('> Building Ember Hop...');
    copyRecursiveWithLog(path.join(__dirname, 'emberhop'), path.join(distDir, 'emberhop'));

    console.log('> Building Tidebell...');
    copyRecursiveWithLog(path.join(__dirname, 'tidebell'), path.join(distDir, 'tidebell'));

    // 9. Copy Shared Scripts/Assets
    console.log('> Copying Shared Assets...');
    copyRecursiveWithLog(path.join(__dirname, 'shared'), path.join(distDir, 'shared'));
    // dictionary_compact.json (22 MB) is a build intermediate that no page fetches; keep it out of the deploy.
    fs.rmSync(path.join(distDir, 'shared', 'dictionary_compact.json'), { force: true });

    // 10. Copy Shared Scripts
    if (fs.existsSync(path.join(__dirname, 'timeLimit.js'))) {
        fs.copyFileSync(path.join(__dirname, 'timeLimit.js'), path.join(distDir, 'timeLimit.js'));
    }

    // 11. Mobile: precompile in-browser Babel + Tailwind Play CDN pages into static assets.
    // @babel/standalone (~3 MB) and the Tailwind JIT runtime (MutationObserver on every DOM change)
    // are the two heaviest costs on phones. Tools come from the cryptograms toolchain installed above.
    optimizeRuntimePages(distDir, path.join(__dirname, 'cryptograms', 'node_modules'));

    console.log('\n✅ Build verification passed! Output is in /dist');


} catch (error) {
    console.error('\n❌ Build Failed:', error.message);
    process.exit(1);
}
