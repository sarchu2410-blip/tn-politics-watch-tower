import { useState } from 'react';
import { ChevronDown, ChevronUp, Play, Trophy, Landmark, Crown, PenTool, Building, Megaphone, MapPin, Vote, ScrollText } from 'lucide-react';
import { useApi, formatDate } from '../hooks/useApi.js';

const ICON_MAP = {
  trophy: Trophy, landmark: Landmark, crown: Crown, 'pen-tool': PenTool,
  building: Building, megaphone: Megaphone, 'map-pin': MapPin, vote: Vote, scroll: ScrollText,
};

export default function Timeline() {
  const [expandedNodes, setExpandedNodes] = useState({});
  const [filter, setFilter] = useState('all');
  const { data, loading } = useApi('/timeline');

  const toggleNode = (id) => {
    setExpandedNodes(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const milestones = (data?.milestones || []).filter(m => {
    if (filter === 'all') return true;
    if (filter === 'major') return m.type === 'major';
    return m.category === filter;
  });

  const today = new Date().toISOString().split('T')[0];

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">The CM Journey</h1>
          <p className="section-subtitle">Interactive timeline of Vijay's political milestones</p>
        </div>
      </div>

      <div className="filter-bar">
        {['all', 'major', 'campaign', 'election', 'government-formation', 'governance'].map(f => (
          <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}>
            {f === 'all' ? 'All Events' : f === 'government-formation' ? 'Govt Formation'
              : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading"><div className="spinner"></div><p className="loading-text">Loading timeline...</p></div>
      ) : (
        <div className="timeline-container">
          <div className="timeline-line"></div>

          {milestones.map(milestone => {
            const Icon = ICON_MAP[milestone.icon] || Trophy;
            const isUpcoming = milestone.status === 'upcoming' || milestone.date > today;
            const isExpanded = expandedNodes[milestone.id];

            return (
              <div key={milestone.id} className="timeline-node">
                <div className={`timeline-dot ${milestone.type} ${isUpcoming ? 'upcoming' : ''}`}>
                  {milestone.type === 'major' && <Icon size={14} color="#2A0A14" />}
                </div>

                <div className="glass-card timeline-content" onClick={() => toggleNode(milestone.id)}
                  style={{ cursor: 'pointer' }}>
                  <div className="timeline-date">
                    {formatDate(milestone.date)}
                    {isUpcoming && <span style={{ marginLeft: '8px', color: 'var(--warning)', fontSize: '0.7rem' }}>UPCOMING</span>}
                    {milestone.isFirstSignature && (
                      <span style={{ marginLeft: '8px', color: 'var(--gold-400)', fontSize: '0.7rem', fontWeight: 700 }}>
                        ✍️ FIRST SIGNATURE
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h3 className="timeline-title">{milestone.title}</h3>
                    {(milestone.subEvents?.length > 0 || milestone.speeches?.length > 0) && (
                      isExpanded ? <ChevronUp size={18} color="var(--gold-500)" /> : <ChevronDown size={18} color="var(--text-muted)" />
                    )}
                  </div>
                  <p className="timeline-desc">{milestone.description}</p>

                  {milestone.significance && (
                    <div className="timeline-significance">
                      💡 {milestone.significance}
                    </div>
                  )}

                  {/* Expanded content */}
                  {isExpanded && (
                    <>
                      {/* Sub-events */}
                      {milestone.subEvents?.length > 0 && (
                        <div className="sub-events" style={{ marginTop: '16px' }}>
                          <div style={{ fontSize: '0.75rem', color: 'var(--gold-500)', fontWeight: 600, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            Related Events
                          </div>
                          {milestone.subEvents.map(sub => (
                            <div key={sub.id} className="sub-event">
                              <div className="sub-event-title">
                                {sub.highlight && <span style={{ color: 'var(--gold-400)', marginRight: '4px' }}>⭐</span>}
                                {sub.title}
                              </div>
                              <div className="sub-event-desc">{sub.description}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Speeches */}
                      {milestone.speeches?.length > 0 && milestone.speeches.map((speech, i) => (
                        <div key={i} style={{ marginTop: '12px' }}>
                          <VideoEmbed url={speech.url} title={speech.title} />
                          {speech.themes?.length > 0 && (
                            <div className="speech-themes">
                              {speech.themes.map((theme, j) => (
                                <span key={j} className={`theme-tag ${theme.toLowerCase().includes('tvk') ? 'active' : ''}`}>{theme}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </>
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
>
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
