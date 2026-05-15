import { useState, useEffect } from 'react';
import { BookOpen, CheckCircle, Clock, AlertCircle, XCircle, ExternalLink } from 'lucide-react';

const STATUS_CFG = {
  ACHIEVED:    { icon: CheckCircle, color: '#22c55e', label: 'Achieved',     bar: '#22c55e' },
  IN_PROGRESS: { icon: Clock,       color: '#FFD700', label: 'In Progress',  bar: '#FFD700' },
  PROMISED:    { icon: AlertCircle, color: '#9ca3af', label: 'Promised',     bar: '#4b5563' },
  DELAYED:     { icon: XCircle,     color: '#ef4444', label: 'Delayed',      bar: '#ef4444' },
  DROPPED:     { icon: XCircle,     color: '#6b7280', label: 'Dropped',      bar: '#6b7280' },
};

const CATS_ALL = 'All';

export default function ManifestoTracker({ refreshKey }) {
  const [promises, setPromises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catFilter, setCatFilter] = useState(CATS_ALL);
  const [statusFilter, setStatusFilter] = useState(CATS_ALL);

  useEffect(() => {
    setLoading(true);
    const API_BASE = import.meta.env.VITE_API_URL || '/api';
    fetch(`${API_BASE}/promises`)
      .then(r => r.json())
      .then(d => { setPromises(d || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [refreshKey]);

  const cats = [CATS_ALL, ...new Set(promises.map(p => p.category))];
  const statuses = [CATS_ALL, 'ACHIEVED', 'IN_PROGRESS', 'PROMISED', 'DELAYED'];

  const filtered = promises.filter(p => {
    const mc = catFilter === CATS_ALL || p.category === catFilter;
    const ms = statusFilter === CATS_ALL || p.status === statusFilter;
    return mc && ms;
  });

  const avg = promises.length
    ? Math.round(promises.reduce((s, p) => s + p.progress_pct, 0) / promises.length) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
          <BookOpen size={20} style={{ color: '#800000' }} /> Manifesto Tracker
        </h2>
        <p className="text-sm mt-1" style={{ color: '#9ca3af' }}>
          Tracking {promises.length} promises made by TVK before the 2026 election
        </p>
      </div>

      {/* Overall progress */}
      <div className="rounded-xl p-5" style={{ background: '#1a1010', border: '2px solid rgba(128,0,0,0.4)' }}>
        <div className="flex justify-between items-center mb-3">
          <span className="font-bold text-sm text-white">Overall Promise Fulfilment</span>
          <span className="text-2xl font-extrabold" style={{ color: '#FFD700', fontFamily: 'Space Grotesk, sans-serif' }}>{avg}%</span>
        </div>
        <div className="h-3 rounded-full mb-4" style={{ background: '#2e1a1a' }}>
          <div className="h-full rounded-full transition-all duration-700"
            style={{ width: `${avg}%`, background: 'linear-gradient(90deg, #800000, #FFD700)' }} />
        </div>
        <div className="flex flex-wrap gap-4">
          {Object.entries(STATUS_CFG).map(([status, cfg]) => {
            const count = promises.filter(p => p.status === status).length;
            if (!count) return null;
            const Icon = cfg.icon;
            return (
              <div key={status} className="flex items-center gap-1.5">
                <Icon size={13} style={{ color: cfg.color }} />
                <span className="text-xs" style={{ color: '#6b7280' }}>{cfg.label}:</span>
                <span className="text-xs font-bold" style={{ color: cfg.color }}>{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex gap-1 p-1 rounded-lg" style={{ background: '#1a1010', border: '1px solid #2e1a1a' }}>
          {cats.map(c => (
            <button key={c} onClick={() => setCatFilter(c)}
              className="px-3 py-1 text-xs font-medium rounded-md transition-all"
              style={{ background: catFilter === c ? '#800000' : 'transparent', color: catFilter === c ? '#FFD700' : '#9ca3af' }}>
              {c}
            </button>
          ))}
        </div>
        <div className="flex gap-1 p-1 rounded-lg" style={{ background: '#1a1010', border: '1px solid #2e1a1a' }}>
          {statuses.map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className="px-3 py-1 text-xs font-medium rounded-md transition-all"
              style={{ background: statusFilter === s ? '#800000' : 'transparent', color: statusFilter === s ? '#FFD700' : '#9ca3af' }}>
              {s === CATS_ALL ? 'All Status' : STATUS_CFG[s]?.label || s}
            </button>
          ))}
        </div>
      </div>

      {/* Promise cards */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-10 h-10 rounded-full border-2 animate-spin"
            style={{ borderColor: '#2e1a1a', borderTopColor: '#800000' }} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(p => {
            const cfg = STATUS_CFG[p.status] || STATUS_CFG.PROMISED;
            const Icon = cfg.icon;
            return (
              <div key={p.id} className="rounded-xl p-4 transition-all"
                style={{ background: '#1a1010', border: `1px solid #2e1a1a`, borderLeft: `3px solid ${cfg.color}` }}
                onMouseEnter={e => e.currentTarget.style.borderColor = cfg.color}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#2e1a1a'; e.currentTarget.style.borderLeftColor = cfg.color; }}>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    <Icon size={14} style={{ color: cfg.color }} />
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: `${cfg.color}20`, color: cfg.color }}>
                      {cfg.label}
                    </span>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: '#221515', color: '#6b7280' }}>
                    {p.category}
                  </span>
                </div>

                <div className="font-semibold text-sm text-white mb-3 leading-snug">{p.promise}</div>

                <div className="flex justify-between text-xs mb-1.5">
                  <span style={{ color: '#6b7280' }}>Progress</span>
                  <span className="font-bold" style={{ color: cfg.color }}>{p.progress_pct}%</span>
                </div>
                <div className="h-2 rounded-full mb-3" style={{ background: '#2e1a1a' }}>
                  <div className="h-full rounded-full transition-all"
                    style={{ width: `${p.progress_pct}%`, background: cfg.bar }} />
                </div>

                {p.notes && <div className="text-xs italic mb-2" style={{ color: '#6b7280' }}>{p.notes}</div>}

                <div className="flex items-center justify-between">
                  <div className="flex gap-2 flex-wrap">
                    {p.proof_links?.map((l, i) => (
                      <a key={i} href={l.url} target="_blank" rel="noopener noreferrer"
                        className="text-xs flex items-center gap-1 px-2 py-0.5 rounded-full transition-colors"
                        style={{ background: `${cfg.color}15`, color: cfg.color, border: `1px solid ${cfg.color}30` }}>
                        📎 {l.title} {l.verified && '✓'} <ExternalLink size={9} />
                      </a>
                    ))}
                  </div>
                  {p.target_date && (
                    <span className="text-xs" style={{ color: '#6b7280' }}>
                      Target: {new Date(p.target_date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
