import { useState, useEffect, useRef } from 'react';
import { X, ExternalLink, Clock, User, BookOpen, AlertTriangle, Loader, Info } from 'lucide-react';
import { formatDate } from '../hooks/useApi.js';

export default function ArticleReader({ article, onClose }) {
  const [fullArticle, setFullArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const overlayRef = useRef(null);

  useEffect(() => {
    if (!article?.link) return;
    setLoading(true);
    setError(null);

    fetch(`/api/article?url=${encodeURIComponent(article.link)}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setFullArticle(data);
        } else {
          setError(data.error || 'Could not fetch article content');
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [article?.link]);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose();
  };

  const renderParagraph = (p, i) => {
    switch (p.tag) {
      case 'h2': return <h2 key={i} className="reader-h2">{p.text}</h2>;
      case 'h3': return <h3 key={i} className="reader-h3">{p.text}</h3>;
      case 'h4': return <h4 key={i} className="reader-h4">{p.text}</h4>;
      case 'blockquote': return <blockquote key={i} className="reader-quote">{p.text}</blockquote>;
      case 'li': return <li key={i} className="reader-li">{p.text}</li>;
      default: return <p key={i} className="reader-p">{p.text}</p>;
    }
  };

  return (
    <div className="reader-overlay" ref={overlayRef} onClick={handleOverlayClick}>
      <div className="reader-panel">
        {/* Top bar */}
        <div className="reader-topbar">
          <div className="reader-source-badge">
            {article.source_type === 'reddit' ? '🟠' : '📰'} {article.source}
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <a href={article.link} target="_blank" rel="noopener noreferrer"
              className="reader-ext-btn" title="Open in original source">
              <ExternalLink size={15} />
            </a>
            <button className="reader-close-btn" onClick={onClose} title="Close (Esc)">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content area */}
        <div className="reader-body">
          {/* RSS metadata header */}
          <div className="reader-meta-header">
            <h1 className="reader-title">{fullArticle?.title || article.title}</h1>

            <div className="reader-meta-row">
              {(fullArticle?.author || article.author) && (
                <span className="reader-meta-item">
                  <User size={13} /> {fullArticle?.author || article.author}
                </span>
              )}
              <span className="reader-meta-item">
                <Clock size={13} /> {formatDate(fullArticle?.publishedDate || article.publishedAt)}
              </span>
              {fullArticle?.readTimeMin && (
                <span className="reader-meta-item">
                  <BookOpen size={13} /> {fullArticle.readTimeMin} min read
                </span>
              )}
            </div>

            {/* Category tags */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '10px' }}>
              {(article.categories || []).map(cat => (
                <span key={cat} className={`news-category cat-${cat}`}>{cat.replace('-', ' ')}</span>
              ))}
              {article.factCheckFlag && (
                <span className="fact-check-flag"><AlertTriangle size={10} /> Fact Check</span>
              )}
            </div>
          </div>

          {/* Hero image */}
          {fullArticle?.heroImage && (
            <div className="reader-hero">
              <img src={fullArticle.heroImage} alt="" onError={(e) => e.target.style.display = 'none'} />
            </div>
          )}

          {/* Description/summary */}
          {fullArticle?.description && (
            <div className="reader-summary">
              {fullArticle.description}
            </div>
          )}

          {/* AI Summary */}
          {article.aiSummary && (
            <div style={{ background: 'var(--bg-elevated)', borderLeft: '4px solid var(--gold-500)', padding: '16px', margin: '20px 0', borderRadius: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--gold-400)', fontWeight: 700, fontSize: '0.85rem' }}>
                <span style={{ fontSize: '1rem' }}>✨</span> AI Summary
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                {article.aiSummary.replace('✨ AI TL;DR:\n', '')}
              </p>
            </div>
          )}

          {/* Article body */}
          {loading ? (
            <div className="reader-loading">
              <Loader size={28} className="reader-spinner" />
              <p>Fetching article from {article.source}...</p>
            </div>
          ) : error ? (
            <div className="reader-error">
              <p style={{ marginBottom: '8px' }}>⚠️ Could not load full article: {error}</p>
              {/* Show the relevance snippet / summary as fallback */}
              {(article.description || article.summary) && (
                <div className="reader-fallback-content" style={{ marginTop: '20px', padding: '20px', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--gold-400)', fontWeight: 700, marginBottom: '8px', letterSpacing: '0.05em' }}>
                    {article.description === article.summary ? 'Article Summary' : 'Curated Evidence Summary'}
                  </div>
                  <p className="reader-p" style={{ fontSize: '1.05rem', lineHeight: 1.6, color: 'var(--text-primary)' }}>
                    {article.description || article.summary}
                  </p>
                  <div style={{ marginTop: '16px', fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Info size={14} /> 
                    <span>Full text extraction restricted by {article.source}.</span>
                  </div>
                </div>
              )}
              <a href={article.link} target="_blank" rel="noopener noreferrer" className="reader-open-source">
                <ExternalLink size={14} /> Read on original source
              </a>
            </div>
          ) : fullArticle?.paragraphs?.length > 0 ? (
            <div className="reader-content">
              {fullArticle.paragraphs.map((p, i) => renderParagraph(p, i))}
            </div>
          ) : (
            <div className="reader-error">
              <p style={{ marginBottom: '12px' }}>This article could not be fully extracted for in-app reading.</p>
              
              {(article.description || article.summary) && (
                <div className="reader-fallback-content" style={{ marginBottom: '20px', padding: '20px', background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
                   <p className="reader-p" style={{ fontSize: '1.05rem', lineHeight: 1.6 }}>
                    {article.description || article.summary}
                  </p>
                </div>
              )}

              <a href={article.link} target="_blank" rel="noopener noreferrer" className="reader-open-source" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 20px', background: 'var(--maroon-700)', color: '#fff', borderRadius: '4px', textDecoration: 'none', fontWeight: 600 }}>
                <ExternalLink size={16} /> Read on original source
              </a>
            </div>
          )}

          {/* Footer source attribution */}
          <div className="reader-footer">
            <div className="reader-footer-line"></div>
            <p>Source: <strong>{article.source}</strong></p>
            <a href={article.link} target="_blank" rel="noopener noreferrer" className="reader-open-source">
              <ExternalLink size={14} /> Read on original source
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

