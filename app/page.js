'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRecent } from '../components/useUrlState';
import { istDate } from '../lib/validate';

const tools = [
  ['/live-status', 'Live train status', 'Where a train is now, every station on the way, platforms and delays.'],
  ['/pnr-lookup', 'PNR status', 'Your booking status and your berths marked on a map of the coach.'],
  ['/trains-between', 'Find trains', 'Direct trains between two stations on your travel date.'],
  ['/availability', 'Seats & fare', 'Seats left for the next few days and the full fare.'],
  ['/station-schedule', 'Train schedule', 'Every stop with arrival, departure and halt times.'],
  ['/station-board', 'Station board', 'Trains arriving and leaving a station soon, with platforms.'],
];

export default function HomePage() {
  const router = useRouter();
  const [trainNo, setTrainNo] = useState('');
  const [pnr, setPnr] = useState('');
  const [trains] = useRecent('railctl:trains');
  const [routes] = useRecent('railctl:routes');

  const track = (e) => {
    e.preventDefault();
    router.push(`/live-status?trainNo=${trainNo}&date=${istDate()}`);
  };
  const checkPnr = (e) => {
    e.preventDefault();
    sessionStorage.setItem('railctl:pnr', pnr);
    router.push('/pnr-lookup');
  };

  return (
    <>
      <h1 className="page-title">RailCTL</h1>
      <p className="home-lead">Train running status, PNR, schedules and seats for Indian Railways, in one place.</p>

      <div className="quick">
        <form onSubmit={track}>
          <h2>Where is my train?</h2>
          <div className="input-group">
            <div className="input-field">
              <label htmlFor="q-train">Train number</label>
              <input id="q-train" inputMode="numeric" value={trainNo} placeholder="e.g. 12301"
                onChange={(e) => setTrainNo(e.target.value.replace(/\D/g, '').slice(0, 5))} />
            </div>
            <button className="btn btn-primary" disabled={trainNo.length !== 5}>Track train</button>
          </div>
        </form>
        <form onSubmit={checkPnr}>
          <h2>Check a PNR</h2>
          <div className="input-group">
            <div className="input-field">
              <label htmlFor="q-pnr">PNR (10 digits)</label>
              <input id="q-pnr" inputMode="numeric" autoComplete="off" value={pnr} placeholder="e.g. 4521378960"
                onChange={(e) => setPnr(e.target.value.replace(/\D/g, '').slice(0, 10))} />
            </div>
            <button className="btn btn-primary" disabled={pnr.length !== 10}>Check PNR</button>
          </div>
        </form>
      </div>

      {(trains.length > 0 || routes.length > 0) && (
        <>
          <h2 className="section-title">Your recent searches</h2>
          <div className="chips" style={{ margin: '0 0 36px' }}>
            {trains.map((no) => <Link key={no} className="chip" href={`/live-status?trainNo=${no}`}>Train {no}</Link>)}
            {routes.map((r) => <Link key={`${r.from}-${r.to}`} className="chip" href={`/trains-between?from=${r.from}&to=${r.to}`}>{r.from} to {r.to}</Link>)}
          </div>
        </>
      )}

      <h2 className="section-title">Everything else</h2>
      <nav className="tools" aria-label="All tools">
        {tools.map(([href, title, desc]) => (
          <Link key={href} href={href}><b>{title}</b><span>{desc}</span></Link>
        ))}
      </nav>
    </>
  );
}
