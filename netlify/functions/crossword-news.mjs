// Netlify Serverless Function: Live News & Trending Crossword Clues
// Fetches free, keyless RSS news feeds + Wikipedia Featured/Trending feeds server-side
// and transforms headlines & trending topics into crossword-ready word/clue pairs.
// Endpoint: /api/crossword-news (or /.netlify/functions/crossword-news)

const STOPWORDS = new Set([
  'THE', 'AND', 'FOR', 'WITH', 'FROM', 'THAT', 'THIS', 'WHAT', 'WHEN', 'WHERE',
  'WHOSE', 'WHICH', 'WHILE', 'WILL', 'WOULD', 'COULD', 'SHOULD', 'ABOUT', 'AFTER',
  'BEFORE', 'UNDER', 'OVER', 'INTO', 'ONTO', 'UPON', 'THEIR', 'THERE', 'THESE',
  'THOSE', 'HAVE', 'BEEN', 'BEING', 'MORE', 'MOST', 'THAN', 'THEN', 'JUST', 'ONLY',
  'ALSO', 'VERY', 'SOME', 'MANY', 'MUCH', 'SUCH', 'EVEN', 'STILL', 'BACK', 'DOWN',
  'HERE', 'HIGH', 'LAST', 'LONG', 'MAKE', 'MADE', 'NEXT', 'OPEN', 'PART', 'SAME',
  'SHOW', 'TAKE', 'TOOK', 'TIME', 'WORK', 'YEAR', 'YEARS', 'DAYS', 'WEEK', 'WEEKS',
  'MONTH', 'TODAY', 'LIVE', 'NEWS', 'SAYS', 'SAID', 'TELL', 'TOLD', 'SAYS', 'CALLS',
  'CALLED', 'FIRST', 'SECOND', 'THIRD', 'AGAINST', 'BETWEEN', 'THROUGH', 'DURING',
  'AMONG', 'AROUND', 'BEHIND', 'BEYOND', 'WITHOUT', 'WITHIN', 'ACROSS', 'TOWARD',
  'REPORT', 'REPORTS', 'UPDATE', 'WATCH', 'VIDEO', 'PHOTO', 'PHOTOS', 'OPINION',
  'REVIEW', 'GUIDE', 'EXPLAINED', 'BREAKING', 'LATEST', 'WORLD', 'STATE', 'STATES',
  'PEOPLE', 'PUBLIC', 'GROUP', 'MAJOR', 'LOCAL', 'EARLY', 'LATER', 'NEWEST',
  'MILLION', 'BILLION', 'PERCENT', 'ACCORDING', 'OFFICIALS', 'EXPECTED', 'FOLLOWING',
  'ANOTHER', 'BECAUSE', 'HOWEVER', 'ALREADY', 'GETTING', 'LOOKING', 'KEEPING',
  'FINDING', 'COMING', 'GOING', 'TAKING', 'MAKING', 'GIVING', 'SAYING', 'USING',
  'BASED', 'NEEDS', 'WANTS', 'PLANS', 'FACES', 'FINDS', 'SEEKS', 'AIMS', 'HITS',
  'SETS', 'GETS', 'PUTS', 'RUNS', 'ADDS', 'CUTS', 'ENDS', 'WON', 'LOST', 'BEST'
]);

const RSS_FEEDS = [
  { name: 'NPR', url: 'https://feeds.npr.org/1001/rss.xml' },
  { name: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  { name: 'BBC Arts', url: 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml' },
  { name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index' }
];

function decodeEntities(str) {
  if (!str) return '';
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&#x27;/gi, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, num) => {
      const code = parseInt(num, 10);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractHeadlineClue(rawTitle, sourceName) {
  const title = decodeEntities(rawTitle);
  if (title.length < 28 || title.length > 125) return null;
  if (/^(watch|listen|photos?|live updates?):/i.test(title)) return null;

  // Tokenize words with positions
  const matches = [...title.matchAll(/\b([A-Za-z]{4,10})\b/g)];
  if (matches.length < 4) return null;

  let best = null;
  let bestScore = -1;

  for (const m of matches) {
    const raw = m[1];
    const upper = raw.toUpperCase();
    if (STOPWORDS.has(upper)) continue;
    if (!/^[A-Z]{4,10}$/.test(upper)) continue;
    // Skip words with repeated triple letters or odd shapes
    if (/(.)\1\1/.test(upper)) continue;

    let score = 0;
    const isStart = m.index === 0;
    const isTitleCase = /^[A-Z][a-z]+$/.test(raw);
    const isAllCaps = /^[A-Z]{4,6}$/.test(raw);

    // Proper nouns mid-headline and well-known acronyms make super fun fill-in-the-blank clues!
    if (!isStart && isTitleCase) score += 28;
    if (isAllCaps) score += 24;
    if (upper.length >= 4 && upper.length <= 7) score += 16;
    else if (upper.length <= 9) score += 8;
    // Slight preference for words in the middle of the headline for strong surrounding context
    const relPos = m.index / title.length;
    if (relPos > 0.12 && relPos < 0.88) score += 10;

    if (score > bestScore) {
      bestScore = score;
      best = { upper, raw };
    }
  }

  if (!best || bestScore < 18) return null;

  // Mask the answer word (and simple plural/possessive variants) cleanly
  const maskRe = new RegExp(`\\b${escapeRegex(best.upper)}(?:'s|s)?\\b`, 'gi');
  const masked = title.replace(maskRe, '_____');
  if (!masked.includes('_____')) return null;
  // Double-check no partial leak remains
  if (new RegExp(`\\b${escapeRegex(best.upper)}\\b`, 'i').test(masked)) return null;

  return {
    word: best.upper,
    clue: `"${masked}" (${sourceName})`
  };
}

async function fetchWithTimeout(url, ms = 4500) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'NEURO_HUB-Crossword/1.0 (https://github.com/manosdvd/GameyGames)',
        'Accept': 'application/json, application/rss+xml, application/xml, text/xml'
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res;
  } finally {
    clearTimeout(id);
  }
}

async function fetchRssFeed(feed) {
  const res = await fetchWithTimeout(feed.url, 4500);
  const xml = await res.text();
  const items = [...xml.matchAll(/<item\b[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<\/item>/gi)];
  const pairs = [];
  for (const m of items.slice(0, 22)) {
    const extracted = extractHeadlineClue(m[1], feed.name);
    if (extracted) pairs.push(extracted);
  }
  return { name: feed.name, pairs };
}

async function fetchWikipediaFeatured() {
  const now = new Date();
  const datesToTry = [now, new Date(now.getTime() - 86400000)];

  for (const d of datesToTry) {
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const url = `https://en.wikipedia.org/api/rest_v1/feed/featured/${yyyy}/${mm}/${dd}`;
    try {
      const res = await fetchWithTimeout(url, 4500);
      const data = await res.json();
      const trending = [];
      const news = [];

      const articles = data?.mostread?.articles || [];
      for (const art of articles) {
        const rawTitle = (art.normalizedtitle || art.title || '').replace(/_/g, ' ').replace(/\s*\([^)]*\)\s*$/, '').trim();
        const desc = (art.description || '').trim();
        if (!rawTitle || !desc || desc.length < 8 || desc.length > 96) continue;
        if (/disambiguation|list of|deaths in|wikipedia|main page/i.test(rawTitle) || /disambiguation/i.test(desc)) continue;

        const capDesc = desc.charAt(0).toUpperCase() + desc.slice(1);
        const stripped = rawTitle.replace(/^The\s+/i, '').trim();

        if (/^[A-Za-z]{3,11}$/.test(stripped)) {
          const cleanWord = stripped.toUpperCase();
          if (!STOPWORDS.has(cleanWord) && !new RegExp(`\\b${escapeRegex(cleanWord)}\\b`, 'i').test(capDesc)) {
            trending.push({ word: cleanWord, clue: `${capDesc} (Trending)` });
          }
        } else {
          const parts = stripped.split(/\s+/);
          if (parts.length === 2 && /^[A-Za-z]{3,11}$/.test(parts[0]) && /^[A-Za-z]{4,10}$/.test(parts[1])) {
            const cleanWord = parts[1].toUpperCase();
            if (!STOPWORDS.has(cleanWord) && !new RegExp(`\\b${escapeRegex(cleanWord)}\\b`, 'i').test(capDesc)) {
              trending.push({ word: cleanWord, clue: `${parts[0]} _____ — ${capDesc} (Trending)` });
            }
          }
        }
      }

      const newsItems = data?.news || [];
      for (const item of newsItems) {
        const story = decodeEntities(item.story || '');
        const extracted = extractHeadlineClue(story, 'Wiki News');
        if (extracted) news.push(extracted);
      }

      if (trending.length > 0 || news.length > 0) {
        return { date: `${yyyy}-${mm}-${dd}`, trending, news };
      }
    } catch {
      // Try previous UTC day
    }
  }
  return { date: new Date().toISOString().slice(0, 10), trending: [], news: [] };
}

export default async () => {
  const [rssResults, wikiResult] = await Promise.all([
    Promise.allSettled(RSS_FEEDS.map(fetchRssFeed)),
    fetchWikipediaFeatured()
  ]);

  const newsClues = {};
  const trendingClues = {};
  const activeSources = new Set();

  const addClue = (map, word, clue) => {
    if (!map[word]) map[word] = [];
    if (!map[word].includes(clue) && map[word].length < 3) {
      map[word].push(clue);
    }
  };

  for (const r of rssResults) {
    if (r.status === 'fulfilled' && r.value.pairs.length > 0) {
      activeSources.add(r.value.name);
      for (const p of r.value.pairs) {
        addClue(newsClues, p.word, p.clue);
      }
    }
  }

  if (wikiResult.news.length > 0) {
    activeSources.add('Wikipedia');
    for (const p of wikiResult.news) {
      addClue(newsClues, p.word, p.clue);
    }
  }

  if (wikiResult.trending.length > 0) {
    activeSources.add('Wikipedia');
    for (const p of wikiResult.trending) {
      addClue(trendingClues, p.word, p.clue);
    }
  }

  return new Response(
    JSON.stringify({
      date: wikiResult.date,
      updatedAt: new Date().toISOString(),
      sources: Array.from(activeSources),
      newsClues,
      trendingClues
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=1800, s-maxage=1800',
        'Access-Control-Allow-Origin': '*'
      }
    }
  );
};
