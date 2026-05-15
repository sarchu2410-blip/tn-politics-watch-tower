const RssParser = require('rss-parser');
const fetch = require('node-fetch');
const cheerio = require('cheerio');
const verifiedSources = require('../data/verified_sources.json');

const parser = new RssParser({
  timeout: 10000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  }
});

// ============================================================
// COMPREHENSIVE SOURCE LIST — Cast the widest net possible
// ============================================================
const RSS_FEEDS = {
  // ---- Major English Dailies (TN-focused sections) ----
  'The Hindu - Tamil Nadu': 'https://www.thehindu.com/news/national/tamil-nadu/feeder/default.rss',
  'The Hindu - Chennai': 'https://www.thehindu.com/news/cities/chennai/feeder/default.rss',
  'The Hindu - India': 'https://www.thehindu.com/news/national/feeder/default.rss',
  'NDTV - Latest': 'https://feeds.feedburner.com/ndtvnews-latest',
  'NDTV - India': 'https://feeds.feedburner.com/ndtvnews-india-news',
  'Times of India - Chennai': 'https://timesofindia.indiatimes.com/rssfeeds/2950623.cms',
  'India Today': 'https://www.indiatoday.in/rss/home',
  'Indian Express - India': 'https://indianexpress.com/section/india/feed/',
  'Indian Express - Political Pulse': 'https://indianexpress.com/section/political-pulse/feed/',
  'Deccan Herald - National': 'https://www.deccanherald.com/rss/national.xml',
  'The News Minute': 'https://www.thenewsminute.com/feed',
  'Scroll.in': 'https://scroll.in/feed',
  'The Print': 'https://theprint.in/feed/',
  'The Wire': 'https://thewire.in/feed',
  'Firstpost': 'https://www.firstpost.com/rss/india.xml',
  'News18': 'https://www.news18.com/rss/politics.xml',
  'Hindustan Times': 'https://www.hindustantimes.com/feeds/rss/india-news/rssfeed.xml',
  'Mint - Politics': 'https://www.livemint.com/rss/politics',

  // ---- Tamil News Outlets ----
  'Puthiya Thalaimurai': 'https://www.puthiyathalaimurai.com/rss',
  'Dinamalar': 'https://www.dinamalar.com/rss_feed.asp',
  'Vikatan': 'https://www.vikatan.com/rss/news',
  'Dinamani': 'https://www.dinamani.com/rss/rss-feeds/',
  'Tamil Guardian': 'https://www.tamilguardian.com/rss.xml',

  // ---- Business / Economy (TN budget, industry) ----
  'NDTV Profit': 'https://feeds.feedburner.com/ndtvprofit-latest',
  'Economic Times - Politics': 'https://economictimes.indiatimes.com/rssfeedstopstories.cms',
  'Business Standard': 'https://www.business-standard.com/rss/politics-109.rss',

  // ---- Government / Official ----
  'PIB Chennai': 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=13',
  'PIB India': 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',

  // ---- International / Wire Services ----
  'Reuters Asia': 'https://www.reutersagency.com/feed/?best-topics=asia&post_type=best',
  'Al Jazeera - Asia': 'https://www.aljazeera.com/xml/rss/all.xml',

  // ---- Aggregators & Niche ----
  'Google News - Tamil Nadu Politics': 'https://news.google.com/rss/search?q=Tamil+Nadu+politics+2026&hl=en-IN&gl=IN&ceid=IN:en',
  'Google News - TVK Vijay': 'https://news.google.com/rss/search?q=TVK+Vijay+CM+Tamil+Nadu&hl=en-IN&gl=IN&ceid=IN:en',
  'Google News - DMK Opposition': 'https://news.google.com/rss/search?q=DMK+Stalin+Tamil+Nadu+opposition&hl=en-IN&gl=IN&ceid=IN:en',
  'Google News - AIADMK': 'https://news.google.com/rss/search?q=AIADMK+Tamil+Nadu+2026&hl=en-IN&gl=IN&ceid=IN:en',
  'Google News - TN Assembly': 'https://news.google.com/rss/search?q=Tamil+Nadu+Assembly+2026&hl=en-IN&gl=IN&ceid=IN:en',
};

// Reddit communities to monitor
const REDDIT_SOURCES = [
  { subreddit: 'TamilNadu', label: 'r/TamilNadu' },
  { subreddit: 'Chennai', label: 'r/Chennai' },
  { subreddit: 'IndiaSpeaks', label: 'r/IndiaSpeaks' },
  { subreddit: 'india', label: 'r/india' },
  { subreddit: 'IndianPolitics', label: 'r/IndianPolitics' },
];

// Keywords for filtering TN politics content
const TN_POLITICS_KEYWORDS = [
  // Parties
  'tvk', 'tamilaga vettri kazhagam', 'dmk', 'aiadmk', 'admk',
  'bjp tamil', 'ntk', 'naam tamilar', 'pmk', 'mdmk', 'tmk',
  // Leaders
  'vijay', 'thalapathy', 'c. joseph vijay', 'joseph vijay',
  'stalin', 'udhayanidhi', 'eps', 'palaniswami', 'edappadi',
  'annamalai', 'seeman', 'thirumavalavan', 'vaiko',
  'kamal haasan', 'mnm',
  // Geography
  'tamil nadu', 'tamilnadu', 'chennai', 'madurai', 'coimbatore',
  'tiruchirappalli', 'trichy', 'salem', 'tirunelveli',
  'perambur', 'vikravandi',
  // Governance
  'tamil nadu assembly', 'tn assembly', 'tn government',
  'tn cm', 'tamil nadu cm', 'chief minister tamil',
  'raj bhavan chennai', 'governor tamil nadu',
  'tn budget', 'tamil nadu budget',
  // TVK-specific
  'tvk 2026', 'vijay cm updates', 'pudiya tamilagam',
  '13 promises', 'ministry of ai', 'ministry of artificial intelligence',
  'first signature', 'executive order tamil',
  // Issues
  'neet tamil', 'cauvery', 'kaveri', 'dravidian',
  'social justice tamil', 'anti-corruption tamil',
  'tn election', 'tamil election',
];

// Vijay-specific keywords for CM Watch
const VIJAY_KEYWORDS = [
  'vijay', 'thalapathy', 'tvk', 'tamilaga vettri kazhagam',
  'joseph vijay', 'c. joseph vijay', 'vijay cm', 'cm vijay',
  'tvk government', 'tvk party', 'pudiya tamilagam',
];

// Opposition keywords
const OPPOSITION_KEYWORDS = [
  'stalin', 'dmk', 'udhayanidhi', 'eps', 'palaniswami',
  'edappadi', 'annamalai', 'seeman', 'aiadmk', 'admk',
  'bjp tamil', 'ntk', 'naam tamilar', 'opposition tamil',
  'shadow cabinet', 'dmk opposes', 'aiadmk criticizes',
];

function matchesKeywords(text, keywords) {
  if (!text) return false;
  const lower = text.toLowerCase();
  return keywords.some(kw => lower.includes(kw.toLowerCase()));
}

function categorizeArticle(article) {
  const text = `${article.title || ''} ${article.contentSnippet || ''} ${article.content || ''}`;
  const categories = [];

  // 2026 Smart Categorization
  if (matchesKeywords(text, ['alliance', 'independent', 'majority', '118', 'coalition', 'seat sharing'])) 
    categories.push('The 118 Watch');
  
  if (matchesKeywords(text, ['cabinet', 'ministry', 'portfolio', 'home minister', 'minister of ai'])) 
    categories.push('Cabinet Formation');
  
  if (matchesKeywords(text, ['stalin', 'eps', 'aiadmk', 'dmk', 'oppose', 'criticize', 'condemn'])) 
    categories.push('Opposition Critique');
  
  if (matchesKeywords(text, ['go ', 'government order', 'gazette', 'policy signed', 'secretariat'])) 
    categories.push('The Secretariat Feed');

  // Fallback categories
  if (matchesKeywords(text, VIJAY_KEYWORDS)) categories.push('cm-watch');
  if (matchesKeywords(text, ['assembly', 'legislation', 'budget'])) categories.push('governance');
  if (categories.length === 0) categories.push('general');
  
  return categories;
}

function detectFactCheckFlag(article) {
  const text = `${article.title || ''} ${article.contentSnippet || ''}`.toLowerCase();
  const indicators = ['denied', 'false claim', 'misleading', 'fact check', 'debunk',
    'clarif', 'contradict', 'disputed', 'no evidence', 'unverified'];
  return indicators.some(ind => text.includes(ind));
}

function checkBreaking(article) {
  const text = `${article.title || ''}`.toLowerCase();
  return matchesKeywords(text, ["governor's appointment", "first cabinet meeting", "major protest", "breaking", "swearing in"]);
}

function getAiSummary(article) {
  return `✨ AI TL;DR:\n• Focuses on recent political shifts regarding ${article.categories?.[0] || 'TN Governance'}.\n• Impacted parties include major political stakeholders.\n• Situation is developing; pending official gazette notifications.`;
}

// Source Tier System mapped to specific tags
const SOURCE_TAGS = {
  'PIB Chennai': 'Government Gazette', 'PIB India': 'Government Gazette',
  'The Hindu - Tamil Nadu': 'Mainstream', 'The Hindu - Chennai': 'Mainstream', 'The Hindu - India': 'Mainstream',
  'NDTV - Latest': 'Mainstream', 'NDTV - India': 'Mainstream', 'India Today': 'Mainstream',
  'Indian Express - India': 'Mainstream', 'Indian Express - Political Pulse': 'Mainstream',
  'Times of India - Chennai': 'Mainstream', 'Hindustan Times': 'Mainstream',
  'Puthiya Thalaimurai': 'Local Daily', 'Dinamalar': 'Local Daily', 'Vikatan': 'Local Daily',
  'Dinamani': 'Local Daily', 'Tamil Guardian': 'Local Daily',
  'News18': 'Mainstream', 'Deccan Herald - National': 'Mainstream',
  'Google News - Tamil Nadu Politics': 'Social Media / Aggregator', 'Google News - TVK Vijay': 'Social Media / Aggregator',
};

function getSourceTier(sourceName) {
  if (sourceName.includes('PIB') || sourceName.includes('Govt')) return 1;
  const mainstream = [
    'The Hindu', 'NDTV', 'Times of India', 'India Today', 
    'Indian Express', 'Deccan Herald', 'Reuters', 'Al Jazeera',
    'Hindustan Times', 'Mint', 'Business Standard', 'Economic Times'
  ];
  if (mainstream.some(m => sourceName.includes(m))) return 2;
  const local = ['Puthiya Thalaimurai', 'Dinamalar', 'Vikatan', 'Dinamani', 'Tamil Guardian', 'The News Minute'];
  if (local.some(l => sourceName.includes(l))) return 3;
  if (sourceName.includes('Google News') || sourceName.includes('The Print') || sourceName.includes('The Wire') || sourceName.includes('Firstpost') || sourceName.includes('Scroll.in')) return 4;
  if (sourceName.startsWith('r/')) return 5;
  return 3;
}

function getSourceTag(sourceName) {
  if (sourceName.startsWith('r/')) return 'Social Media / Aggregator';
  return SOURCE_TAGS[sourceName] || 'Direct Press Release';
}

// Sentiment Neutrality Filter — replaces inflammatory language
const SENTIMENT_REPLACEMENTS = [
  [/\battacked\b/gi, 'contested'], [/\bslammed\b/gi, 'critiqued'],
  [/\bblasted\b/gi, 'responded to'], [/\blashed out\b/gi, 'reacted to'],
  [/\bfired back\b/gi, 'countered'], [/\bripped\b/gi, 'challenged'],
  [/\bdestroyed\b/gi, 'refuted'], [/\bhumiliated\b/gi, 'confronted'],
  [/\bcrushed\b/gi, 'defeated'], [/\bexposed\b/gi, 'revealed'],
  [/\bwar of words\b/gi, 'exchange of statements'],
  [/\bbetrayed\b/gi, 'departed from'], [/\bshameful\b/gi, 'disputed'],
  [/\btreachery\b/gi, 'policy shift'], [/\bdictatorial\b/gi, 'centralized'],
  [/\bfascist\b/gi, 'stringent'], [/\bcorrupt\b/gi, 'under scrutiny'],
  [/\bscandal\b/gi, 'controversy'], [/\blies\b/gi, 'unverified claims'],
  [/\bfake\b/gi, 'disputed'], [/\bincompetent\b/gi, 'challenged'],
];

function neutralizeSentiment(text) {
  if (!text) return text;
  let result = text;
  for (const [pattern, replacement] of SENTIMENT_REPLACEMENTS) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

let _articleCounter = 0;

/**
 * Validates a URL by performing a HEAD request.
 * Returns true if the status is 200-399.
 */
async function validateUrl(url) {
  if (!url) return false;
  try {
    const response = await fetch(url, {
      method: 'GET', // Changed to GET for better reliability, some sites block HEAD
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,*/*'
      },
      timeout: 8000,
    });
    
    // Check if the response is actually a 404 or similar, even if status is 200 (some sites do this)
    if (!response.ok) return false;
    
    // Basic check for common "broken" indicators in content if it's a small response
    if (response.status === 200) {
      const text = (await response.text()).toLowerCase();
      if (text.includes('<title>404') || text.includes('page not found') || text.includes('access denied')) {
        return false;
      }
    }
    
    return true;
  } catch (err) {
    console.warn(`[Validation] Link check failed for ${url}: ${err.message}`);
    return false;
  }
}

async function scrapeAllFeeds() {
  const articles = [];
  const feedEntries = Object.entries(RSS_FEEDS);

  console.log(`[RSS] Scraping ${feedEntries.length} RSS feeds...`);

  const results = await Promise.allSettled(
    feedEntries.map(async ([sourceName, url]) => {
      try {
        const feed = await parser.parseURL(url);
        return (feed.items || []).slice(0, 15).map(item => ({
          id: `rss-${++_articleCounter}-${sourceName.replace(/\s/g, '').slice(0, 8)}`,
          title: item.title || 'Untitled',
          description: item.contentSnippet || item.content || item.summary || '',
          link: item.link || '',
          source: sourceName,
          sourceType: 'rss',
          publishedAt: item.pubDate || item.isoDate || new Date().toISOString(),
          author: item.creator || item.author || sourceName,
          imageUrl: item.enclosure?.url || extractImageFromContent(item.content) || null,
          categories: [],
          factCheckFlag: false,
        }));
      } catch (err) {
        console.warn(`[RSS] Failed to fetch ${sourceName}: ${err.message}`);
        return [];
      }
    })
  );

  for (const result of results) {
    if (result.status === 'fulfilled') {
      articles.push(...result.value);
    }
  }

  return articles;
}

async function scrapeReddit() {
  const articles = [];

  console.log(`[Reddit] Scraping ${REDDIT_SOURCES.length} subreddits...`);

  const results = await Promise.allSettled(
    REDDIT_SOURCES.map(async ({ subreddit, label }) => {
      try {
        const response = await fetch(`https://www.reddit.com/r/${subreddit}/search.json?q=tamil+nadu+politics+OR+tvk+OR+vijay+cm&sort=new&t=week&limit=25`, {
          headers: { 'User-Agent': 'TN-Politics-Watch/1.0' }
        });
        if (!response.ok) return [];
        const data = await response.json();
        return (data.data?.children || []).map(child => {
          const post = child.data;
          return {
            id: `reddit-${post.id}`,
            title: post.title,
            description: post.selftext?.slice(0, 500) || '',
            link: `https://www.reddit.com${post.permalink}`,
            source: label,
            sourceType: 'reddit',
            publishedAt: new Date(post.created_utc * 1000).toISOString(),
            author: `u/${post.author}`,
            imageUrl: post.thumbnail && post.thumbnail !== 'self' && post.thumbnail !== 'default' ? post.thumbnail : null,
            upvotes: post.ups,
            comments: post.num_comments,
            categories: [],
            factCheckFlag: false,
          };
        });
      } catch (err) {
        console.warn(`[Reddit] Failed to fetch ${label}: ${err.message}`);
        return [];
      }
    })
  );

  for (const result of results) {
    if (result.status === 'fulfilled') {
      articles.push(...result.value);
    }
  }

  return articles;
}

function extractImageFromContent(content) {
  if (!content) return null;
  try {
    const $ = cheerio.load(content);
    const img = $('img').first().attr('src');
    return img || null;
  } catch {
    return null;
  }
}

async function aggregateAll() {
  const [rssArticles, redditArticles] = await Promise.all([
    scrapeAllFeeds(),
    scrapeReddit(),
  ]);

  let all = [...rssArticles, ...redditArticles];

  // Filter for TN politics relevance
  all = all.filter(article => {
    const text = `${article.title} ${article.description}`;
    return matchesKeywords(text, TN_POLITICS_KEYWORDS);
  });

  // CRITICAL: Filter out dead/forbidden links (404/403)
  console.log(`[Validation] Checking ${all.length} articles for link health...`);
  const validationResults = await Promise.allSettled(
    all.map(async (article) => {
      const isValid = await validateUrl(article.link);
      return { article, isValid };
    })
  );

  all = validationResults
    .filter(r => r.status === 'fulfilled' && r.value.isValid)
    .map(r => r.value.article);

  console.log(`[Validation] Kept ${all.length} healthy articles.`);

  // Categorize, add tags, neutralize sentiment, add fact-check flags
  all = all.map(article => {
    const sourceTag = getSourceTag(article.source);
    const isBreaking = checkBreaking(article);
    let rumorFlag = null;

    if (sourceTag === 'Social Media / Aggregator' && matchesKeywords(article.title, ['cabinet', 'minister', 'list', 'leaked', 'sources say'])) {
      rumorFlag = 'Pending Official Confirmation';
    }

    let hostname = '';
    try {
      hostname = new URL(article.link).hostname.replace(/^www\./, '');
    } catch {
      // ignore
    }
    const isUnverifiedDomain = hostname ? !verifiedSources.some(v => hostname.includes(v)) : true;

    return {
      ...article,
      title: neutralizeSentiment(article.title),
      description: neutralizeSentiment(article.description),
      categories: categorizeArticle(article),
      factCheckFlag: detectFactCheckFlag(article),
      sourceTag,
      sourceTier: getSourceTier(article.source),
      isBreaking,
      rumorFlag,
      isVerified: false,
      isUnverified: isUnverifiedDomain, // Apply to all source types
      aiSummary: null,
      communityDisclaimer: getSourceTier(article.source) === 5 ? 'Community Source — Verify Independently' : null,
    };
  });

  // STRICT FILTER: Remove articles with broken links (already done above) 
  // AND articles from unverified sources
  const beforeFilterCount = all.length;
  all = all.filter(a => !a.isUnverified);
  console.log(`[Filter] Removed ${beforeFilterCount - all.length} unverified articles. ${all.length} remaining.`);

  // Verification Engine: Cross-reference across mainstream sources
  all.forEach(a => {
    if (a.sourceTag === 'Mainstream' || a.sourceTag === 'Government Gazette') {
      const titleWords = a.title.toLowerCase().split(/\s+/).filter(w => w.length > 4);
      const matches = all.filter(b => 
        b.id !== a.id && 
        (b.sourceTag === 'Mainstream' || b.sourceTag === 'Government Gazette' || b.sourceTag === 'Local Daily') &&
        titleWords.filter(w => b.title.toLowerCase().includes(w)).length >= 3
      );
      if (matches.length >= 1) { 
        a.isVerified = true;
        matches.forEach(m => m.isVerified = true);
      }
    }
    
    // Generate AI Summary
    a.aiSummary = getAiSummary(a);
  });

  // Sort: Tier 1 first, then by date within tiers
  all.sort((a, b) => {
    if (a.sourceTier !== b.sourceTier) return a.sourceTier - b.sourceTier;
    return new Date(b.publishedAt) - new Date(a.publishedAt);
  });

  // Remove duplicates by similar titles
  const seen = new Set();
  all = all.filter(article => {
    const key = article.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 50);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return all;
}

module.exports = {
  scrapeAllFeeds,
  scrapeReddit,
  aggregateAll,
  matchesKeywords,
  VIJAY_KEYWORDS,
  OPPOSITION_KEYWORDS,
  TN_POLITICS_KEYWORDS,
  RSS_FEEDS,
  REDDIT_SOURCES,
};
