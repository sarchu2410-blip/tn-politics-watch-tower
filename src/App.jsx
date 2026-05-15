import { useState, useEffect } from 'react';
import { Eye, Swords, Clock, Users, RefreshCw, BookOpen, Shield } from 'lucide-react';
import CommandCenter from './pages/CommandCenter.jsx';
import CMWatch from './pages/CMWatch.jsx';
import OppositionPulse from './pages/OppositionPulse.jsx';
import Timeline from './pages/Timeline.jsx';
import PeoplesAudit from './pages/PeoplesAudit.jsx';
import Legacy from './pages/Legacy.jsx';
import ConsentBanner from './components/ConsentBanner.jsx';
import LegalModal from './components/LegalModal.jsx';
import { refreshData } from './hooks/useApi.js';

const TABS = [
  { id: 'command-center', label: 'CM Watch', icon: Shield },
  { id: 'cm-watch', label: 'News Watch', icon: Eye },
  { id: 'opposition', label: 'Opposition', icon: Swords },
  { id: 'timeline', label: 'Timeline', icon: Clock },
  { id: 'audit', label: "People's Audit", icon: Users },
  { id: 'legacy', label: 'Legacy', icon: BookOpen },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('command-center');
  const [refreshKey, setRefreshKey] = useState(0);
  const [showLegal, setShowLegal] = useState(false);

  useEffect(() => {
    window.__showLegal = () => setShowLegal(true);
    return () => { delete window.__showLegal; };
  }, []);

  const handleRefresh = async () => {
    await refreshData();
    setRefreshKey(k => k + 1);
  };

  const renderPage = () => {
    switch (activeTab) {
      case 'command-center': return <CommandCenter key={refreshKey} />;
      case 'cm-watch': return <CMWatch key={refreshKey} />;
      case 'opposition': return <OppositionPulse key={refreshKey} />;
      case 'timeline': return <Timeline key={refreshKey} />;
      case 'audit': return <PeoplesAudit key={refreshKey} />;
      case 'legacy': return <Legacy key={refreshKey} />;
      default: return <CommandCenter key={refreshKey} />;
    }
  };

  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="header-inner">
          <div className="header-brand">
            <div className="header-logo">W</div>
            <div>
              <div className="header-title">TN Politics Watch Tower</div>
              <div className="header-subtitle">Tamil Nadu • Live Governance Tracker</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button className="refresh-btn" onClick={handleRefresh} title="Refresh all data"
              style={{ padding: '6px 10px', borderRadius: '8px', display: 'flex', alignItems: 'center' }}>
              <RefreshCw size={16} />
            </button>
            <div className="header-live">
              <span className="live-dot"></span>
              LIVE
            </div>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="page-enter">
          {renderPage()}
        </div>
      </main>

      <nav className="bottom-nav">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon className="nav-icon" size={20} />
            {tab.label}
          </button>
        ))}
      </nav>

      <ConsentBanner />
      {showLegal && <LegalModal onClose={() => setShowLegal(false)} />}
    </div>
  );
}
