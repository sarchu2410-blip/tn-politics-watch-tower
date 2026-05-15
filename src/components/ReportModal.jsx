import { useState } from 'react';
import { Flag, X, AlertTriangle, ShieldAlert } from 'lucide-react';
import { postReport } from '../hooks/useApi.js';

export default function ReportModal({ article, onClose }) {
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const REASONS = [
    'Inaccurate Information',
    'Defamatory Content',
    'Offensive Language',
    'Spam',
    'Misleading Headline',
    'Other'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason) return;
    setLoading(true);
    try {
      await postReport(article.id, reason, details);
      setSuccess(true);
      setTimeout(onClose, 2000);
    } catch (err) {
      alert('Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reader-overlay" style={{ zIndex: 400, alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '400px', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--danger)' }}>
            <Flag size={20} />
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700 }}>Report Content</h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        {success ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <ShieldAlert size={48} color="var(--success)" style={{ marginBottom: '16px' }} />
            <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Report Submitted</p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '8px' }}>Thank you for helping us maintain verified information.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Reporting article: <strong style={{ color: 'var(--text-primary)' }}>{article.title}</strong>
            </p>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--gold-400)', textTransform: 'uppercase', marginBottom: '8px' }}>
                Reason for Reporting
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {REASONS.map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReason(r)}
                    style={{
                      padding: '6px 12px', borderRadius: '16px', fontSize: '0.75rem',
                      background: reason === r ? 'var(--danger)' : 'var(--bg-elevated)',
                      color: reason === r ? '#fff' : 'var(--text-secondary)',
                      border: '1px solid ' + (reason === r ? 'var(--danger)' : 'var(--border-subtle)')
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--gold-400)', textTransform: 'uppercase', marginBottom: '8px' }}>
                Additional Details (Optional)
              </label>
              <textarea
                value={details}
                onChange={e => setDetails(e.target.value)}
                placeholder="Provide more context..."
                style={{ width: '100%', height: '80px', resize: 'none' }}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !reason}
              style={{
                width: '100%', padding: '12px', borderRadius: '8px',
                background: loading || !reason ? 'var(--bg-elevated)' : 'var(--danger)',
                color: '#fff', fontWeight: 700, cursor: loading || !reason ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Submitting...' : 'Submit Report'}
            </button>
          </form>
        )}

        <div style={{ marginTop: '20px', padding: '12px', background: 'rgba(248,113,113,0.05)', borderRadius: '8px', display: 'flex', gap: '8px' }}>
          <AlertTriangle size={16} color="var(--danger)" style={{ flexShrink: 0 }} />
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
            As an intermediary, we take all reports seriously and will review the content against our verification guidelines.
          </p>
        </div>
      </div>
    </div>
  );
}
