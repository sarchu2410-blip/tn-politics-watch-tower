import { useEffect, useRef } from 'react';
import {
  X, ExternalLink, ShieldCheck, AlertTriangle,
  Clock, BookOpen, Sparkles, FileText, Info
} from 'lucide-react';
import { isUrlTrusted, TRUSTED_DOMAINS } from '../data/evidenceData.js';

/* ─── Status config ──────────────────────────────────────── */
const STATUS_CONFIG = {
  'Completed':      { bg: 'rgba(52,211,153,0.12)',  border: 'var(--success)',  color: 'var(--success)',  icon: '✅' },
  'Signed':         { bg: 'rgba(52,211,153,0.12)',  border: 'var(--success)',  color: 'var(--success)',  icon: '✅' },
  'In-Discussion':  { bg: 'rgba(251,191,36,0.12)',  border: 'var(--warning)', color: 'var(--warning)', icon: '🔄' },
  'Active':         { bg: 'rgba(96,165,250,0.12)',  border: 'var(--info)',    color: 'var(--info)',    icon: '⚡' },
  'Pending':        { bg: 'rgba(107,107,136,0.12)', border: 'var(--text-muted)', color: 'var(--text-muted)', icon: '⏳' },
};

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

/* ─── Source logo / emoji ────────────────────────────────── */
const SOURCE_EMOJI = {
  'thehindu.com':           '📰',
  'ndtv.com':               '📺',
  'thenewsminute.com':      '🗞️',
  'tn.gov.in':              '🏛️',
  'puthiyathalaimurai.tv':  '📡',
  'indianexpress.com':      '📰',
  'business-standard.com':  '📊',
  'livemint.com':           '💹',
  'theprint.in':            '✏️',
  'scroll.in':              '🔁',
  'thewire.in':             '🔌',
  'pib.gov.in':             '🏛️',
};

function getSourceEmoji(domain) {
  return SOURCE_EMOJI[domain] ?? '🌐';
}

/* ─── Single Article Evidence Card ─────────────────────────*/
function EvidenceArticleCard({ article, onOpenReader }) {
  const trusted = article.is_verified && isUrlTrusted(article.url);
  const cfg = trusted ? null : null; // used below for shield logic

  return (
    <div className="evidence-article-card">
      {/* Source Row */}
      <div className="eac-source-row">
        <span className="eac-source-emoji">{getSourceEmoji(article.source_domain)}</span>
        <div className="eac-source-meta">
          <span className="eac-source-name">{article.source}</span>
          {trusted ? (
            <span className="eac-verified-badge">
              <ShieldCheck size={10} /> Verified Source
            </span>
          ) : (
            <span className="eac-unverified-badge">
              <AlertTriangle size={10} /> Unverified Source — Social Media Report
            </span>
          )}
        </div>
        <span className="eac-date">
          <Clock size={10} /> {formatDate(article.published_at)}
        </span>
      </div>

      {/* Headline */}
      <h4 className="eac-headline">{article.headline}</h4>

      {/* Relevance Snippet */}
      <div className="eac-relevance">
        <BookOpen size={11} />
        <p>{article.relevance_snippet}</p>
      </div>

      {/* Footer */}
      <div className="eac-footer">
        {article.url ? (
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', width: '100%' }}>
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`eac-read-btn ${trusted ? '' : 'eac-read-btn--unverified'}`}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={e => {
                if (trusted && onOpenReader) {
                  e.preventDefault();
                  onOpenReader({
                    title: article.headline,
                    source: article.source,
                    link: article.url,
                    publishedAt: article.published_at,
                    isVerified: true,
                    description: article.relevance_snippet,
                    summary: article.relevance_snippet,
                  });
                }
              }}
            >
              {trusted ? <BookOpen size={12} /> : <ExternalLink size={12} />}
              {trusted ? 'Read in App' : 'Read on original source'}
            </a>

            {trusted && (
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="reader-ext-btn"
                style={{ width: '34px', height: '34px', padding: 0, flexShrink: 0 }}
                title="Read on original source"
              >
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        ) : (
          <span className="eac-summary-only">
            <ShieldCheck size={12} /> Verified Summary Only
          </span>
        )}
      </div>
    </div>
  );
}

/* ─── MODULE-SPECIFIC KEYWORD FILTER CHIP ───────────────── */
function DebateIndicator({ keywords }) {
  if (!keywords?.length) return null;
  return (
    <div className="evidence-debate-indicator">
      <Info size={12} />
      <span>Active debate keywords: </span>
      {keywords.map(kw => (
        <span key={kw} className="evidence-keyword-chip">{kw}</span>
      ))}
    </div>
  );
}

/* ─── MAIN DRAWER ───────────────────────────────────────── */
export default function EvidenceDrawer({ evidence, onClose, onOpenReader }) {
  const overlayRef = useRef(null);

  useEffect(() => {
    const handleKey = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleOverlayClick = e => {
    if (e.target === overlayRef.current) onClose();
  };

  if (!evidence) return null;

  const statusCfg = STATUS_CONFIG[evidence.status] ?? STATUS_CONFIG['Pending'];
  const isDebate   = evidence.status === 'In-Discussion' || evidence.status === 'Active';
  const isComplete = evidence.status === 'Completed' || evidence.status === 'Signed';

  const verifiedCount   = evidence.evidence_articles.filter(a => isUrlTrusted(a.url)).length;
  const unverifiedCount = evidence.evidence_articles.length - verifiedCount;

  return (
    <div className="evidence-overlay" ref={overlayRef} onClick={handleOverlayClick}>
      <div className="evidence-drawer">

        {/* ── DRAWER HEADER ── */}
        <div className="evidence-drawer-header">
          <div className="edh-top">
            <div className="edh-title-block">
              <span className="edh-module-label">
                {evidence.module === 'womens_charter' ? '👩 Women\'s Charter' : '🤖 AI Ministry'}
              </span>
              <h2 className="edh-title">{evidence.title}</h2>
              <p className="edh-subtitle">{evidence.subtitle}</p>
            </div>
            <button className="evidence-close-btn" onClick={onClose} title="Close (Esc)">
              <X size={18} />
            </button>
          </div>

          {/* Status Badge */}
          <div
            className="edh-status-badge"
            style={{
              background: statusCfg.bg,
              border: `1px solid ${statusCfg.border}`,
              color: statusCfg.color,
            }}
          >
            <span>{statusCfg.icon}</span>
            <span>Status: <strong>{evidence.status}</strong></span>
            {evidence.status_detail && (
              <span className="edh-status-detail"> — {evidence.status_detail}</span>
            )}
          </div>

          {/* Source tally */}
          <div className="edh-tally">
            <span className="edh-tally-verified">
              <ShieldCheck size={12} /> {verifiedCount} verified source{verifiedCount !== 1 ? 's' : ''}
            </span>
            {unverifiedCount > 0 && (
              <span className="edh-tally-unverified">
                <AlertTriangle size={12} /> {unverifiedCount} unverified
              </span>
            )}
          </div>
        </div>

        {/* ── SCROLLABLE BODY ── */}
        <div className="evidence-drawer-body">

          {/* Debate / Completed visual indicator */}
          {isDebate && (
            <div className="evidence-debate-banner">
              <span className="edb-pulse" />
              <span>This promise is currently in active debate. Evidence below reflects ongoing discussions.</span>
            </div>
          )}
          {isComplete && (
            <div className="evidence-complete-banner">
              ✅ This phase has been formally completed. Evidence below is hard proof of execution.
            </div>
          )}

          {/* AI Context Summary */}
          <div className="evidence-context-box">
            <div className="ecb-header">
              <Sparkles size={14} color="var(--gold-400)" />
              <span>Current Context</span>
            </div>
            <p className="ecb-text">{evidence.context_summary}</p>
          </div>

          {/* Keyword Debate Filter (Women's Charter In-Discussion only) */}
          {isDebate && evidence.module === 'womens_charter' && (
            <DebateIndicator keywords={evidence.keywords} />
          )}

          {/* Evidence Articles Header */}
          <div className="evidence-section-header">
            <FileText size={14} />
            <span>Supporting Evidence ({evidence.evidence_articles.length} article{evidence.evidence_articles.length !== 1 ? 's' : ''})</span>
          </div>

          {/* Article Cards */}
          <div className="evidence-articles-list">
            {evidence.evidence_articles.map(article => (
              <EvidenceArticleCard
                key={article.id}
                article={article}
                onOpenReader={onOpenReader}
              />
            ))}
          </div>

          {/* Whitelist Note */}
          <div className="evidence-whitelist-note">
            <ShieldCheck size={11} />
            <span>
              Trusted domains include: {TRUSTED_DOMAINS.slice(0, 5).join(', ')} and {TRUSTED_DOMAINS.length - 5} more.
              Sources outside this list are flagged ⚠️.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
