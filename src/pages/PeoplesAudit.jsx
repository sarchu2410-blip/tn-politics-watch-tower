import { useState, useEffect } from 'react';
import { ThumbsUp, Clock, BarChart3, ShieldCheck } from 'lucide-react';
import { useApi, postVote, formatDate } from '../hooks/useApi.js';

export default function PeoplesAudit() {
  const { data, loading, refetch } = useApi('/audit');
  const [localVotes, setLocalVotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tn-audit-votes') || '{}'); } catch { return {}; }
  });

  const handleVote = async (itemId, vote) => {
    if (localVotes[itemId]) return; // Already voted
    await postVote(itemId, vote);
    const updated = { ...localVotes, [itemId]: vote };
    setLocalVotes(updated);
    localStorage.setItem('tn-audit-votes', JSON.stringify(updated));
    refetch();
  };

  const items = data?.schemes || [];

  const getBarWidth = (votes) => {
    const total = (votes?.achieved || 0) + (votes?.inProgress || 0);
    if (total === 0) return { achieved: 50, inProgress: 50 };
    return {
      achieved: (votes.achieved / total) * 100,
      inProgress: (votes.inProgress / total) * 100,
    };
  };

  const calculateTrustRating = () => {
    const totalVotes = items.reduce((acc, item) => acc + (item.votes?.achieved || 0) + (item.votes?.inProgress || 0), 0);
    const totalAchieved = items.reduce((acc, item) => acc + (item.votes?.achieved || 0), 0);
    if (totalVotes === 0) return { rating: 0, total: 0 };
    return { rating: Math.round((totalAchieved / totalVotes) * 100), total: totalVotes };
  };

  const trustScore = calculateTrustRating();

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">People's Audit</h1>
          <p className="section-subtitle">Vote on whether milestones are achieved based on your local experience</p>
        </div>
      </div>

      <div className="glass-card" style={{ marginBottom: '20px', padding: '16px', textAlign: 'center' }}>
        <BarChart3 size={24} color="var(--gold-400)" style={{ marginBottom: '8px' }} />
        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          As a citizen of Tamil Nadu, rate each milestone or scheme based on your ground-level experience.
          Your vote helps track real impact vs. announcements.
        </p>

        {trustScore.total > 0 && (
          <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <ShieldCheck size={18} color="var(--success)" />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text-primary)' }}>Public Accountability Score</span>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: trustScore.rating >= 50 ? 'var(--success)' : 'var(--warning)', fontFamily: 'var(--font-display)' }}>
              {trustScore.rating}%
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Verified Achieved Rating across {trustScore.total} citizen votes</p>
          </div>
        )}
      </div>


      {loading ? (
        <div className="loading"><div className="spinner"></div><p className="loading-text">Loading audit data...</p></div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <p>No items to audit yet.</p>
        </div>
      ) : (
        items.map(item => {
          const voted = localVotes[item.id];
          const barWidths = getBarWidth(item.votes);
          const totalVotes = (item.votes?.achieved || 0) + (item.votes?.inProgress || 0);

          return (
            <div key={item.id} className="glass-card audit-card">
              <h4>{item.title}</h4>
              {item.date && (
                <span style={{ fontSize: '0.72rem', color: 'var(--gold-500)', fontWeight: 500 }}>
                  {formatDate(item.date)}
                </span>
              )}
              {item.status && (
                <span className={`scheme-tag status-${item.status.toLowerCase()}`}
                  style={{ marginLeft: '8px', fontSize: '0.68rem' }}>
                  {item.status}
                </span>
              )}
              <p className="audit-desc">{item.description?.slice(0, 150)}</p>

              <div className="audit-actions">
                <button className={`audit-btn achieved ${voted === 'achieved' ? 'active' : ''}`}
                  onClick={() => handleVote(item.id, 'achieved')}
                  disabled={!!voted}
                  style={{ opacity: voted && voted !== 'achieved' ? 0.4 : 1 }}>
                  <ThumbsUp size={18} />
                  <span className="vote-count">{item.votes?.achieved || 0}</span>
                  Achieved
                </button>
                <button className={`audit-btn in-progress ${voted === 'inProgress' ? 'active' : ''}`}
                  onClick={() => handleVote(item.id, 'inProgress')}
                  disabled={!!voted}
                  style={{ opacity: voted && voted !== 'inProgress' ? 0.4 : 1 }}>
                  <Clock size={18} />
                  <span className="vote-count">{item.votes?.inProgress || 0}</span>
                  In Progress
                </button>
              </div>

              {totalVotes > 0 && (
                <div className="audit-bar">
                  <div className="audit-bar-achieved" style={{ width: `${barWidths.achieved}%` }}></div>
                  <div className="audit-bar-progress" style={{ width: `${barWidths.inProgress}%` }}></div>
                </div>
              )}

              {voted && (
                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '6px', textAlign: 'center' }}>
                  ✅ You voted: {voted === 'achieved' ? 'Achieved' : 'In Progress'}
                </p>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
