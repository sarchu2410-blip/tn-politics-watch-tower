import { useState, useEffect } from 'react';

export default function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('tvk-consent');
    if (!consent) setVisible(true);
  }, []);

  const handleAccept = () => {
    localStorage.setItem('tvk-consent', JSON.stringify({ accepted: true, timestamp: new Date().toISOString() }));
    setVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem('tvk-consent', JSON.stringify({ accepted: false, timestamp: new Date().toISOString() }));
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="consent-banner">
      <div className="consent-text">
        🔒 This app collects anonymous voting data in People's Audit. No personal information is stored.
        Your votes are saved locally on your device. <a href="#" onClick={e => { e.preventDefault(); window.__showLegal?.(); }}>Privacy Policy</a>
      </div>
      <button className="consent-btn consent-accept" onClick={handleAccept}>Accept</button>
      <button className="consent-btn consent-decline" onClick={handleDecline}>Decline</button>
    </div>
  );
}
