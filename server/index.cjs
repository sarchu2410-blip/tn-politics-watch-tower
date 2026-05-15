const express = require('express');
const cors = require('cors');
const path = require('path');
const { aggregateAll, matchesKeywords, VIJAY_KEYWORDS, OPPOSITION_KEYWORDS } = require('./scrapers/rssScraper.cjs');
const timelineData = require('./data/timeline.json');
const schemesData = require('./data/schemes.json');
const stanceData = require('./data/stanceChecks.json');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// ============================================================
// In-memory cache for scraped articles
// ============================================================
let cachedArticles = [];
let lastFetchTime = 0;
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

// In-memory audit votes (persisted per session, would use DB in production)
let auditVotes = {};

// In-memory cache for full parsed articles to speed up reading
const articleCache = {};

async function fetchAndCacheArticles() {
  console.log('[Server] Scheduled fetch: Fetching fresh articles...');
  try {
    cachedArticles = await aggregateAll();
    lastFetchTime = Date.now();
    console.log(`[Server] Fetched ${cachedArticles.length} articles.`);
  } catch (err) {
    console.error('[Server] Error fetching articles:', err.message);
  }
}

// Initial fetch on startup, then every 15 minutes
fetchAndCacheArticles();
setInterval(fetchAndCacheArticles, CACHE_DURATION);

async function getArticles() {
  if (cachedArticles.length === 0) {
    await fetchAndCacheArticles();
  }
  return cachedArticles;
}

// ============================================================
// API Routes
// ============================================================

// GET /api/news — All TN politics news
app.get('/api/news', async (req, res) => {
  try {
    const articles = await getArticles();
    const { page = 1, limit = 30, category, search, source } = req.query;
    let filtered = [...articles];

    if (category && category !== 'all') {
      filtered = filtered.filter(a => a.categories.includes(category));
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(a =>
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q)
      );
    }
    if (source) {
      filtered = filtered.filter(a =>
        a.source.toLowerCase().includes(source.toLowerCase())
      );
    }

    const start = (parseInt(page) - 1) * parseInt(limit);
    const paginated = filtered.slice(start, start + parseInt(limit));

    res.json({
      total: filtered.length,
      page: parseInt(page),
      limit: parseInt(limit),
      articles: paginated,
      sources: [...new Set(articles.map(a => a.source))].sort(),
      lastUpdated: new Date(lastFetchTime).toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/cm-watch — Vijay & TVK specific news
app.get('/api/cm-watch', async (req, res) => {
  try {
    const articles = await getArticles();
    const vijayArticles = articles.filter(a =>
      a.categories.includes('cm-watch') ||
      matchesKeywords(`${a.title} ${a.description}`, VIJAY_KEYWORDS)
    );
    res.json({
      total: vijayArticles.length,
      articles: vijayArticles.slice(0, 50),
      lastUpdated: new Date(lastFetchTime).toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/opposition — Opposition news feed
app.get('/api/opposition', async (req, res) => {
  try {
    const articles = await getArticles();
    const { party } = req.query;
    let oppositionArticles = articles.filter(a =>
      a.categories.includes('opposition') ||
      matchesKeywords(`${a.title} ${a.description}`, OPPOSITION_KEYWORDS)
    );

    if (party) {
      const partyData = stanceData.oppositionParties.find(p =>
        p.id === party || p.name.toLowerCase() === party.toLowerCase()
      );
      if (partyData) {
        oppositionArticles = oppositionArticles.filter(a =>
          matchesKeywords(`${a.title} ${a.description}`, partyData.keywords)
        );
      }
    }

    res.json({
      total: oppositionArticles.length,
      articles: oppositionArticles.slice(0, 50),
      parties: stanceData.oppositionParties,
      lastUpdated: new Date(lastFetchTime).toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/stance-checks — Side-by-side policy comparisons
app.get('/api/stance-checks', (req, res) => {
  res.json({
    stanceChecks: stanceData.stanceChecks,
    parties: stanceData.oppositionParties,
  });
});

// GET /api/timeline — The CM Journey timeline
app.get('/api/timeline', (req, res) => {
  const { type } = req.query;
  let milestones = [...timelineData.milestones];

  if (type === 'major') {
    milestones = milestones.filter(m => m.type === 'major');
  }

  // Sort chronologically
  milestones.sort((a, b) => new Date(a.date) - new Date(b.date));

  res.json({ milestones });
});

// GET /api/schemes — 13 Promises + AI Ministry + Coalition tracking
app.get('/api/schemes', (req, res) => {
  res.json({
    firstSignature: schemesData.firstSignature,
    promises: schemesData.promises,
    aiMinistry: schemesData.aiMinistry,
    coalition: schemesData.coalition,
    stats: {
      total: schemesData.promises.length,
      proposed: schemesData.promises.filter(p => p.status === 'Proposed').length,
      passed: schemesData.promises.filter(p => p.status === 'Passed').length,
      implemented: schemesData.promises.filter(p => p.status === 'Implemented').length,
    }
  });
});

// GET /api/coalition — Coalition stability tracker
app.get('/api/coalition', (req, res) => {
  res.json(schemesData.coalition);
});

// GET /api/audit — People's Audit data
app.get('/api/audit', (req, res) => {
  const schemes = [
    ...schemesData.promises,
    { id: 'ai-ministry-setup', title: schemesData.aiMinistry.title, description: schemesData.aiMinistry.description, status: schemesData.aiMinistry.status, dateAnnounced: schemesData.aiMinistry.dateAnnounced }
  ].map(s => ({
    id: s.id,
    title: s.title,
    date: s.dateAnnounced,
    description: s.description,
    status: s.status,
    votes: auditVotes[s.id] || { achieved: 0, inProgress: 0 },
  }));

  res.json({ schemes });
});

// POST /api/audit/vote — Cast a vote
app.post('/api/audit/vote', (req, res) => {
  const { itemId, vote } = req.body;
  if (!itemId || !['achieved', 'inProgress'].includes(vote)) {
    return res.status(400).json({ error: 'Invalid vote data' });
  }

  if (!auditVotes[itemId]) {
    auditVotes[itemId] = { achieved: 0, inProgress: 0 };
  }
  auditVotes[itemId][vote]++;

  res.json({ success: true, votes: auditVotes[itemId] });
});

// GET /api/stats — Dashboard stats
app.get('/api/stats', async (req, res) => {
  try {
    const articles = await getArticles();
    res.json({
      totalArticles: articles.length,
      sources: [...new Set(articles.map(a => a.source))].length,
      cmWatchCount: articles.filter(a => a.categories.includes('cm-watch')).length,
      oppositionCount: articles.filter(a => a.categories.includes('opposition')).length,
      schemeCount: schemesData.promises.length,
      timelineMilestones: timelineData.milestones.length,
      factCheckFlags: articles.filter(a => a.factCheckFlag).length,
      lastUpdated: new Date(lastFetchTime).toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Force refresh cache
app.post('/api/refresh', async (req, res) => {
  lastFetchTime = 0;
  const articles = await getArticles();
  res.json({ success: true, count: articles.length });
});

// GET /api/article — Fetch and parse full article content for in-app reading
app.get('/api/article', async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  // Check if article is already in cache
  if (articleCache[url]) {
    console.log(`[Article] Serving from cache: ${url}`);
    return res.json(articleCache[url]);
  }

  // --- MOCK DATA CHECK (For Demo Fictional URLs) ---
  try {
    const mockArticles = require('./data/mockArticles.json');
    const mockKey = Object.keys(mockArticles).find(key => url.includes(key));
    if (mockKey) {
      console.log(`[Article] Serving mock content for: ${mockKey}`);
      return res.json({
        success: true,
        ...mockArticles[mockKey],
        sourceUrl: url,
        wordCount: mockArticles[mockKey].paragraphs.reduce((acc, p) => acc + p.text.split(' ').length, 0),
        readTimeMin: 2
      });
    }
  } catch (err) {
    console.warn('[Article] Mock check failed:', err.message);
  }
  // ------------------------------------------------

  try {
    const fetch = require('node-fetch');
    const cheerio = require('cheerio');

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Referer': 'https://www.google.com/',
        'Sec-Ch-Ua': '"Not_A Brand";v="8", "Chromium";v="120", "Google Chrome";v="120"',
        'Sec-Ch-Ua-Mobile': '?0',
        'Sec-Ch-Ua-Platform': '"Windows"',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'cross-site',
        'Sec-Fetch-User': '?1',
        'Upgrade-Insecure-Requests': '1'
      },
      timeout: 5000,
      follow: 5,
    });

    if (!response.ok) {
      return res.json({
        success: false,
        fallbackUrl: url,
        error: `Source returned ${response.status}`,
      });
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Remove unwanted elements
    $('script, style, nav, footer, header, iframe, .ad, .ads, .advertisement, .social-share, .related-articles, .comments, .sidebar, aside, .newsletter, .popup, .modal, noscript, .cookie, [class*="cookie"], [class*="banner"], [class*="promo"], [id*="ad-"], [class*="ad-wrapper"]').remove();

    // Try multiple selectors to find the article content (works across most news sites)
    const selectors = [
      'article .article-body', 'article .story-body', 'article .entry-content',
      '.article-content', '.article-body', '.story-body', '.entry-content',
      '.post-content', '.td-post-content', '.content-body',
      '[itemprop="articleBody"]', '.article__content', '.story-content',
      '.article-text', '.body-content', '.main-content article',
      '.field-item', '.node-content', '.article_content',
      'article', '.post', 'main .content', '#article-body',
      '.story', '.story_details', '.article-detail',
    ];

    let contentHtml = '';
    let contentText = '';

    for (const sel of selectors) {
      const el = $(sel).first();
      if (el.length && el.text().trim().length > 200) {
        // Clean the content — keep only meaningful elements
        el.find('.ad, .ads, .social, .share, .related, .tags, .author-bio, .newsletter, figure figcaption').remove();
        contentHtml = el.html();
        contentText = el.text().trim();
        break;
      }
    }

    // Fallback: grab all <p> tags from body
    if (!contentText || contentText.length < 200) {
      const paragraphs = [];
      $('p').each((_, el) => {
        const text = $(el).text().trim();
        if (text.length > 40) paragraphs.push(text);
      });
      contentText = paragraphs.join('\n\n');
      contentHtml = paragraphs.map(p => `<p>${p}</p>`).join('');
    }

    // Extract title
    const title = $('h1').first().text().trim()
      || $('meta[property="og:title"]').attr('content')
      || $('title').text().trim()
      || '';

    // Extract hero image
    const heroImage = $('meta[property="og:image"]').attr('content')
      || $('article img').first().attr('src')
      || $('img.wp-post-image').first().attr('src')
      || '';

    // Extract author
    const author = $('[rel="author"]').first().text().trim()
      || $('[class*="author"] a').first().text().trim()
      || $('meta[name="author"]').attr('content')
      || $('[itemprop="author"]').first().text().trim()
      || '';

    // Extract published date
    const publishedDate = $('meta[property="article:published_time"]').attr('content')
      || $('time').first().attr('datetime')
      || $('[class*="date"]').first().text().trim()
      || '';

    // Extract description/summary
    const description = $('meta[property="og:description"]').attr('content')
      || $('meta[name="description"]').attr('content')
      || '';

    // Convert HTML to structured paragraphs for clean rendering
    const $content = cheerio.load(contentHtml || '');
    const paragraphs = [];
    $content('p, h2, h3, h4, blockquote, li, ul, ol').each((_, el) => {
      const tag = el.tagName || el.name;
      const text = $content(el).text().trim();
      if (text.length > 10) {
        paragraphs.push({ tag, text });
      }
    });

    // If structured parse yielded little, split plain text
    if (paragraphs.length < 2 && contentText.length > 200) {
      contentText.split(/\n\n+/).forEach(p => {
        const trimmed = p.trim();
        if (trimmed.length > 20) paragraphs.push({ tag: 'p', text: trimmed });
      });
    }

    const articleData = {
      success: true,
      title,
      heroImage,
      author,
      publishedDate,
      description,
      paragraphs,
      sourceUrl: url,
      wordCount: contentText.split(/\s+/).length,
      readTimeMin: Math.max(1, Math.ceil(contentText.split(/\s+/).length / 200)),
    };

    // Cache the parsed article
    articleCache[url] = articleData;

    res.json(articleData);
  } catch (err) {
    console.error('[Article] Error fetching article:', err.message);
    res.json({
      success: false,
      fallbackUrl: url,
      error: err.message,
    });
  }
});

// ============================================================
// Start server
// ============================================================
app.listen(PORT, () => {
  console.log(`\n🏛️  TN Politics Watch Tower — Backend Server`);
  console.log(`   Running on http://localhost:${PORT}`);
  console.log(`   Aggregating from 35+ news sources, Reddit, and government feeds\n`);
  // Pre-fetch articles on startup
  getArticles().catch(err => console.error('Initial fetch error:', err.message));
});
