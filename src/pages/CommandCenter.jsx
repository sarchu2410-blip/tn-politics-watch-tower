import { useState } from 'react';
import { Megaphone, Heart, Sparkles, GraduationCap, Shield, Flame, Cpu, Smartphone, Building2, CheckCircle2, Clock, Briefcase, Zap, Sprout } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import EvidenceDrawer from '../components/EvidenceDrawer.jsx';
import ArticleReader from '../components/ArticleReader.jsx';
import { getEvidence } from '../data/evidenceData.js';

/* ── Women's Charter — Magalir 13 ─────────────────────── */
const MAGALIR_13 = [
  { id: 1, evidenceId: 'urimai_thogai_01',  title: 'Urimai Thogai',    desc: '₹2,500 monthly assistance for women heads of households.', icon: Heart,        status: 'In-Discussion' },
  { id: 2, evidenceId: 'thanga_magal_02',   title: 'Thanga Magal',     desc: '8 grams of gold + a premium Kanchipuram silk saree for marriage assistance.', icon: Sparkles, status: 'Pending' },
  { id: 3, evidenceId: null,                title: 'Annai Patta',      desc: '₹15,000 annual incentive for mothers of government school students to prevent dropouts.', icon: GraduationCap, status: 'Pending' },
  { id: 4, evidenceId: 'shg_microloans_04', title: 'SHG Micro-Loans',  desc: 'Interest-free SHG loans up to ₹5 lakh for women entrepreneurs.', icon: Briefcase, status: 'In-Discussion' },
  { id: 5, evidenceId: null,                title: 'Free LPG Cylinders', desc: '6 free LPG cylinders per year for BPL families.', icon: Flame,       status: 'Pending' },
  { id: 6, evidenceId: 'special_courts_06', title: "Special Courts",   desc: "Establishment of Special Women's Courts in every district.", icon: Shield,     status: 'Signed' },
];

/* ── Manifesto Ledger ─────────────────────────────────── */
const MANIFESTO_LEDGER = [
  { category: 'Youth', items: [
    { title: 'Graduate Allowance', desc: '₹4,000 monthly unemployed graduate allowance.', status: 'Pending', icon: GraduationCap },
    { title: 'Govt Jobs Push',     desc: '5 Lakh Govt Jobs countdown clock initiated.', status: 'In-Discussion', icon: Briefcase }
  ]},
  { category: 'Farmers', items: [
    { title: 'Loan Waivers', desc: 'Cooperative loan waiver (<5 acres = 100%, >5 acres = 50%).', status: 'Pending', icon: Sprout },
    { title: 'MSP Price Check', desc: 'Paddy: ₹3,500/quintal, Sugarcane: ₹4,500/tonne.', status: 'In-Discussion', icon: Sprout }
  ]},
  { category: 'Utility', items: [
    { title: 'Free Electricity', desc: '200 Units Free Electricity status for domestic households.', status: 'Signed', icon: Zap }
  ]},
];

/* ── AI Roadmap stages (static) ───────────────────────── */
const AI_STAGES = [
  { step: 1, evidenceId: 'phase-1',                title: 'Ministry Announcement', desc: 'Announced at Salem Victory Rally',      active: true,  completed: true  },
  { step: 2, evidenceId: 'ai_phase_legislation',  title: 'Legislation',            desc: 'Drafting the AI Ministry Bill',         active: true,  completed: true  },
  { step: 3, evidenceId: 'ai_phase_office_setup', title: 'Office Setup',           desc: 'HQ in Chennai IT Corridor',             active: true,  completed: false },
  { step: 4, evidenceId: null,                     title: 'AI University Launch',   desc: 'First cohort enrollment',               active: false, completed: false },
];

/* ── Status colour helper ─────────────────────────────── */
function statusColor(status) {
  if (status === 'Signed' || status === 'Completed') return 'var(--success)';
  if (status === 'In-Discussion' || status === 'Active') return 'var(--warning)';
  return 'var(--text-muted)';
}

export default function CommandCenter() {
  const [filter, setFilter] = useState('All');
  const [activeEvidence, setActiveEvidence] = useState(null);   // evidence object for drawer
  const [readerArticle, setReaderArticle] = useState(null);     // article for in-app reader

  const { data: schemesData } = useApi('/schemes');
  const coalition        = schemesData?.coalition;
  const firstSignature   = schemesData?.firstSignature;
  const aiPhases         = schemesData?.aiMinistry?.progressPhases || [];
  const completedPhases  = aiPhases.filter(p => p.status === 'complete').length;

  /* Open evidence drawer */
  const openEvidence = (evidenceId) => {
    if (!evidenceId) return;
    const ev = getEvidence(evidenceId);
    if (ev) setActiveEvidence(ev);
  };

  return (
    <div style={{ paddingBottom: '80px' }}>

      {/* Section Header */}
      <div className="section-header" style={{ padding: '20px 16px 10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="section-title" style={{ fontSize: '1.6rem' }}>CM Watch</h1>
            <p className="section-subtitle">TVK Monitor • Live Dashboard</p>
          </div>
        </div>
      </div>

      {/* Coalition Tracker */}
      {coalition && (
        <div className="glass-card coalition-card" style={{ margin: '0 16px 24px' }}>
          <div className="coalition-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={16} color="var(--gold-400)" />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700 }}>
                Coalition Tracker
              </h3>
            </div>
            <div className={`stability-badge ${coalition.stabilityScore >= 70 ? 'stable' : coalition.stabilityScore >= 50 ? 'at-risk' : 'critical'}`}>
              {coalition.stabilityScore >= 70 ? '🟢' : coalition.stabilityScore >= 50 ? '🟡' : '🔴'} {coalition.stabilityLabel}
            </div>
          </div>

          <div style={{ position: 'relative', marginTop: '20px' }}>
            <div className="majority-label">118 Majority</div>
            <div className="coalition-seats-bar">
              <div className="coalition-tvk" style={{ width: `${(coalition.tvkSeats / coalition.totalSeats) * 100}%` }}>
                TVK {coalition.tvkSeats}
              </div>
              <div className="coalition-allies" style={{ width: `${((coalition.totalWithAllies - coalition.tvkSeats) / coalition.totalSeats) * 100}%` }}>
                +{coalition.totalWithAllies - coalition.tvkSeats}
              </div>
              <div className="majority-line"></div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
            <span>TVK: <strong style={{ color: 'var(--gold-400)' }}>{coalition.tvkSeats}</strong></span>
            <span>With Allies: <strong style={{ color: 'var(--success)' }}>{coalition.totalWithAllies}</strong> / {coalition.majorityMark} needed</span>
          </div>

          <div className="coalition-allies-grid">
            {coalition.allies.map(ally => (
              <div key={ally.party} className="ally-chip">
                <span className="ally-party">{ally.party}</span>
                <span className="ally-seats" style={{ marginLeft: '8px' }}>+{ally.seats}</span>
                <div className="ally-status">{ally.leader} • {ally.status}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Executive Action Tracker */}
      {firstSignature && (
        <div style={{ padding: '0 16px', marginBottom: '32px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--gold-400)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            Executive Action Tracker
          </h2>
          <div 
            className="glass-card promise-card-clickable" 
            style={{ borderLeft: '4px solid var(--success)', padding: '20px', cursor: 'pointer', marginBottom: '12px' }}
            onClick={() => firstSignature.evidenceId && openEvidence(firstSignature.evidenceId)}
            title="Click to view full executive order evidence"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{firstSignature.title}</h3>
              <span className={`scheme-tag status-${firstSignature.status?.toLowerCase() || 'awaiting'}`}>
                {firstSignature.status}
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.5 }}>
              {firstSignature.description}
            </p>
            <div style={{ background: 'var(--bg-elevated)', padding: '12px', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <strong>Status: </strong> {firstSignature.summary}
            </div>
          </div>
          
          {/* Display actual article under it */}
          {firstSignature.evidenceId && getEvidence(firstSignature.evidenceId)?.evidence_articles?.[0] && (() => {
            const article = getEvidence(firstSignature.evidenceId).evidence_articles[0];
            return (
              <div 
                className="glass-card" 
                style={{ padding: '16px', borderLeft: '4px solid var(--gold-500)', cursor: 'pointer' }}
                onClick={() => { setReaderArticle(article); }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.65rem', background: 'var(--bg-elevated)', padding: '2px 8px', borderRadius: '4px', color: 'var(--gold-400)', fontWeight: 'bold', textTransform: 'uppercase' }}>
                    {article.source}
                  </span>
                  {article.is_verified && <CheckCircle2 size={12} color="var(--success)" />}
                </div>
                <h4 style={{ fontSize: '0.95rem', marginBottom: '8px', lineHeight: 1.3 }}>{article.headline}</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{article.relevance_snippet}</p>
                <div style={{ marginTop: '12px', fontSize: '0.7rem', color: 'var(--maroon-400)', fontWeight: 600 }}>
                  Read Full Article →
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ══ Zone A: Women's Charter (Magalir 13) ══ */}
      <div style={{ padding: '0 16px', marginBottom: '32px' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--gold-400)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Heart size={20} fill="var(--maroon-600)" /> The Women's Charter (Magalir 13)
        </h2>
        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
          💡 Click any card to view verified evidence & current context
        </p>
        <div style={{ display: 'flex', overflowX: 'auto', gap: '12px', paddingBottom: '16px', scrollbarWidth: 'none' }}>
          {MAGALIR_13.map(promise => {
            const Icon = promise.icon;
            const sc = statusColor(promise.status);
            const hasEvidence = !!promise.evidenceId;
            return (
              <div
                key={promise.id}
                id={`promise-card-${promise.id}`}
                className={`glass-card promise-card-clickable`}
                style={{
                  minWidth: '240px', maxWidth: '240px', padding: '16px',
                  borderTop: `3px solid ${hasEvidence ? 'var(--maroon-600)' : 'var(--border-subtle)'}`,
                  flexShrink: 0,
                  opacity: hasEvidence ? 1 : 0.75,
                }}
                onClick={() => openEvidence(promise.evidenceId)}
                title={hasEvidence ? `Click to view evidence for ${promise.title}` : 'No evidence available yet'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div style={{ background: 'var(--bg-elevated)', padding: '8px', borderRadius: '8px' }}>
                    <Icon size={20} color="var(--gold-400)" />
                  </div>
                  <span style={{ fontSize: '0.65rem', padding: '3px 8px', borderRadius: '12px', background: 'var(--bg-card)', color: sc, fontWeight: 700, border: `1px solid ${sc}40` }}>
                    {promise.status}
                  </span>
                </div>
                <h4 style={{ fontSize: '1rem', marginBottom: '6px', lineHeight: 1.2 }}>{promise.title}</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{promise.desc}</p>
                {hasEvidence && (
                  <div style={{ marginTop: '10px', fontSize: '0.65rem', color: 'var(--gold-500)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span>📋</span> Tap to see evidence
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ══ Zone: AI Ministry Progress (API phases) ══ */}
      {aiPhases.length > 0 && (
        <div style={{ padding: '0 16px', marginBottom: '32px' }}>
          <div className="glass-card ai-progress" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Sparkles size={20} color="var(--info)" />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700 }}>
                AI Ministry Legal Progress — {completedPhases}/{aiPhases.length} Phases
              </h3>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              {schemesData.aiMinistry.description}
            </p>
            <div style={{ height: '8px', borderRadius: '4px', background: 'var(--bg-elevated)', overflow: 'hidden', marginBottom: '16px' }}>
              <div style={{ height: '100%', width: `${(completedPhases / aiPhases.length) * 100}%`, background: 'linear-gradient(90deg, var(--info), var(--success))', borderRadius: '4px', transition: 'width 0.8s ease' }}></div>
            </div>
            <div className="ai-phases" style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}>
              {aiPhases.map((phase, i) => {
                const clickable = phase.status === 'complete' || phase.status === 'active';
                return (
                  <div
                    key={phase.id}
                    className={`ai-phase ${phase.status} ${clickable ? 'ai-phase-clickable' : ''}`}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-card)', padding: '6px 12px', borderRadius: '20px', flexShrink: 0, opacity: phase.status === 'pending' ? 0.5 : 1 }}
                    onClick={() => clickable && openEvidence(phase.id)}
                  >
                    <div className={`ai-phase-dot ${phase.status}`} style={{ width: '20px', height: '20px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: phase.status === 'complete' ? 'var(--success)' : phase.status === 'active' ? 'var(--info)' : 'var(--border-subtle)', color: '#000', fontSize: '0.7rem', fontWeight: 700 }}>
                      {phase.status === 'complete' ? <CheckCircle2 size={12} color="#000" /> : i + 1}
                    </div>
                    <div className="ai-phase-label" style={{ fontSize: '0.75rem', fontWeight: 600 }}>{phase.title}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ══ Zone B: AI Roadmap (static stepper — clickable) ══ */}
      <div style={{ padding: '0 16px', marginBottom: '32px' }}>
        <div style={{ background: 'linear-gradient(145deg, #0f172a 0%, #020617 100%)', borderRadius: '16px', padding: '20px', border: '1px solid #1e293b', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-20px', right: '-20px', opacity: 0.1 }}>
            <Cpu size={120} color="var(--gold-500)" />
          </div>

          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: '#fff', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Cpu size={20} color="var(--gold-400)" /> TVK 2.0: The AI Roadmap
          </h2>
          <p style={{ fontSize: '0.72rem', color: '#64748b', marginBottom: '20px' }}>
            💡 Click a completed or active step to view evidence
          </p>

          <div style={{ display: 'flex', gap: '20px' }}>
            {/* Stepper */}
            <div style={{ flex: 1 }}>
              {AI_STAGES.map((stage, i) => {
                const clickable = stage.completed || stage.active;
                return (
                  <div
                    key={stage.step}
                    id={`ai-stage-${stage.step}`}
                    className={clickable ? 'ai-phase-clickable' : ''}
                    style={{
                      display: 'flex', gap: '12px', marginBottom: i === AI_STAGES.length - 1 ? '0' : '16px',
                      opacity: stage.active ? 1 : 0.4,
                      padding: '8px', borderRadius: '10px',
                      background: clickable ? 'rgba(255,255,255,0.02)' : 'transparent',
                      transition: 'background 0.2s',
                    }}
                    onClick={() => clickable && openEvidence(stage.evidenceId)}
                    title={clickable ? `Click to view evidence for "${stage.title}"` : 'Not yet started'}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: stage.completed ? 'var(--success)' : stage.active ? 'var(--gold-500)' : '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {stage.completed ? <CheckCircle2 size={14} color="#000" /> : <Clock size={14} color={stage.active ? '#000' : '#94a3b8'} />}
                      </div>
                      {i !== AI_STAGES.length - 1 && <div style={{ width: '2px', height: '30px', background: stage.completed ? 'var(--success)' : '#334155', marginTop: '4px' }}></div>}
                    </div>
                    <div style={{ paddingTop: '2px', flex: 1 }}>
                      <h5 style={{ fontSize: '0.85rem', color: '#fff', marginBottom: '2px' }}>{stage.title}</h5>
                      <p style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{stage.desc}</p>
                      {clickable && stage.evidenceId && (
                        <span style={{ fontSize: '0.6rem', color: 'var(--gold-500)', marginTop: '4px', display: 'block' }}>
                          📋 {stage.completed ? 'Completed' : 'In Progress'} — tap for evidence
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Super App Preview */}
            <div style={{ width: '120px', background: '#000', borderRadius: '16px', border: '4px solid #334155', padding: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
              <div style={{ width: '40px', height: '4px', background: '#334155', borderRadius: '2px', marginBottom: '8px' }}></div>
              <Smartphone size={24} color="var(--gold-400)" style={{ marginBottom: '8px' }} />
              <h6 style={{ fontSize: '0.6rem', color: '#fff', textAlign: 'center', marginBottom: '8px' }}>Vettri Super App</h6>
              <div style={{ width: '100%', background: '#1e293b', padding: '6px', borderRadius: '6px', marginBottom: '6px' }}>
                <p style={{ fontSize: '0.5rem', color: '#cbd5e1' }}>Citizen Privilege</p>
              </div>
              <div style={{ width: '100%', background: '#1e293b', padding: '6px', borderRadius: '6px' }}>
                <p style={{ fontSize: '0.5rem', color: '#cbd5e1' }}>E-Certificates</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ══ Zone C: Interactive Manifesto Ledger ══ */}
      <div style={{ padding: '0 16px' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--gold-400)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Building2 size={20} /> Interactive Manifesto Ledger
        </h2>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', overflowX: 'auto', scrollbarWidth: 'none' }}>
          {['All', 'Youth', 'Farmers', 'Utility'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{ padding: '6px 12px', borderRadius: '16px', background: filter === f ? 'var(--gold-500)' : 'var(--bg-card)', color: filter === f ? 'var(--bg-dark)' : 'var(--text-primary)', border: 'none', fontSize: '0.75rem', fontWeight: 600 }}>
              {f}
            </button>
          ))}
        </div>

        <div>
          {MANIFESTO_LEDGER.filter(cat => filter === 'All' || cat.category === filter).map(cat => (
            <div key={cat.category} style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>{cat.category}</h3>
              {cat.items.map((item, i) => {
                const Icon = item.icon;
                const sc = statusColor(item.status);
                return (
                  <div key={i} className="glass-card" style={{ padding: '12px', marginBottom: '12px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div style={{ background: 'var(--bg-elevated)', padding: '10px', borderRadius: '50%' }}>
                      <Icon size={16} color="var(--gold-400)" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: '0.95rem', marginBottom: '2px' }}>{item.title}</h4>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
                    </div>
                    <div style={{ fontSize: '0.65rem', padding: '4px 8px', borderRadius: '4px', background: 'var(--bg-elevated)', color: sc, fontWeight: 700 }}>
                      {item.status}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* ── Evidence Drawer ── */}
      {activeEvidence && (
        <EvidenceDrawer
          evidence={activeEvidence}
          onClose={() => setActiveEvidence(null)}
          onOpenReader={(article) => {
            setActiveEvidence(null);
            setReaderArticle(article);
          }}
        />
      )}

      {/* ── In-App Article Reader (for trusted sources from evidence) ── */}
      {readerArticle && (
        <ArticleReader article={readerArticle} onClose={() => setReaderArticle(null)} />
      )}
    </div>
  );
}
