'use client';

export default function HomePage() {
  const features = [
    {
      icon: '◉',
      title: 'Live Train Status',
      desc: 'Check where a train is, with scheduled and actual times.',
      href: '/live-status',
      accent: '#10B981',
    },
    {
      icon: '◈',
      title: 'PNR Lookup',
      desc: 'Instantly check PNR status, passenger booking details, and seat allocation.',
      href: '/pnr-lookup',
      accent: '#F59E0B',
    },
    {
      icon: '◫',
      title: 'Train Schedule',
      desc: 'View complete timetable for any train — all stops, arrival & departure times.',
      href: '/station-schedule',
      accent: '#3B82F6',
    },
    {
      icon: '⇌',
      title: 'Trains Between Stations',
      desc: 'Find all trains between two stations on a specific date with timing info.',
      href: '/trains-between',
      accent: '#C084FC',
    },
  ];

  return (
    <>
      <div className="page-header">
        <div className="page-title">OVERVIEW</div>
        <div className="page-subtitle">TRAIN, PNR AND SCHEDULE TOOLS</div>
      </div>

      <div className="page-body">
        {/* Feature cards */}
        <div className="section-title">QUICK ACCESS</div>
        <div className="grid-2">
          {features.map((f) => (
            <a key={f.href} href={f.href} className="feature-card-link">
              <div className="feature-card" style={{ '--accent': f.accent }}>
                <div className="feature-icon">{f.icon}</div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
                <div className="feature-cta">OPEN MODULE →</div>
              </div>
            </a>
          ))}
        </div>

      </div>
    </>
  );
}
