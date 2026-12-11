'use client';
import { useEffect, useState } from 'react';
import { useApi } from '../../components/useApi';
import Status from '../../components/Status';
import CoachMap from '../../components/CoachMap';
import { StatusPill } from '../../components/ui';
import { statusKind, STATUS_LABEL } from '../../lib/status';
import { CLASS_NAMES, BERTH_NAMES } from '../../lib/coaches';

// Clearly labelled example, based on the sample in RailKit's documentation.
// Shown only when the visitor presses "See an example"; it never calls the API.
const SAMPLE = {
  sample: true,
  trainNumber: '12987', trainName: 'SAMPURN K RAJDHANI',
  date: '22 Aug 2026, 04:35:00 pm', arrivalDate: '22 Aug 2026, 10:20:00 pm',
  travelClass: '3A', quota: 'GN', distance: 471, fare: 1845, chart: 'Chart Prepared',
  from: { code: 'JP', name: 'JAIPUR JN' }, to: { code: 'NDLS', name: 'NEW DELHI' },
  boarding: { code: 'JP', name: 'JAIPUR JN' },
  passengers: [
    { label: 'Passenger 1', booking: { status: 'CNF', coach: 'B5', berth: 25, berthCode: 'LB' }, current: { status: 'CNF', coach: 'B5', berth: 25, berthCode: 'LB' } },
    { label: 'Passenger 2', booking: { status: 'RAC', berth: 7, details: 'RAC/7' }, current: { status: 'CNF', coach: 'B5', berth: 30, berthCode: 'UB' } },
    { label: 'Passenger 3', booking: { status: 'GNWL', berth: 12, details: 'GNWL/12' }, current: { status: 'RAC', coach: 'B5', berth: 15, berthCode: 'SL' } },
    { label: 'Passenger 4', booking: { status: 'GNWL', berth: 20, details: 'GNWL/20' }, current: { status: 'WL', berth: 4, details: 'WL/4' } },
  ],
};

const stn = (s) => s ? (
  <div className="tk-stn"><div className="tk-code">{s.code || '—'}</div><div className="tk-name">{s.name}</div></div>
) : <div className="tk-stn"><div className="tk-code">—</div></div>;

function seatText(s) {
  if (!s) return '—';
  const kind = statusKind(s.status);
  if (s.coach && s.berth) {
    const type = BERTH_NAMES[s.berthCode] ? ` (${BERTH_NAMES[s.berthCode].toLowerCase()})` : '';
    return `${s.coach}, ${kind === 'rac' ? 'shares berth ' : 'berth '}${s.berth}${type}`;
  }
  if (s.berth && kind !== 'cnf') return `#${s.berth} in queue`;
  return s.details || '—';
}

export default function PnrPage() {
  const [pnr, setPnr] = useState('');
  const [sample, setSample] = useState(null);
  const api = useApi();
  const data = sample || api.data;

  const check = (value) => {
    setSample(null);
    api.load('/api/pnr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pnr: value }),
    });
  };
  const submit = (e) => { e.preventDefault(); check(pnr); };

  // A PNR typed on the home page arrives through sessionStorage, never the URL.
  useEffect(() => {
    const handed = sessionStorage.getItem('railctl:pnr');
    if (handed) {
      sessionStorage.removeItem('railctl:pnr');
      setPnr(handed);
      check(handed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Group seated passengers by coach for the seat maps.
  const coaches = new Map();
  data?.passengers.forEach((p, i) => {
    const s = p.current;
    if (!s?.coach || !s.berth) return;
    const kind = statusKind(s.status);
    if (!coaches.has(s.coach)) coaches.set(s.coach, []);
    coaches.get(s.coach).push({ berth: s.berth, code: s.berthCode, kind, tag: `P${i + 1}`, title: `Passenger ${i + 1}, ${STATUS_LABEL[kind].toLowerCase()}` });
  });
  const unseated = data?.passengers.filter((p) => !p.current?.coach || !p.current?.berth) || [];
  const chartDone = /prepared/i.test(data?.chart || '') && !/not/i.test(data?.chart || '');

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">PNR status</h1>
        <div className="page-subtitle">Your PNR goes to RailKit, our data provider, to fetch the status. RailCTL does not store it.</div>
      </div>
      <div className="page-body">
        <form className="input-group" onSubmit={submit}>
          <div className="input-field">
            <label htmlFor="pnr">PNR (10 digits)</label>
            <input id="pnr" inputMode="numeric" autoComplete="off" value={pnr} placeholder="e.g. 4521378960"
              onChange={(e) => setPnr(e.target.value.replace(/\D/g, '').slice(0, 10))} />
          </div>
          <button className="btn btn-primary" disabled={api.loading || pnr.length !== 10}>Check PNR</button>
          <button type="button" className="btn" onClick={() => setSample(SAMPLE)}>Show an example</button>
        </form>
        {!sample && <Status loading={api.loading} error={api.error} />}

        {data && (
          <div>
            {data.sample && <div className="note">Example ticket, not real data. Enter your PNR above to see yours.</div>}

            <div className="ticket">
              <div className="tk-train">
                <div className="train-number">{data.trainNumber || '—'}</div>
                <div className="tk-trainname">{data.trainName}</div>
                <span className={`pill ${chartDone ? 'k-cnf' : 'k-rac'}`}>{data.chart || 'Chart status unknown'}</span>
              </div>
              <div className="tk-route">
                {stn(data.from)}
                <div className="tk-line"><span>{data.distance ? `${data.distance} km` : ''}</span></div>
                {stn(data.to)}
              </div>
              <div className="tk-meta">
                <div><label>Departs</label>{data.date || '—'}</div>
                <div><label>Arrives</label>{data.arrivalDate || '—'}</div>
                <div><label>Class</label>{CLASS_NAMES[data.travelClass] || data.travelClass || '—'}{data.travelClass ? ` (${data.travelClass})` : ''}</div>
                <div><label>Quota</label>{data.quota || '—'}</div>
                <div><label>Boarding</label>{data.boarding ? `${data.boarding.name || ''} (${data.boarding.code})` : '—'}</div>
                <div><label>Fare</label>{data.fare ? `₹${data.fare.toLocaleString('en-IN')}` : '—'}</div>
              </div>
            </div>

            <h2 className="section-title">Passengers</h2>
            <div className="pax-list">
              {data.passengers.map((p, i) => {
                const kind = statusKind(p.current?.status);
                return (
                  <div key={i} className={`pax k-${kind}`}>
                    <div className="pax-no">P{i + 1}</div>
                    <div className="pax-body">
                      <div className="pax-flow">
                        <span className="card-sub">Booked</span>
                        <StatusPill status={p.booking?.status} />
                        <span className="card-sub">{seatText(p.booking)}</span>
                        <span className="pax-arrow">→</span>
                        <span className="card-sub">Now</span>
                        <StatusPill status={p.current?.status} />
                      </div>
                      <div className="pax-seat">{seatText(p.current)}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {coaches.size > 0 && (
              <>
                <h2 className="section-title">Where you sit</h2>
                {[...coaches].map(([coach, seats]) => (
                  <CoachMap key={coach} cls={data.travelClass} coach={coach} seats={seats} />
                ))}
              </>
            )}
            {unseated.length > 0 && (
              <div className="card card-sub" style={{ marginTop: 12 }}>
                {unseated.length === data.passengers.length ? 'No berth is assigned yet.' : unseated.length === 1 ? 'One passenger has no berth yet.' : `${unseated.length} passengers have no berth yet.`}
                {' '}Berths are allotted when the ticket confirms or the chart is prepared.
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
