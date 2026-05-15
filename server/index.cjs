const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const { aggregateAll, matchesKeywords, VIJAY_KEYWORDS, OPPOSITION_KEYWORDS } = require('./scrapers/rssScraper.cjs');
const timelineData = require('./data/timeline.json');
const schemesData = require('./data/schemes.json');
const stanceData = require('./data/stanceChecks.json');

const app = express();
const PORT = process.env.PORT || 3001;

// Supabase Configuration
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://cqvdnpwbqngjekmfwost.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY;
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

app.use(cors());
app.use(express.json());

// ============================================================
// Scraping Worker (Syncs with Supabase)
// ============================================================
async function fetchAndSyncArticles() {
  console.log('[Server] Scheduled fetch: Syncing with Supabase...');
  try {
    const articles = await aggregateAll();
    
    for (const article of articles) {
      const { error } = await supabase.from('articles').upsert({
        title: article.title,
        link: article.link,
        description: article.description,
        pub_date: article.publishedAt,
        source: article.source,
        categories: article.categories,
        content: article.description, 
        image: article.imageUrl,
        source_tag: article.sourceTag,
        source_type: article.sourceType,
        is_breaking: article.isBreaking,
        rumor_flag: article.rumorFlag,
        is_verified: article.isVerified,
        fact_check_flag: article.factCheckFlag,
        ai_summary: article.aiSummary,
        source_tier: article.sourceTier,
        author: article.author,
        image_url: article.imageUrl
      }, { onConflict: 'link' });
      
      if (error && error.code !== '23505') {
        console.error('[Supabase] Error syncing article:', error.message);
      }
    }
    console.log(`[Server] Synced ${articles.length} articles to Supabase.`);
  } catch (err) {
    console.error('[Server] Sync error:', err.message);
  }
}

// Initial sync and every 15 mins
fetchAndSyncArticles();
setInterval(fetchAndSyncArticles, 15 * 60 * 1000);

// ============================================================
// API Routes
// ============================================================

app.get('/api/news', async (req, res) => {
  try {
    const { page = 1, limit = 30, category, search, source } = req.query;
    let query = supabase.from('articles').select('*', { count: 'exact' }).order('pub_date', { ascending: false });

    if (category && category !== 'all') {
      query = query.contains('categories', [category]);
    }
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }
    if (source) {
      query = query.ilike('source', `%${source}%`);
    }

    const start = (parseInt(page) - 1) * parseInt(limit);
    const { data, count, error } = await query.range(start, start + parseInt(limit) - 1);

    if (error) throw error;

    res.json({
      total: count,
      page: parseInt(page),
      limit: parseInt(limit),
      articles: data,
      lastUpdated: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/cm-watch', async (req, res) => {
  try {
    const { data, error } = await supabase.from('articles')
      .select('*')
      .contains('categories', ['cm-watch'])
      .order('pub_date', { ascending: false })
      .limit(50);

    if (error) throw error;
    res.json({ articles: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/opposition', async (req, res) => {
  try {
    const { party } = req.query;
    let query = supabase.from('articles')
      .select('*')
      .contains('categories', ['opposition'])
      .order('pub_date', { ascending: false })
      .limit(50);

    if (party) {
      const partyData = stanceData.oppositionParties.find(p => p.id === party);
      if (partyData && partyData.keywords) {
        // Simple keyword filter in title/description for now
        // Ideally we'd use Full Text Search in Supabase
        query = query.or(`title.ilike.%${party}%,description.ilike.%${party}%`);
      }
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json({
      articles: data,
      parties: stanceData.oppositionParties,
      lastUpdated: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/promises', async (req, res) => {
  try {
    const { data, error } = await supabase.from('promises').select('*, promise_proofs(*)');
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/schemes', (req, res) => {
  res.json(schemesData);
});

app.get('/api/timeline', async (req, res) => {
  try {
    const { data, error } = await supabase.from('timeline_events').select('*').order('event_date', { ascending: true });
    if (error) throw error;
    res.json({ milestones: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/stance-checks', (req, res) => {
  res.json({
    stanceChecks: stanceData.stanceChecks,
    parties: stanceData.oppositionParties,
  });
});

app.get('/api/stats', async (req, res) => {
  try {
    const { count: totalArticles } = await supabase.from('articles').select('*', { count: 'exact', head: true });
    const { count: cmWatchArticles } = await supabase.from('articles').select('*', { count: 'exact', head: true }).contains('categories', ['cm-watch']);
    const { count: oppositionArticles } = await supabase.from('articles').select('*', { count: 'exact', head: true }).contains('categories', ['opposition']);
    
    res.json({
      totalArticles,
      cmWatchArticles,
      oppositionArticles,
      sources: 35, // Static for now
      lastUpdated: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/audit', async (req, res) => {
  try {
    const { data: voteData, error } = await supabase.from('audit_votes').select('item_id, vote');
    if (error) throw error;

    const auditVotes = voteData.reduce((acc, curr) => {
      if (!acc[curr.item_id]) acc[curr.item_id] = { achieved: 0, inProgress: 0 };
      const key = curr.vote === 'up' ? 'achieved' : 'inProgress'; // Map up/down to achieved/inProgress
      acc[curr.item_id][key]++;
      return acc;
    }, {});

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
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/audit/vote', async (req, res) => {
  const { itemId, vote } = req.body;
  const dbVote = vote === 'achieved' ? 'up' : 'down';
  try {
    const { error } = await supabase.from('audit_votes').insert({ item_id: itemId, vote: dbVote });
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/report', async (req, res) => {
  const { articleId, reason, details } = req.body;
  try {
    const { error } = await supabase.from('reports').insert({
      article_id: articleId,
      reason,
      details
    });
    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/article', async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  try {
    const fetch = require('node-fetch');
    const cheerio = require('cheerio');

    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 10000,
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const html = await response.text();
    const $ = cheerio.load(html);

    // Basic extraction logic
    const title = $('h1').first().text().trim() || $('title').text().trim();
    const paragraphs = [];
    $('p').each((_, el) => {
      const text = $(el).text().trim();
      if (text.length > 50) paragraphs.push({ tag: 'p', text });
    });

    res.json({
      success: true,
      title,
      paragraphs: paragraphs.slice(0, 15),
      sourceUrl: url,
    });
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`[Server] Running on port ${PORT}`);
});
