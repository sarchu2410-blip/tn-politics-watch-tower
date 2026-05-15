import { useEffect, useState } from 'react';
import { BarChart2, Newspaper, Star, BookOpen, Users, TrendingUp, RefreshCw } from 'lucide-react';

const DAYS_IN_OFFICE = () => {
  const sworn = new Date('2026-05-10');
  const now = new Date();
  return Math.max(0, Math.floor((now - sworn) / (1000 * 60 * 60 * 24)));
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [promises, setPromises] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const API_BASE = import.meta.env.VITE_API_URL || '/api';
    Promise.all([
      fetch(`${API_BASE}/stats`).then(r => r.json()),
      fetch(`${API_BASE}/promises`).then(r => r.json()),
    ]).then(([s, p]) => {
      setStats(s);
      setPromises(p);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const achieved = promises.filter(p => p.status === 'ACHIEVED').length;
  const inProgress = promises.filter(p => p.status === 'IN_PROGRESS').length;
  const avgProgress = promises.length
    ? Math.round(promises.reduce((s, p) => s + p.progress_pct, 0) / promises.length)
    : 0;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div className="page-title">🏛️ Command Center</div>
            <div className="page-subtitle">TN Politics Watch Tower — CM Vijay Administration</div>
          </div>
          <button className="refresh-btn" onClick={load} title="Refresh">
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Hero banner */}
      <div className="hero-banner">
        <div className="hero-left">
          <div className="hero-cm-badge">Chief Minister</div>
          <div className="hero-name">Vijay</div>
          <div className="hero-party">Tamilaga Vettri Kazhagam (TVK)</div>
          <div className="hero-stats-row">
            <div className="hero-stat">
              <div className="hero-stat-value">{DAYS_IN_OFFICE()}</div>
              <div className="hero-stat-label">Days in Office</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">108</div>
              <div className="hero-stat-label">Assembly Seats</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">234</div>
              <div className="hero-stat-label">Total Seats</div>
            </div>
          </div>
        </div>
        <div className="hero-right">
          <div className="mandate-ring">
            <svg viewBox="0 0 120 120" width="120" height="120">
              <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(99,102,241,0.15)" strokeWidth="10"/>
              <circle cx="60" cy="60" r="50" fill="none" stroke="#6366f1" strokeWidth="10"
                strokeDasharray={`${(108/234)*314} 314`}
                strokeLinecap="round"
                transform="rotate(-90 60 60)"
                style={{ filter: 'drop-shadow(0 0 6px #6366f1)' }}
              />
            </svg>
            <div className="mandate-label">
              <div className="mandate-pct">{Math.round(108/234*100)}%</div>
              <div className="mandate-sub">Mandate</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <StatCard icon={<Newspaper size={20} />} label="Total Articles" value={stats?.totalArticles ?? '—'} color="#6366f1" />
        <StatCard icon={<Star size={20} />} label="CM Watch Articles" value={stats?.cmWatchArticles ?? '—'} color="#f59e0b" />
        <StatCard icon={<BookOpen size={20} />} label="Avg. Promise Progress" value={`${avgProgress}%`} color="#22c55e" />
        <StatCard icon={<Users size={20} />} label="Promises Achieved" value={`${achieved}/${promises.length}`} color="#8b5cf6" />
      </div>

      {/* Promises overview */}
      <div className="grid-2">
        <div className="card">
          <div className="section-title"><TrendingUp size={16} /> Promise Status Overview</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {promises.slice(0, 5).map(p => (
              <div key={p.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{p.promise}</span>
                  <span style={{ fontSize: '0.78rem', fontWeight: 600, color: statusColor(p.status) }}>{p.progress_pct}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${p.progress_pct}%`, background: statusColor(p.status) }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="section-title"><BarChart2 size={16} /> Quick Summary</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { label: 'Achieved', count: achieved, color: '#22c55e' },
              { label: 'In Progress', count: inProgress, color: '#f59e0b' },
              { label: 'Promised', count: promises.filter(p => p.status === 'PROMISED').length, color: '#6366f1' },
              { label: 'Delayed', count: promises.filter(p => p.status === 'DELAYED').length, color: '#ef4444' },
            ].map(row => (
              <div key={row.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: row.color, flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{row.label}</span>
                <span style={{ fontWeight: 700, color: row.color }}>{row.count}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Election: May 4, 2026 &nbsp;|&nbsp; Sworn in: May 10, 2026
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Sources tracked: {stats?.sources ?? '—'} &nbsp;|&nbsp; Last updated: {stats?.lastUpdated ? new Date(stats.lastUpdated).toLocaleTimeString() : '—'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div style={{ color, background: `${color}20`, width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {icon}
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={{ color }}>{value}</div>
    </div>
  );
}

function statusColor(status) {
  return { ACHIEVED: '#22c55e', IN_PROGRESS: '#f59e0b', PROMISED: '#6366f1', DELAYED: '#ef4444', DROPPED: '#6b7280' }[status] || '#6b7280';
}
