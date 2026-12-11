'use client';
import Link from 'next/link';
import { useRecent } from '../components/useUrlState';

const features = [
  { icon: '◉', title: 'Live Train Status', desc: 'Follow the train on a live track: every station, platform, delays and coach order.', href: '/live-status', accent: '#10B981' },
  { icon: '◈', title: 'PNR Status', desc: 'See your berths on a top-view map of your coach, coloured by status.', href: '/pnr-lookup', accent: '#F59E0B' },
  { icon: '⇌', title: 'Trains Between Stations', desc: 'Find trains for your date, filter by departure time and sort by the fastest.', href: '/trains-between', accent: '#C084FC' },
  { icon: '▦', title: 'Seats & Fare', desc: 'Check availability for the coming days and the full fare breakdown.', href: '/availability', accent: '#38BDF8' },
  { icon: '◫', title: 'Train Schedule', desc: 'Full route with arrival, departure, halts, distance and day of journey.', href: '/station-schedule', accent: '#3B82F6' },
  { icon: '▤', title: 'Station Board', desc: 'Trains arriving and leaving a station in the next few hours, with platforms.', href: '/station-board', accent: '#F472B6' },
];

export default function HomePage() {
  const [trains] = useRecent('railctl:trains');
  const [routes] = useRecent('railctl:routes');
  return (
    <>
      <div className="page-header">
        <div className="page-title">OVERVIEW</div>
        <div className="page-subtitle">TRAIN, PNR AND SCHEDULE TOOLS</div>
      </div>
      <div className="page-body">
        {(trains.length > 0 || routes.length > 0) && (
          <>
            <div className="section-title">PICK UP WHERE YOU LEFT OFF</div>
            <div className="chips" style={{ marginBottom: 28 }}>
              {trains.map((no) => <Link key={no} className="chip" href={`/live-status?trainNo=${no}`}>◉ {no} live</Link>)}
              {routes.map((r) => <Link key={`${r.from}-${r.to}`} className="chip" href={`/trains-between?from=${r.from}&to=${r.to}`}>⇌ {r.from} → {r.to}</Link>)}
            </div>
          </>
        )}
        <div className="section-title">TOOLS</div>
        <div className="grid-3">
          {features.map((f) => (
            <Link key={f.href} href={f.href} className="feature-card-link">
              <div className="feature-card" style={{ '--accent': f.accent }}>
                <div className="feature-icon">{f.icon}</div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
                <div className="feature-cta">OPEN →</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
