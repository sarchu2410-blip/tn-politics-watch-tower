export default function VideoEmbed({ url, title }) {
  const getEmbedUrl = (url) => {
    if (!url) return null;
    
    // YouTube
    const ytMatch = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
    
    // X / Twitter
    if (url.includes('twitter.com') || url.includes('x.com')) {
      // For X, we usually need their widgets script, but we can try a basic iframe if supported 
      // or just show a nice placeholder that links out if iframe is blocked
      return null; 
    }
    
    return null;
  };

  const embedUrl = getEmbedUrl(url);

  if (!embedUrl) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="speech-btn" style={{ width: '100%', justifyContent: 'center' }}>
        View External Video: {title}
      </a>
    );
  }

  return (
    <div style={{ marginTop: '12px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-subtle)', background: '#000' }}>
      <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
        <iframe
          src={embedUrl}
          title={title}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </div>
      <div style={{ padding: '8px 12px', fontSize: '0.75rem', color: 'var(--text-muted)', background: 'var(--bg-card)' }}>
        {title}
      </div>
    </div>
  );
}
