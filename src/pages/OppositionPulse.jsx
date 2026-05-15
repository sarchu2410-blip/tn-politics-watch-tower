import { useState } from 'react';
import { Search, BookOpen, AlertTriangle, ArrowLeftRight } from 'lucide-react';
import { useApi, timeAgo } from '../hooks/useApi.js';
import ArticleReader from '../components/ArticleReader.jsx';

export default function OppositionPulse() {
  const [partyFilter, setPartyFilter] = useState(null);
  const [showStance, setShowStance] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [reportArticle, setReportArticle] = useState(null);
  const { data: oppData, loading: oppLoading } = useApi('/opposition', {
    params: partyFilter ? { party: partyFilter } : {}
  });
  const { data: stanceData } = useApi('/stance-checks');

  const parties = stanceData?.parties || oppData?.parties || [];

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">Opposition Pulse</h1>
          <p className="section-subtitle">Tracking DMK Shadow Cabinet, AIADMK, BJP & NTK</p>
        </div>
      </div>

      {/* Party Cards */}
      <div className="party-cards">
        {parties.map(party => (
          <div key={party.id}
            className={`party-card ${partyFilter === party.id ? 'active' : ''}`}
            onClick={() => setPartyFilter(partyFilter === party.id ? null : party.id)}
            style={{ borderTop: `3px solid ${party.color}` }}>
            <div className="party-name" style={{ color: party.color }}>{party.name}</div>
            <div className="party-seats" style={{ color: party.color }}>{party.seats}</div>
            <div className="party-leader">{party.leader}</div>
            <div className="party-role">{party.role}</div>
          </div>
        ))}
      </div>

      {/* Stance Check Toggle */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
        <button className={`filter-chip ${showStance ? 'active' : ''}`}
          onClick={() => setShowStance(true)}>
          <ArrowLeftRight size={14} style={{ marginRight: '4px' }} /> Stance Check
        </button>
        <button className={`filter-chip ${!showStance ? 'active' : ''}`}
          onClick={() => setShowStance(false)}>
          📰 News Feed
        </button>
      </div>

      {showStance ? (
        /* Stance Check View */
        <div>
          <div className="section-header" style={{ borderBottom: 'none', paddingBottom: '4px' }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700 }}>
                Policy vs. Opposition
              </h2>
              <p className="section-subtitle">Side-by-side comparison of TVK policies and opposition response</p>
            </div>
          </div>
          {(stanceData?.stanceChecks || []).map(stance => (
            <div key={stance.id} className="glass-card stance-card">
              <div className="stance-topic">
                {stance.topic}
                <span className="category-badge">{stance.category}</span>
              </div>
              <div className="stance-grid">
                <div className="stance-side">
                  <div className="stance-label tvk">🟡 TVK Policy</div>
                  <h5>{stance.tvkPolicy.title}</h5>
                  <p>{stance.tvkPolicy.summary}</p>
                  <div className="stance-source">📄 {stance.tvkPolicy.source}</div>
                </div>
                <div className="stance-side">
                  <div className="stance-label opp">
                    🔴 {stance.opposition.party} — {stance.opposition.leader}
                  </div>
                  <h5>Opposition Response</h5>
                  <p>{stance.opposition.response}</p>
                  <div className="stance-source">📄 {stance.opposition.source}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* News Feed View */
        <div>
          {oppLoading ? (
            <div className="loading"><div className="spinner"></div><p className="loading-text">Fetching opposition news...</p></div>
          ) : (oppData?.articles || []).length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🏛️</div>
              <p>No opposition articles found. Try removing filters.</p>
            </div>
          ) : (
            <div className="news-grid">
              {(oppData?.articles || []).map(article => (
                <div key={article.id}
                  className="glass-card news-card"
                  onClick={() => setSelectedArticle(article)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {article.title}
                    </h3>
                    <BookOpen size={14} style={{ flexShrink: 0, color: 'var(--gold-500)', marginLeft: '8px' }} />
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {article.description?.slice(0, 180)}
                  </p>
                  <div className="news-card-meta">
                    <span className="news-source">{article.source}</span>
                    <span className="news-time">{timeAgo(article.pub_date)}</span>
                    {article.fact_check_flag && (
                      <span className="fact-check-flag"><AlertTriangle size={10} /> Fact Check</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* In-App Article Reader */}
      {selectedArticle && (
        <ArticleReader article={selectedArticle} onClose={() => setSelectedArticle(null)} />
      )}
    </div>
  );
}

}
