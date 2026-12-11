'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useApi } from '../../components/useApi';
import Status from '../../components/Status';
import StationInput from '../../components/StationInput';
import { RunDays, weekday } from '../../components/ui';
import { useUrlInit, setUrl, useRecent } from '../../components/useUrlState';
import { istDate } from '../../lib/validate';

const mins = (hhmm) => {
  const m = /(\d{1,2}):(\d{2})/.exec(hhmm || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const SLOTS = [
  ['all', 'Any time', 0, 1440], ['early', '00–06', 0, 360], ['morning', '06–12', 360, 720],
  ['afternoon', '12–18', 720, 1080], ['night', '18–24', 1080, 1440],
];

export default function TrainsBetweenPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState(() => istDate());
  const [slot, setSlot] = useState('all');
  const [sort, setSort] = useState('dep');
  const [showAll, setShowAll] = useState(false);
  const [recent, addRecent] = useRecent('railctl:routes');
  const { data, error, loading, load } = useApi();

  const run = (f, t, d) => {
    const q = { from: f.trim().toUpperCase(), to: t.trim().toUpperCase(), date: d };
    setUrl(q); addRecent({ from: q.from, to: q.to });
    load(`/api/trains-between?${new URLSearchParams(q)}`);
  };
  useUrlInit((p) => {
    const f = p.get('from') || ''; const t = p.get('to') || ''; const d = p.get('date') || istDate();
    setFrom(f); setTo(t); setDate(d < istDate() ? istDate() : d);
    if (f && t) run(f, t, d < istDate() ? istDate() : d);
  });
  const submit = (e) => { e.preventDefault(); run(from, to, date); };

  const day = weekday(date);
  const dayName = { MON: 'Monday', TUE: 'Tuesday', WED: 'Wednesday', THU: 'Thursday', FRI: 'Friday', SAT: 'Saturday', SUN: 'Sunday' }[day];
  const [lo, hi] = SLOTS.find((s) => s[0] === slot).slice(2);
  const list = (data || [])
    .filter((t) => { const m = mins(t.departure); return m === null || (m >= lo && m < hi); })
    .sort((a, b) => {
      if (sort === 'dur') return (mins(a.duration) ?? 1e9) - (mins(b.duration) ?? 1e9);
      if (sort === 'arr') return (mins(a.arrival) ?? 1e9) - (mins(b.arrival) ?? 1e9);
      return (mins(a.departure) ?? 1e9) - (mins(b.departure) ?? 1e9);
    });
  const runs = list.filter((t) => !t.runDays.length || t.runDays.includes(day));
  const notToday = list.filter((t) => t.runDays.length && !t.runDays.includes(day));

  const card = (t, off) => (
    <div key={t.trainNumber} className={`train-card${off ? ' off' : ''}`}>
      <div className="tc-head">
        <span className="train-number">{t.trainNumber}</span>
        <span className="tc-name">{t.trainName}</span>
        <RunDays days={t.runDays} highlight={day} />
      </div>
      <div className="tc-route">
        <div className="tc-end"><div className="tc-time">{t.departure || '—'}</div><div className="tc-stn">{t.fromName || t.from} <b>{t.from}</b></div></div>
        <div className="tc-line"><span>{t.duration || ''}</span><small>{t.distance ? `${t.distance} km` : ''}{t.halts !== null ? `, ${t.halts} halts` : ''}</small></div>
        <div className="tc-end r"><div className="tc-time">{t.arrival || '—'}</div><div className="tc-stn"><b>{t.to}</b> {t.toName || t.to}</div></div>
      </div>
      <div className="tc-actions">
        <Link className="chip" href={`/availability?${new URLSearchParams({ trainNo: t.trainNumber, from: t.from, to: t.to, date })}`}>Seats & fare</Link>
        <Link className="chip" href={`/station-schedule?trainNo=${t.trainNumber}`}>Schedule</Link>
        <Link className="chip" href={`/live-status?trainNo=${t.trainNumber}`}>Live status</Link>
      </div>
    </div>
  );

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Find trains</h1>
        <div className="page-subtitle">Direct trains between two stations. Type a station name or its code.</div>
      </div>
      <div className="page-body">
        <form className="input-group" onSubmit={submit}>
          <StationInput label="From" value={from} onChange={setFrom} />
          <button type="button" className="btn" aria-label="Swap stations"
            onClick={() => { setFrom(to); setTo(from); }}>⇄</button>
          <StationInput label="To" value={to} onChange={setTo} />
          <div className="input-field">
            <label htmlFor="date">Date</label>
            <input id="date" type="date" value={date} min={istDate()} onChange={(e) => setDate(e.target.value)} />
          </div>
          <button className="btn btn-primary" disabled={loading || !from || !to || !date}>Find trains</button>
        </form>
        {recent.length > 0 && !data && (
          <div className="chips"><span className="card-sub">Recent:</span>
            {recent.map((r) => (
              <button key={`${r.from}-${r.to}`} type="button" className="chip"
                onClick={() => { setFrom(r.from); setTo(r.to); run(r.from, r.to, date); }}>{r.from} → {r.to}</button>
            ))}
          </div>
        )}
        <Status loading={loading} error={error} />
        {data && data.length === 0 && <div className="empty-state">No direct trains found between these stations.</div>}
        {data && data.length > 0 && (
          <div>
            <div className="filters">
              <div className="seg" role="group" aria-label="Departure time">
                {SLOTS.map(([id, label]) => (
                  <button key={id} type="button" className={slot === id ? 'on' : ''} onClick={() => setSlot(id)}>{label}</button>
                ))}
              </div>
              <div className="seg" role="group" aria-label="Sort">
                {[['dep', 'Departure'], ['arr', 'Arrival'], ['dur', 'Fastest']].map(([id, label]) => (
                  <button key={id} type="button" className={sort === id ? 'on' : ''} onClick={() => setSort(id)}>{label}</button>
                ))}
              </div>
            </div>
            <h2 className="section-title">{runs.length} train{runs.length === 1 ? '' : 's'} on {dayName}</h2>
            {runs.length === 0 && <div className="empty-state">No train in this time range runs on {dayName}.</div>}
            <div className="train-list">{runs.map((t) => card(t, false))}</div>
            {notToday.length > 0 && (
              <>
                <button type="button" className="btn" style={{ margin: '20px 0 12px' }} onClick={() => setShowAll(!showAll)}>
                  {showAll ? 'Hide' : 'Show'} {notToday.length} train{notToday.length === 1 ? '' : 's'} that don’t run on {dayName}
                </button>
                {showAll && <div className="train-list">{notToday.map((t) => card(t, true))}</div>}
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
