import { useState } from 'react';
import { BookOpen, TrendingUp, BarChart2, ShieldCheck, ChevronDown, ChevronRight, Users, HelpCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceArea, BarChart, Bar, Legend, CartesianGrid } from 'recharts';

const PROSPERITY_DATA = [
  { year: '1960', tn: 100, india: 105 },
  { year: '1970', tn: 180, india: 170 },
  { year: '1980', tn: 320, india: 310 },
  { year: '1990', tn: 600, india: 580 },
  { year: '2000', tn: 1400, india: 1100 },
  { year: '2010', tn: 3500, india: 2400 },
  { year: '2020', tn: 8500, india: 5200 },
  { year: '2025', tn: 12500, india: 7000 },
];

const HEALTH_DATA = [
  { metric: 'Infant Mortality Rate (IMR)', tn: 13, india: 28 },
  { metric: 'Maternal Mortality Ratio (MMR)', tn: 54, india: 97 },
];

const EDUCATION_DATA = [
  { metric: 'Gross Enrollment Ratio (GER)', tn: 51.4, india: 27.3 },
  { metric: 'Literacy Rate (%)', tn: 80.3, india: 74.0 },
];

const ERAS = [
  {
    id: 'justice', name: 'Justice Party (1920–1937)', start: '1960', end: '1960',
    color: '#1e3a8a', achievement: 'The Communal G.O. (1921)',
    impact: 'First state to implement reservations for non-Brahmins, creating the first generation of government-educated middle-class families.'
  },
  {
    id: 'kamaraj', name: 'Congress / Kamaraj (1954–1963)', start: '1960', end: '1970',
    color: '#15803d', achievement: 'Mass School Expansion & Mid-day Meals',
    impact: 'Opened a school in every village >300 population. Laid the foundation for 100% primary enrollment.'
  },
  {
    id: 'dmk', name: 'DMK / Karunanidhi (1969–76, 96, 06)', start: '1970', end: '2010',
    color: '#b91c1c', achievement: 'IT Boom & Women’s Property Rights',
    impact: 'Built Tidel Park (Chennai\'s first IT hub). Made TN the Detroit of Asia. 1989 law for women’s inheritance rights.'
  },
  {
    id: 'aiadmk', name: 'AIADMK / MGR & Jayalalithaa', start: '1980', end: '2016',
    color: '#4b5563', achievement: 'Nutritious Meal Scheme & 69% Reservation',
    impact: 'MGR’s meal scheme dropped school dropout rates by 40%. Jayalalithaa secured 69% reservation in the 9th Schedule.'
  },
  {
    id: 'stalin', name: 'DMK / Stalin (2021–2026)', start: '2020', end: '2025',
    color: '#b91c1c', achievement: 'Breakfast Scheme & Free Bus Travel',
    impact: 'Significant increase in female labor force participation and child nutrition levels.'
  }
];

const CHAPTERS = [
  {
    id: 1, title: 'The Non-Brahmin Manifesto (1916-1944)', color: '#1e3a8a',
    desc: 'Before the dawn of independence, the Madras Presidency was dominated by an elite. In 1916, the Justice Party published the Non-Brahmin Manifesto, igniting a political earthquake. It demanded proportional representation, laying the foundation for TN’s robust reservation system. The movement found its firebrand in E.V. Ramasamy (Thanthai Periyar), who transformed it into the Self-Respect Movement.',
    radical: 'Introduction of communal reservations (the Communal G.O.) and the fierce agitations for temple entry (like the Vaikom Satyagraha), redefining the socio-political landscape by placing dignity and equality at the forefront.'
  },
  {
    id: 2, title: 'The Birth of a State (1949-1969)', color: '#b91c1c',
    desc: 'In 1949, C.N. Annadurai (Arignar Anna) split from Periyar to form the Dravida Munnetra Kazhagam (DMK). While Periyar shunned electoral politics, Anna embraced it, shifting focus to state autonomy, Tamil identity, and democratic governance. The defining crisis was the 1965 Anti-Hindi Agitations, leading to the DMK sweeping to power in 1967.',
    radical: "In 1967, the DMK ended Congress's rule in the state forever. Anna officially renamed the Madras State to 'Tamil Nadu' (The Tamil Country) and legalized self-respect marriages."
  },
  {
    id: 3, title: 'The Age of Titans (1970-2016)', color: '#4b5563',
    desc: 'Following Anna\'s death, M. Karunanidhi (Kalaignar) took over. A seismic split occurred in 1972 when M.G. Ramachandran (MGR) founded the AIADMK. For four decades, Tamil Nadu politics became a fierce binary contest between DMK and AIADMK. Upon MGR’s death, J. Jayalalithaa (Amma) took over, intensifying the rivalry with Karunanidhi.',
    radical: 'MGR expanded the Mid-day Meal Scheme; Karunanidhi architected the IT/Infrastructure boom; Jayalalithaa introduced the Cradle Baby Scheme and Amma Canteens.'
  },
  {
    id: 4, title: 'The Congress Counterpoint', color: '#15803d',
    desc: 'Amidst Dravidian dominance, K. Kamaraj, the Congress stalwart and "Kingmaker", ruled before 1967. Prioritizing pragmatism over rhetoric, he revolutionized education by opening thousands of new schools and introduced the first iteration of the free mid-day meal program.',
    radical: 'Educational and industrial reforms (establishing major dams and factories) laid the crucial groundwork that allowed the Dravidian parties\' later welfare schemes to flourish.'
  },
  {
    id: 5, title: 'The Post-Titan Vacuum (2017-2024)', color: '#7f1d1d',
    desc: 'The consecutive deaths of Jayalalithaa (2016) and Karunanidhi (2018) left a massive vacuum. The DMK saw a smooth transition to M.K. Stalin, who led them to victory in 2021 under the "Dravidian Model." The AIADMK fractured into internal factions.',
    radical: 'A period marked by administrative continuity under the "Dravidian Model" but lacking the larger-than-life ideological clashes of the past.'
  },
  {
    id: 6, title: 'The 2026 Disruption (2026-Present)', color: 'var(--maroon-700)',
    desc: 'May 2026 marked a watershed moment. C. Joseph Vijay launched the Tamilaga Vettri Kazhagam (TVK), directly challenging the 50-year-old binary. Campaigning on the Pudiya Tamilagam manifesto—promising a Ministry of AI and 13 targeted promises for women—the election resulted in a historic Hung Assembly with TVK securing 108 seats.',
    radical: 'Shattered the predictable two-party system, introducing coalition dynamics and a new era of tech-driven governance to a state used to traditional welfare politics.'
  }
];

const PROFILES = [
  { name: 'Thanthai Periyar', core: 'Radical Rationalism, Anti-Casteism', radical: 'Shook the foundations of orthodox Hindu society in the South by promoting atheism and self-respect marriages.', crisis: 'His controversial 1949 marriage caused a massive rift, leading Anna to leave and form the DMK.' },
  { name: 'Arignar Anna', core: 'Federalism, Tamil Nationalism', radical: 'Transitioned a separatist movement into a democratic powerhouse. Legally renamed the state to Tamil Nadu.', crisis: 'The intense burden of the 1965 Anti-Hindi Agitations, balancing fiery student protests with central government suppression.' },
  { name: 'K. Kamaraj', core: 'Pragmatic Socialism, Rural Development', radical: 'The mass democratization of primary education. Provided food and uniforms to bring impoverished children into schools.', crisis: 'The "Kamaraj Plan" of 1963, resigning as CM to revitalize the national Congress, leaving a state leadership vacuum.' },
  { name: 'M.G. Ramachandran', core: 'Populism, Welfare State', radical: 'The massive expansion of the Nutritious Meal Programme, becoming a global model for fighting child malnutrition.', crisis: 'Suspension from the DMK in 1972 after demanding transparency in party funds, forcing him to start the AIADMK.' },
  { name: 'M. Karunanidhi', core: 'Social Justice, State Autonomy', radical: 'Architected TN’s industrial and IT boom (TIDEL Park) while implementing pioneering reservations for marginalized communities.', crisis: 'The Sarkaria Commission allegations and the 2G Spectrum scandal in later years.' },
  { name: 'J. Jayalalithaa', core: 'Authoritarian Populism, Pro-Poor Welfare', radical: 'The "Amma" brand of welfarism—Cradle Baby Scheme, all-women police stations, and highly subsidized Amma Canteens.', crisis: 'The Disproportionate Assets case. First incumbent CM in India to be disqualified and imprisoned due to a corruption conviction.' },
  { name: 'M.K. Stalin', core: 'The "Dravidian Model", Pragmatism', radical: 'Institutionalizing free bus travel for women, drastically improving female workforce participation.', crisis: 'Navigating the massive shadow of his father for decades, facing accusations of dynastic politics.' },
  { name: 'C. Joseph Vijay', core: 'Tech-Driven Governance, Youth Empowerment', radical: 'Breaking the 50-year-old DMK-AIADMK binary. Establishing India\'s first state-level Ministry of Artificial Intelligence.', crisis: 'Navigating the precarious 2026 Hung Assembly as a political novice leading a 108-seat coalition.' }
];

const GLOSSARY = [
  { term: 'Social Justice (Samooga Needhi)', def: 'In the TN context, this extends beyond basic equality; it is the active, structural dismantling of caste privilege. It manifests primarily through one of the highest reservation quotas in India (69%), ensuring proportional representation for backward classes, Dalits, and tribal communities.' },
  { term: 'Two-Language Policy (Irumozhi Kolgai)', def: 'Unlike many Indian states that adopt a three-language formula, Tamil Nadu strictly adheres to a Two-Language policy: Tamil and English. Institutionalized in 1968 to protect the cultural primacy of Tamil while embracing English for global economic integration, fiercely resisting any perceived "Hindi imposition".' },
  { term: 'State Autonomy (Maanila Suyatchi)', def: 'The core political philosophy that India is a "Union of States," not a unitary government. Dravidian parties constantly advocate for greater financial, educational (e.g., opposition to centralized NEET exams), and administrative independence for the state.' }
];

function Accordion({ title, color, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="glass-card" style={{ marginBottom: '16px', padding: '0', overflow: 'hidden' }}>
      <button 
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', background: 'transparent', border: 'none', color: 'var(--text-primary)', textAlign: 'left' }}
        onClick={() => setOpen(!open)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: color }}></div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem' }}>{title}</span>
        </div>
        {open ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
      </button>
      {open && (
        <div style={{ padding: '0 16px 16px 40px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          {children}
        </div>
      )}
    </div>
  );
}

export default function LegacyPerformance() {
  const [tab, setTab] = useState('performance');
  const [activeEra, setActiveEra] = useState(null);

  return (
    <div>
      <div className="section-header">
        <div>
          <h1 className="section-title">Legacy & Performance</h1>
          <p className="section-subtitle">The Dravidian Model vs National Average</p>
        </div>
      </div>

      <div className="filter-bar">
        <button className={`filter-chip ${tab === 'performance' ? 'active' : ''}`} onClick={() => setTab('performance')}>
          <TrendingUp size={14} style={{ marginRight: '6px' }} /> Dashboard
        </button>
        <button className={`filter-chip ${tab === 'eras' ? 'active' : ''}`} onClick={() => setTab('eras')}>
          <BookOpen size={14} style={{ marginRight: '6px' }} /> Success Ledger
        </button>
        <button className={`filter-chip ${tab === 'tvk' ? 'active' : ''}`} onClick={() => setTab('tvk')}>
          <ShieldCheck size={14} style={{ marginRight: '6px' }} /> TVK 2026
        </button>
        <button className={`filter-chip ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>
          <BookOpen size={14} style={{ marginRight: '6px' }} /> Epochs
        </button>
        <button className={`filter-chip ${tab === 'profiles' ? 'active' : ''}`} onClick={() => setTab('profiles')}>
          <Users size={14} style={{ marginRight: '6px' }} /> Leaders
        </button>
        <button className={`filter-chip ${tab === 'glossary' ? 'active' : ''}`} onClick={() => setTab('glossary')}>
          <HelpCircle size={14} style={{ marginRight: '6px' }} /> Glossary
        </button>
      </div>

      {tab === 'performance' && (
        <div style={{ paddingBottom: '80px' }}>
          {/* Prosperity Curve */}
          <div className="glass-card" style={{ marginBottom: '20px', padding: '16px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-400)', fontSize: '1.1rem', marginBottom: '8px' }}>The Prosperity Curve</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Per Capita Income Growth. In the 1960s, TN was at par with India. By 2025, TN is 1.77x higher.
            </p>
            <div style={{ height: '250px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={PROSPERITY_DATA} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="year" stroke="#888" fontSize={12} />
                  <YAxis stroke="#888" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  {activeEra && (
                    <ReferenceArea x1={activeEra.start} x2={activeEra.end} fill="var(--maroon-700)" fillOpacity={0.2} />
                  )}
                  <Line type="monotone" dataKey="tn" name="Tamil Nadu" stroke="var(--gold-400)" strokeWidth={3} dot={{ r: 4 }} animationDuration={1500} />
                  <Line type="monotone" dataKey="india" name="India Avg" stroke="#6b7280" strokeWidth={2} dot={{ r: 3 }} animationDuration={1500} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            
            {/* Scrubber Area */}
            <div style={{ marginTop: '16px', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px', textAlign: 'center' }}>Scrub through Eras to highlight growth periods</p>
              <div style={{ display: 'flex', overflowX: 'auto', gap: '8px', paddingBottom: '8px', scrollbarWidth: 'none' }}>
                {ERAS.map(era => (
                  <button key={era.id} 
                    onMouseEnter={() => setActiveEra(era)}
                    onMouseLeave={() => setActiveEra(null)}
                    style={{ whiteSpace: 'nowrap', padding: '6px 12px', borderRadius: '16px', border: `1px solid ${era.color}`, background: activeEra?.id === era.id ? era.color : 'transparent', color: activeEra?.id === era.id ? '#fff' : 'var(--text-primary)', fontSize: '0.75rem', cursor: 'pointer', transition: 'all 0.2s' }}>
                    {era.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Gemini Insight */}
            <div style={{ marginTop: '16px', padding: '12px', background: 'linear-gradient(135deg, rgba(200,150,50,0.1) 0%, rgba(50,10,20,0.2) 100%)', border: '1px solid var(--gold-500)', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                <span style={{ fontSize: '1rem' }}>✨</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--gold-400)', fontFamily: 'var(--font-display)' }}>Gemini AI Insight</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                "Under MGR (1977–87), health indicators improved by 40% due to the meal scheme, while under Karunanidhi (1996–2001), tech jobs and real GSDP increased by 96%. TN developed a unique 'horizontal' growth pattern—wealth spread beyond a single city or caste."
              </p>
            </div>
          </div>

          {/* Education & Health Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
            <div className="glass-card" style={{ padding: '12px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-400)', fontSize: '0.9rem', marginBottom: '12px' }}>The Knowledge Bar</h3>
              <div style={{ height: '140px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={EDUCATION_DATA} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="metric" type="category" stroke="#888" fontSize={9} width={80} />
                    <Tooltip cursor={{ fill: '#222' }} contentStyle={{ backgroundColor: '#111', fontSize: '10px' }} />
                    <Bar dataKey="tn" name="TN" fill="var(--gold-400)" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="india" name="India" fill="#4b5563" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '12px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-400)', fontSize: '0.9rem', marginBottom: '12px' }}>The Life Clock</h3>
              <div style={{ height: '140px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={HEALTH_DATA} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="metric" type="category" stroke="#888" fontSize={9} width={80} />
                    <Tooltip cursor={{ fill: '#222' }} contentStyle={{ backgroundColor: '#111', fontSize: '10px' }} />
                    <Bar dataKey="tn" name="TN" fill="var(--success)" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="india" name="India" fill="#4b5563" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Titans Comparison */}
          <div className="glass-card" style={{ marginBottom: '20px', padding: '16px' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-400)', fontSize: '1rem', marginBottom: '12px' }}><BarChart2 size={16} style={{ display: 'inline', marginRight: '6px' }} />TN vs The Titans</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              As of 2026, Tamil Nadu remains the most industrialized state with a manufacturing growth rate of 14.7% (3x the national average).
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-card)', padding: '8px 12px', borderRadius: '4px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Tamil Nadu GSDP</span>
                <span style={{ color: 'var(--success)', fontWeight: 700 }}>$432 Billion</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-card)', padding: '8px 12px', borderRadius: '4px' }}>
                <span style={{ fontSize: '0.85rem' }}>Pakistan Nominal GDP</span>
                <span style={{ color: 'var(--text-muted)' }}>$375 Billion</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'eras' && (
        <div style={{ paddingBottom: '80px' }}>
          {ERAS.map((era, i) => (
            <div key={i} className="glass-card" style={{ marginBottom: '16px', borderLeft: `4px solid ${era.color}` }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: era.color === '#4b5563' ? '#fff' : era.color, marginBottom: '12px' }}>{era.name}</h3>
              <div style={{ background: 'var(--bg-card)', padding: '12px', borderRadius: '6px', marginBottom: '8px' }}>
                <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--gold-500)', marginBottom: '4px', fontWeight: 700 }}>Achievement</p>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{era.achievement}</p>
              </div>
              <div style={{ background: 'var(--bg-card)', padding: '12px', borderRadius: '6px' }}>
                <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--success)', marginBottom: '4px', fontWeight: 700 }}>Impact</p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{era.impact}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'tvk' && (
        <div style={{ paddingBottom: '80px' }}>
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center', borderColor: 'var(--gold-500)' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--maroon-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--gold-400)' }}>
                <ShieldCheck size={32} color="var(--gold-400)" />
              </div>
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-400)', fontSize: '1.4rem', marginBottom: '8px' }}>Transition 2026</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Tracking TVK's early 100-day performance and the roadmap to a $1 Trillion Economy by 2030.
            </p>

            <div style={{ textAlign: 'left', background: 'var(--bg-card)', padding: '16px', borderRadius: '8px', marginBottom: '16px' }}>
              <h4 style={{ fontSize: '0.95rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '8px', height: '8px', background: 'var(--gold-400)', borderRadius: '50%' }}></div>
                Ministry of AI Establishment
              </h4>
              <div style={{ width: '100%', height: '6px', background: 'var(--border-subtle)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: '30%', height: '100%', background: 'var(--gold-400)' }}></div>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px', textAlign: 'right' }}>Phase 2: Framework Drafting</p>
            </div>

            <div style={{ textAlign: 'left', background: 'var(--bg-card)', padding: '16px', borderRadius: '8px' }}>
              <h4 style={{ fontSize: '0.95rem', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '8px', height: '8px', background: 'var(--gold-400)', borderRadius: '50%' }}></div>
                13 Promises for Women
              </h4>
              <div style={{ width: '100%', height: '6px', background: 'var(--border-subtle)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: '15%', height: '100%', background: 'var(--gold-400)' }}></div>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px', textAlign: 'right' }}>2/13 Initiated</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div style={{ paddingBottom: '80px' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: 1.5 }}>
            This is the story of ideological awakenings, cultural pride, and the titans who shaped the modern Tamil identity.
          </p>
          {CHAPTERS.map(c => (
            <Accordion key={c.id} title={c.title} color={c.color}>
              <p style={{ marginBottom: '12px' }}>{c.desc}</p>
              <div style={{ padding: '10px', background: 'var(--bg-elevated)', borderRadius: '6px', borderLeft: `3px solid ${c.color}` }}>
                <strong style={{ display: 'block', marginBottom: '4px', fontSize: '0.75rem', color: 'var(--text-primary)' }}>The Radical Change:</strong>
                {c.radical}
              </div>
            </Accordion>
          ))}
        </div>
      )}

      {tab === 'profiles' && (
        <div style={{ paddingBottom: '80px' }}>
          {PROFILES.map((p, i) => (
            <div key={i} className="glass-card" style={{ marginBottom: '16px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold-400)', fontSize: '1.1rem', marginBottom: '12px' }}>{p.name}</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <p><strong>Ideology:</strong> <span style={{ color: 'var(--text-secondary)' }}>{p.core}</span></p>
                <p><strong>Radical Change:</strong> <span style={{ color: 'var(--success)' }}>{p.radical}</span></p>
                <p><strong>Defining Crisis:</strong> <span style={{ color: 'var(--danger)' }}>{p.crisis}</span></p>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'glossary' && (
        <div style={{ paddingBottom: '80px' }}>
          {GLOSSARY.map((g, i) => (
            <div key={i} className="glass-card" style={{ marginBottom: '16px', borderLeft: '3px solid var(--info)' }}>
              <h4 style={{ color: 'var(--text-primary)', marginBottom: '8px', fontSize: '1rem' }}>{g.term}</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{g.def}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
