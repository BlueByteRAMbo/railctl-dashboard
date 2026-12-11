'use client';
import { useState } from 'react';
import { useApi } from '../../components/useApi';
import Status from '../../components/Status';
import StationInput from '../../components/StationInput';
import { useUrlInit, setUrl } from '../../components/useUrlState';
import { availabilityKind } from '../../lib/status';
import { CLASS_NAMES } from '../../lib/coaches';
import { istDate } from '../../lib/validate';

const CLASSES = ['SL', '3A', '3E', '2A', '1A', 'CC', 'EC', '2S'];
const QUOTAS = [['GN', 'General'], ['TQ', 'Tatkal'], ['LD', 'Ladies'], ['SS', 'Senior citizen']];
const rupees = (v) => (v === null || v === undefined ? null : `₹${Number(v).toLocaleString('en-IN')}`);

export default function AvailabilityPage() {
  const [f, setF] = useState({ trainNo: '', from: '', to: '', date: istDate(), class: '3A', quota: 'GN' });
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: typeof v === 'string' ? v : v.target.value }));
  const { data, error, loading, load } = useApi();

  const run = (q) => {
    const p = { ...q, from: q.from.trim().toUpperCase(), to: q.to.trim().toUpperCase() };
    setUrl(p);
    load(`/api/fare?${new URLSearchParams(p)}`);
  };
  useUrlInit((p) => {
    const next = { ...f };
    for (const k of Object.keys(f)) if (p.get(k)) next[k] = p.get(k);
    if (next.date < istDate()) next.date = istDate();
    setF(next);
    // Only search automatically when the link carries a class, so arriving from
    // "Trains between" lets the visitor pick a class first (saves a request).
    if (p.get('class') && next.trainNo && next.from && next.to) run(next);
  });
  const submit = (e) => { e.preventDefault(); run(f); };
  const ready = /^\d{5}$/.test(f.trainNo) && f.from && f.to && f.date;

  const fareRows = data ? [
    ['Base fare', data.fare.base], ['Reservation', data.fare.reservation], ['Superfast', data.fare.superfast],
    ['Catering', data.fare.catering], ['Dynamic fare', data.fare.dynamic], ['GST', data.fare.gst], ['Other charges', data.fare.other],
  ].filter(([, v]) => v) : [];

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Seats &amp; fare</h1>
        <div className="page-subtitle">Availability for the next few days, and the full fare. Booking happens on IRCTC.</div>
      </div>
      <div className="page-body">
        <form className="input-group" onSubmit={submit}>
          <div className="input-field">
            <label htmlFor="train">Train number</label>
            <input id="train" inputMode="numeric" value={f.trainNo} placeholder="e.g. 12301"
              onChange={(e) => set('trainNo')(e.target.value.replace(/\D/g, '').slice(0, 5))} />
          </div>
          <StationInput label="From" value={f.from} onChange={set('from')} />
          <StationInput label="To" value={f.to} onChange={set('to')} />
          <div className="input-field">
            <label htmlFor="date">Date</label>
            <input id="date" type="date" value={f.date} min={istDate()} onChange={set('date')} />
          </div>
          <div className="input-field">
            <label htmlFor="quota">Quota</label>
            <select id="quota" value={f.quota} onChange={set('quota')}>
              {QUOTAS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
            </select>
          </div>
        </form>
        <div className="class-picker" role="group" aria-label="Class">
          {CLASSES.map((c) => (
            <button key={c} type="button" className={`class-btn${f.class === c ? ' on' : ''}`} onClick={() => set('class')(c)}>
              <b>{c}</b><small>{CLASS_NAMES[c]}</small>
            </button>
          ))}
        </div>
        <button className="btn btn-primary" style={{ marginBottom: 24 }} disabled={loading || !ready} onClick={submit}>Check seats</button>
        <Status loading={loading} error={error} />
        {data && (
          <div>
            <h2 className="section-title">{data.trainNumber} {data.trainName}</h2>
            <div className="card-sub" style={{ marginBottom: 16 }}>
              {data.from.name || data.from.code} to {data.to.name || data.to.code}, {CLASS_NAMES[f.class]}, {QUOTAS.find((q) => q[0] === f.quota)?.[1].toLowerCase()} quota
            </div>
            <div className="avail-grid">
              {data.days.map((d, i) => (
                <div key={i} className={`avail k-${availabilityKind(d.text)}`}>
                  <div className="avail-date">{d.date || '—'}</div>
                  <div className="avail-text">{d.text || '—'}</div>
                  {d.prediction && <div className="card-sub">{d.prediction}</div>}
                </div>
              ))}
            </div>
            {data.days.length === 0 && <div className="empty-state">No availability returned for this class.</div>}
            {data.fare.total !== null && (
              <div className="fare card">
                {fareRows.map(([k, v]) => <div key={k} className="fare-row"><span>{k}</span><span>{rupees(v)}</span></div>)}
                <div className="fare-row total"><span>Total per passenger</span><span>{rupees(data.fare.total)}</span></div>
              </div>
            )}
            <a className="btn btn-primary" style={{ display: 'inline-block', marginTop: 16, textDecoration: 'none' }}
              href="https://www.irctc.co.in" target="_blank" rel="noreferrer">Book on IRCTC</a>
          </div>
        )}
      </div>
    </>
  );
}
