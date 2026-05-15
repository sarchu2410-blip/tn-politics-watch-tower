import { X, ShieldAlert, Scale, Info } from 'lucide-react';
import { useEffect, useRef } from 'react';

export default function LegalModal({ onClose }) {
  const overlayRef = useRef(null);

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

  return (
    <div className="reader-overlay" ref={overlayRef} onClick={handleOverlayClick} style={{ zIndex: 300, alignItems: 'center', justifyContent: 'center' }}>
      <div className="glass-card" style={{ maxWidth: '600px', width: '90%', maxHeight: '90vh', overflowY: 'auto', background: 'var(--bg-secondary)', border: '1px solid var(--border-light)', padding: '0', display: 'flex', flexDirection: 'column' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderBottom: '1px solid var(--border-subtle)', background: 'var(--maroon-900)' }}>
          <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}><Scale size={18} color="var(--gold-400)" /> Legal & Compliance</h2>
          <button className="reader-close-btn" onClick={onClose}><X size={18} /></button>
        </div>

        <div style={{ padding: '24px' }}>
          
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gold-400)' }}><ShieldAlert size={16} /> Grievance Officer (IT Rules 2021)</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              In accordance with the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, the grievance officer contact details are provided below:
            </p>
            <div style={{ background: 'var(--bg-card)', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', fontSize: '0.85rem' }}>
              <p><strong>Name:</strong> Compliance Team</p>
              <p><strong>Email:</strong> grievances@tvkmonitor.com</p>
              <p><strong>72-Hour Takedown Workflow:</strong> Reports of defamatory content or BNS §499/§500 violations will be reviewed and actioned within 72 hours of receiving a valid complaint.</p>
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gold-400)' }}><Info size={16} /> Privacy & Data Protection (DPDP 2023)</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              TVK Monitor does not collect Personally Identifiable Information (PII). Your voting data in the "People's Audit" module is stored locally on your device using browser `localStorage` and sent anonymously to our servers solely for aggregation. No political leanings are tracked or tied to individual identities. You may clear your browser data at any time to reset your votes.
            </p>
          </div>

          <div>
            <h3 style={{ fontSize: '1rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gold-400)' }}><Scale size={16} /> Fact-Checking & Defamation Guard</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              This app is a news aggregator. It does not publish original claims. All articles are attributed to their original sources. The "People's Audit" reflects crowdsourced community sentiment and does not represent official statements. Data points from unverified sources are clearly flagged with "Community Source — Verify Independently."
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
