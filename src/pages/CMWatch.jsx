import { useState } from 'react';
import { Search, AlertTriangle, BookOpen, ShieldCheck, Globe, Clock, CheckCircle2 } from 'lucide-react';
import { useApi, timeAgo } from '../hooks/useApi.js';
import ArticleReader from '../components/ArticleReader.jsx';

export default function VerifiedNewsHub() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [language, setLanguage] = useState('EN');
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [reportArticle, setReportArticle] = useState(null);
  
  const { data: newsData, loading: newsLoading } = useApi('/cm-watch');

  const categories = ['all', 'The 118 Watch', 'Cabinet Formation', 'Opposition Critique', 'The Secretariat Feed'];

  const filteredArticles = (newsData?.articles || []).filter(a => {
    if (search) {
      const q = search.toLowerCase();
      if (!a.title.toLowerCase().includes(q) && !a.description?.toLowerCase().includes(q)) return false;
    }
    if (category !== 'all' && !a.categories.includes(category)) return false;
    return true;
  });

  return (
    <div style={{ paddingBottom: '80px', position: 'relative' }}>
      
      {/* Floating Bilingual Toggle */}
      <button 
        onClick={() => setLanguage(l => l === 'EN' ? 'தமிழ்' : 'EN')}
        style={{
          position: 'fixed', bottom: '80px', right: '16px', zIndex: 100,
          background: 'var(--maroon-700)', color: 'var(--gold-400)',
          border: '2px solid var(--gold-500)', borderRadius: '24px',
          padding: '8px 16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)', cursor: 'pointer'
        }}
      >
        <Globe size={16} /> {language === 'EN' ? 'தமிழ்' : 'EN'}
      </button>

      <div className="section-header">
        <div>
          <h1 className="section-title">Verified News Hub</h1>
          <p className="section-subtitle">Real-time TVK & TN Politics Coverage</p>
        </div>
      </div>

      <div className="search-bar">
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input type="text" placeholder="Search the newsroom..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '36px', width: '100%' }} />
        </div>
      </div>

      <div className="filter-bar">
        {categories.map(c => (
          <button key={c} className={`filter-chip ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>
            {c === 'all' ? 'All Updates' : c}
          </button>
        ))}
      </div>

      {newsLoading ? (
        <div className="loading"><div className="spinner"></div><p className="loading-text">Fetching verified sources...</p></div>
      ) : filteredArticles.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">📰</div><p>No articles found for this filter.</p></div>
      ) : (
        <div className="news-grid">
          {filteredArticles.map(article => (
            <div key={article.id} className="glass-card news-card" onClick={() => setSelectedArticle(article)} style={{ position: 'relative', overflow: 'hidden' }}>
              
              {/* Breaking Flag */}
              {article.is_breaking && (
                <div style={{ background: 'var(--danger)', color: '#fff', fontSize: '0.65rem', fontWeight: 700, padding: '4px 8px', textTransform: 'uppercase', letterSpacing: '1px', display: 'inline-block', marginBottom: '8px', borderRadius: '4px' }}>
                  Breaking
                </div>
              )}

              {/* Rumor vs Reality Badge */}
              {article.rumor_flag && (
                <div style={{ background: 'rgba(234, 179, 8, 0.1)', color: 'var(--warning)', border: '1px solid var(--warning)', fontSize: '0.65rem', fontWeight: 700, padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px', borderRadius: '4px' }}>
                  <AlertTriangle size={12} /> {article.rumor_flag}
                </div>
              )}

              <div className="news-card-header" style={{ alignItems: 'flex-start' }}>
                <h3 style={{ fontSize: '1rem', lineHeight: 1.4, marginBottom: '8px' }}>
                  {language === 'EN' ? article.title : `(Mocking Tamil Translation) ${article.title}`}
                </h3>
              </div>

              {/* Source Tags & Metadata */}
              <div className="news-card-meta" style={{ flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{article.source}</span>
                
                <span style={{ background: 'var(--bg-elevated)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                  {article.source_tag}
                </span>

                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)' }}>
                  <Clock size={10} /> {timeAgo(article.pub_date)}
                </span>
              </div>

              {/* Verification & Fact Check Badges */}
              <div style={{ display: 'flex', gap: '8px' }}>
                {article.is_verified && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', color: 'var(--success)', background: 'rgba(34, 197, 94, 0.1)', padding: '4px 8px', borderRadius: '12px', fontWeight: 600 }}>
                    <ShieldCheck size={12} /> Verified by 2+ Sources
                  </span>
                )}
                {article.fact_check_flag && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', color: '#f87171', background: 'rgba(248, 113, 113, 0.1)', padding: '4px 8px', borderRadius: '12px', fontWeight: 600 }}>
                    <AlertTriangle size={12} /> Fact Check Note
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedArticle && (
        <ArticleReader article={selectedArticle} onClose={() => setSelectedArticle(null)} />
      )}
    </div>
  );
}
 color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem' }}
                >
                  <Flag size={12} /> Report
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedArticle && (
        <ArticleReader article={selectedArticle} onClose={() => setSelectedArticle(null)} />
      )}

      {reportArticle && (
        <ReportModal article={reportArticle} onClose={() => setReportArticle(null)} />
      )}
    </div>
  );
}
