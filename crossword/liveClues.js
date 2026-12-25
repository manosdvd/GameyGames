// Live Crossword Clue Engine (Keyless Public APIs + Netlify RSS Proxy + Daily Cache)
// Sources:
//  - live_news: /api/crossword-news (NPR/BBC/Ars RSS) with direct Wikipedia News/OnThisDay fallback
//  - live_trending: Wikipedia REST Featured Feed (mostread + onthisday) + /api/crossword-news
//  - live_trivia: The Trivia API v2 + Open Trivia Database (Film, TV, Music, Games, Arts, Science)

(function () {
    const CACHE_PREFIX = 'neuro_crossword_live_v1_';

    const STOPWORDS = new Set([
        'THE', 'AND', 'FOR', 'WITH', 'FROM', 'THAT', 'THIS', 'WHAT', 'WHEN', 'WHERE',
        'WHOSE', 'WHICH', 'WHILE', 'WILL', 'WOULD', 'COULD', 'SHOULD', 'ABOUT', 'AFTER',
        'BEFORE', 'UNDER', 'OVER', 'INTO', 'ONTO', 'UPON', 'THEIR', 'THERE', 'THESE',
        'THOSE', 'HAVE', 'BEEN', 'BEING', 'MORE', 'MOST', 'THAN', 'THEN', 'JUST', 'ONLY',
        'ALSO', 'VERY', 'SOME', 'MANY', 'MUCH', 'SUCH', 'EVEN', 'STILL', 'BACK', 'DOWN',
        'HERE', 'HIGH', 'LAST', 'LONG', 'MAKE', 'MADE', 'NEXT', 'OPEN', 'PART', 'SAME',
        'SHOW', 'TAKE', 'TOOK', 'TIME', 'WORK', 'YEAR', 'YEARS', 'DAYS', 'WEEK', 'WEEKS',
        'MONTH', 'TODAY', 'LIVE', 'NEWS', 'SAYS', 'SAID', 'TELL', 'TOLD', 'FIRST', 'SECOND',
        'THIRD', 'AGAINST', 'BETWEEN', 'THROUGH', 'DURING', 'AMONG', 'AROUND', 'BEHIND',
        'BEYOND', 'WITHOUT', 'WITHIN', 'ACROSS', 'REPORT', 'UPDATE', 'WATCH', 'VIDEO',
        'WORLD', 'STATE', 'STATES', 'PEOPLE', 'PUBLIC', 'GROUP', 'MAJOR', 'LOCAL',
        'MILLION', 'BILLION', 'PERCENT', 'ANOTHER', 'BECAUSE', 'HOWEVER', 'ALREADY'
    ]);

    function todayKey() {
        return new Date().toISOString().slice(0, 10);
    }

    function escapeRegex(s) {
        return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function decodeHtml(str) {
        if (!str) return '';
        const el = document.createElement('textarea');
        el.innerHTML = str.replace(/<[^>]+>/g, ' ');
        return el.value.replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
    }

    function addClue(map, word, clue) {
        if (!word || !clue) return;
        const clean = word.toUpperCase();
        if (!/^[A-Z]{3,11}$/.test(clean) || STOPWORDS.has(clean)) return;
        if (/(.)\1\1/.test(clean)) return;
        if (new RegExp(`\\b${escapeRegex(clean)}\\b`, 'i').test(clue)) return;
        if (!map[clean]) map[clean] = [];
        if (!map[clean].includes(clue) && map[clean].length < 3) {
            map[clean].push(clue);
        }
    }

    function mergeMaps(target, incoming) {
        if (!incoming) return;
        for (const [w, val] of Object.entries(incoming)) {
            const arr = Array.isArray(val) ? val : [val];
            for (const c of arr) addClue(target, w, c);
        }
    }

    async function fetchJsonTimeout(url, ms = 5000) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), ms);
        try {
            const res = await fetch(url, { signal: controller.signal });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.json();
        } finally {
            clearTimeout(timer);
        }
    }

    function extractFillInTheBlank(rawSentence, sourceTag) {
        const text = decodeHtml(rawSentence);
        if (text.length < 26 || text.length > 130) return null;
        const matches = [...text.matchAll(/\b([A-Za-z]{4,10})\b/g)];
        if (matches.length < 4) return null;

        let best = null;
        let bestScore = -1;
        for (const m of matches) {
            const raw = m[1];
            const upper = raw.toUpperCase();
            if (STOPWORDS.has(upper) || !/^[A-Z]{4,10}$/.test(upper)) continue;
            let score = 0;
            if (m.index > 0 && /^[A-Z][a-z]+$/.test(raw)) score += 28;
            if (/^[A-Z]{4,6}$/.test(raw)) score += 22;
            if (upper.length >= 4 && upper.length <= 7) score += 14;
            const rel = m.index / text.length;
            if (rel > 0.1 && rel < 0.9) score += 10;
            if (score > bestScore) {
                bestScore = score;
                best = upper;
            }
        }
        if (!best || bestScore < 18) return null;

        const masked = text.replace(new RegExp(`\\b${escapeRegex(best)}(?:'s|s)?\\b`, 'gi'), '_____');
        if (!masked.includes('_____')) return null;
        return { word: best, clue: `"${masked}" (${sourceTag})` };
    }

    // Extract single-word OR classic 2-word NYT-style fill-in-the-blank clues from Wikipedia articles
    function extractWikiArticleClue(rawTitle, rawDesc, tag) {
        const title = (rawTitle || '').replace(/_/g, ' ').replace(/\s*\([^)]*\)\s*$/, '').trim();
        const desc = (rawDesc || '').trim();
        if (!title || !desc || desc.length < 8 || desc.length > 96) return null;
        if (/disambiguation|list of|deaths in|wikipedia|main page/i.test(title) || /disambiguation/i.test(desc)) return null;

        const capDesc = desc.charAt(0).toUpperCase() + desc.slice(1);
        const stripped = title.replace(/^The\s+/i, '').trim();

        // Case 1: Single-word title (e.g., "Dune", "Werwulf")
        if (/^[A-Za-z]{3,11}$/.test(stripped)) {
            return { word: stripped.toUpperCase(), clue: `${capDesc} (${tag})` };
        }

        // Case 2: Two-word title -> NYT-style fill-in-the-blank (e.g., "Taylor ___: American singer")
        const parts = stripped.split(/\s+/);
        if (parts.length === 2 && /^[A-Za-z]{3,11}$/.test(parts[0]) && /^[A-Za-z]{4,10}$/.test(parts[1])) {
            const ans = parts[1].toUpperCase();
            if (!STOPWORDS.has(ans) && !new RegExp(`\\b${escapeRegex(ans)}\\b`, 'i').test(capDesc)) {
                return { word: ans, clue: `${parts[0]} _____ — ${capDesc} (${tag})` };
            }
        }
        return null;
    }

    // 1. Wikipedia REST Featured Feed (Trending + In the News + On This Day — keyless & CORS-friendly)
    async function fetchWikipediaDaily() {
        const now = new Date();
        const dates = [now, new Date(now.getTime() - 86400000)];
        const trending = {};
        const news = {};

        for (const d of dates) {
            const yyyy = d.getUTCFullYear();
            const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
            const dd = String(d.getUTCDate()).padStart(2, '0');
            try {
                const data = await fetchJsonTimeout(
                    `https://en.wikipedia.org/api/rest_v1/feed/featured/${yyyy}/${mm}/${dd}`,
                    5000
                );

                for (const art of (data?.mostread?.articles || [])) {
                    const pair = extractWikiArticleClue(art.normalizedtitle || art.title, art.description, 'Trending');
                    if (pair) addClue(trending, pair.word, pair.clue);
                }

                for (const item of (data?.news || [])) {
                    const extracted = extractFillInTheBlank(item.story || '', 'In the News');
                    if (extracted) addClue(news, extracted.word, extracted.clue);
                    for (const lk of (item.links || []).slice(0, 3)) {
                        const pair = extractWikiArticleClue(lk.normalizedtitle || lk.title, lk.description, 'In the News');
                        if (pair) addClue(news, pair.word, pair.clue);
                    }
                }

                for (const ev of (data?.onthisday || []).slice(0, 12)) {
                    const yr = ev.year ? `${ev.year}` : 'History';
                    const extracted = extractFillInTheBlank(ev.text || '', `On This Day ${yr}`);
                    if (extracted) addClue(trending, extracted.word, extracted.clue);
                }

                if (Object.keys(trending).length > 0 || Object.keys(news).length > 0) {
                    return { trending, news, ok: true };
                }
            } catch {
                // Fall back to previous UTC date
            }
        }
        return { trending, news, ok: false };
    }

    // 2. Netlify Serverless RSS + News Proxy (/api/crossword-news)
    async function fetchServerNews() {
        if (window.location.protocol === 'file:') {
            return { ok: false, sources: [], news: {}, trending: {} };
        }
        try {
            const data = await fetchJsonTimeout('/api/crossword-news', 5000);
            if (data && (data.newsClues || data.trendingClues)) {
                return {
                    ok: true,
                    sources: data.sources || ['News RSS'],
                    news: data.newsClues || {},
                    trending: data.trendingClues || {}
                };
            }
        } catch {
            // Expected when running on a plain static server without Netlify Functions
        }
        return { ok: false, sources: [], news: {}, trending: {} };
    }

    // 3. Pop Culture & General Trivia (The Trivia API v2 + OpenTDB — keyless & CORS-friendly)
    function normalizeTriviaAnswer(raw) {
        const clean = decodeHtml(raw)
            .replace(/^(The|A|An)\s+/i, '')
            .replace(/['’]s$/i, '')
            .trim();
        if (/^[A-Za-z]{3,11}$/.test(clean)) return clean.toUpperCase();
        return null;
    }

    function polishTriviaQuestion(rawQ, tag) {
        let q = decodeHtml(rawQ)
            .replace(/\s*\?+\s*$/, '')
            .replace(/^(What|Which) is the name of (the )?/i, '')
            .replace(/^Which of (these|the following) /i, '')
            .trim();
        if (!q || q.length < 12 || q.length > 120) return null;
        q = q.charAt(0).toUpperCase() + q.slice(1);
        return tag ? `${q} (${tag})` : q;
    }

    function cleanOpenTdbCategory(rawCat) {
        const c = decodeHtml(rawCat || '').replace(/^Entertainment:\s*/i, '').replace(/^Science:\s*/i, '').trim();
        if (/cartoon/i.test(c)) return 'Animation';
        if (/anime|manga/i.test(c)) return 'Anime';
        if (/video games/i.test(c)) return 'Gaming';
        if (/board games/i.test(c)) return 'Games';
        if (/general knowledge/i.test(c)) return 'Trivia';
        if (/science & nature/i.test(c)) return 'Science';
        if (/television/i.test(c)) return 'TV';
        if (/computers/i.test(c)) return 'Tech';
        if (/mythology/i.test(c)) return 'Myth';
        if (/geography/i.test(c)) return 'Geo';
        return c.split(/[:&]/)[0].trim().slice(0, 12) || 'Trivia';
    }

    async function fetchLiveTrivia() {
        const clues = {};
        const sources = [];

        const [triviaApiRes, openTdbRes] = await Promise.allSettled([
            fetchJsonTimeout(
                'https://the-trivia-api.com/v2/questions?limit=50&categories=film_and_tv,music,arts_and_literature,sport_and_leisure,science,general_knowledge',
                5500
            ),
            fetchJsonTimeout(
                'https://opentdb.com/api.php?amount=45&type=multiple',
                5500
            )
        ]);

        if (triviaApiRes.status === 'fulfilled' && Array.isArray(triviaApiRes.value)) {
            let added = 0;
            for (const q of triviaApiRes.value) {
                const ans = normalizeTriviaAnswer(q.correctAnswer || '');
                if (!ans) continue;
                const cat = (q.category || '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
                const shortCat = cat.includes('Film') ? 'Film/TV' : cat.includes('Music') ? 'Music' : cat.includes('Sport') ? 'Sports' : cat.includes('Arts') ? 'Arts' : cat.includes('Science') ? 'Science' : 'Trivia';
                const clue = polishTriviaQuestion(q.question?.text || '', shortCat);
                if (clue) {
                    const before = (clues[ans] || []).length;
                    addClue(clues, ans, clue);
                    if ((clues[ans] || []).length > before) added++;
                }
            }
            if (added > 0) sources.push('Trivia API');
        }

        if (openTdbRes.status === 'fulfilled' && Array.isArray(openTdbRes.value?.results)) {
            let added = 0;
            for (const q of openTdbRes.value.results) {
                const ans = normalizeTriviaAnswer(q.correct_answer || '');
                if (!ans) continue;
                const shortCat = cleanOpenTdbCategory(q.category);
                const clue = polishTriviaQuestion(q.question || '', shortCat);
                if (clue) {
                    const before = (clues[ans] || []).length;
                    addClue(clues, ans, clue);
                    if ((clues[ans] || []).length > before) added++;
                }
            }
            if (added > 0) sources.push('OpenTDB');
        }

        return { clues, sources, ok: Object.keys(clues).length >= 4 };
    }

    function readCache(themeId) {
        try {
            const raw = localStorage.getItem(`${CACHE_PREFIX}${themeId}_${todayKey()}`);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (parsed && parsed.words && Object.keys(parsed.words).length >= 4) {
                return parsed;
            }
        } catch {}
        return null;
    }

    function writeCache(themeId, payload) {
        try {
            // Clear stale previous-day caches for this theme
            for (let i = localStorage.length - 1; i >= 0; i--) {
                const k = localStorage.key(i);
                if (k && k.startsWith(`${CACHE_PREFIX}${themeId}_`) && !k.endsWith(todayKey())) {
                    localStorage.removeItem(k);
                }
            }
            localStorage.setItem(`${CACHE_PREFIX}${themeId}_${todayKey()}`, JSON.stringify(payload));
        } catch {}
    }

    window.LiveClueEngine = {
        isLiveTheme(themeId) {
            return themeId === 'live_news' || themeId === 'live_trending' || themeId === 'live_trivia';
        },

        async fetchTheme(themeId, { forceRefresh = false } = {}) {
            if (!forceRefresh) {
                const cached = readCache(themeId);
                if (cached) {
                    return { ...cached, status: 'cached' };
                }
            }

            const words = {};
            const sources = new Set();

            if (themeId === 'live_news') {
                const [srv, wiki] = await Promise.all([fetchServerNews(), fetchWikipediaDaily()]);
                if (srv.ok) {
                    mergeMaps(words, srv.news);
                    srv.sources.forEach(s => sources.add(s));
                }
                if (wiki.ok) {
                    mergeMaps(words, wiki.news);
                    if (Object.keys(words).length < 18) mergeMaps(words, wiki.trending);
                    sources.add('Wikipedia');
                }
            } else if (themeId === 'live_trending') {
                const [wiki, srv] = await Promise.all([fetchWikipediaDaily(), fetchServerNews()]);
                if (wiki.ok) {
                    mergeMaps(words, wiki.trending);
                    mergeMaps(words, wiki.news);
                    sources.add('Wikipedia');
                }
                if (srv.ok) {
                    mergeMaps(words, srv.trending);
                    srv.sources.forEach(s => sources.add(s));
                }
            } else if (themeId === 'live_trivia') {
                const trivia = await fetchLiveTrivia();
                if (trivia.ok) {
                    mergeMaps(words, trivia.clues);
                    trivia.sources.forEach(s => sources.add(s));
                }
            }

            const count = Object.keys(words).length;
            if (count >= 4) {
                const payload = {
                    words,
                    sources: Array.from(sources),
                    fetchedAt: new Date().toISOString()
                };
                writeCache(themeId, payload);
                return { ...payload, status: 'live' };
            }

            return {
                words: {},
                sources: [],
                status: 'offline'
            };
        }
    };
})();
