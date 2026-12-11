'use client';
import { useState } from 'react';
import { useApi } from '../../components/useApi';
import Status from '../../components/Status';
import { istDate } from '../../lib/validate';

const time = (t) => (t?.actual || t?.scheduled
  ? `${t.scheduled || '—'} / ${t.actual || '—'}` : '—');

export default function LiveStatusPage() {
  const [trainNo, setTrainNo] = useState('');
  const [date, setDate] = useState(() => istDate());
  const { data, error, loading, load } = useApi();

  const submit = (e) => {
    e.preventDefault();
    load(`/api/live-status?trainNo=${trainNo}&date=${date}`);
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">LIVE TRAIN STATUS</h1>
        <div className="page-subtitle">PRESS TRACK AGAIN TO REFRESH</div>
      </div>
      <div className="page-body">
        <form className="input-group" onSubmit={submit}>
          <div className="input-field">
            <label htmlFor="train">Train number</label>
            <input id="train" inputMode="numeric" value={trainNo} placeholder="e.g. 12301"
              onChange={(e) => setTrainNo(e.target.value.replace(/\D/g, '').slice(0, 5))} />
          </div>
          <div className="input-field">
            <label htmlFor="date">Train start date</label>
            <input id="date" type="date" value={date} min={istDate(-5)} max={istDate()}
              onChange={(e) => setDate(e.target.value)} />
          </div>
          <button className="btn btn-primary" disabled={loading || trainNo.length !== 5}>TRACK</button>
        </form>
        <Status loading={loading} error={error} />
        {data && (
          <>
            <div className="section-title">{data.trainNumber} {data.trainName}</div>
            <div className="card" style={{ marginBottom: 16 }}>
              <div>{data.note || 'No status message'}</div>
              <div className="card-sub">
                Updated: {data.lastUpdate || 'unknown'}
                {data.percent !== null && ` · ${Math.round(data.percent)}% of journey`}
              </div>
            </div>
            <div className="card table-wrap">
              <table className="data-table">
                <thead><tr><th>Station</th><th>Code</th><th>Arrival (sched / actual)</th><th>Departure (sched / actual)</th><th>PF</th><th>Status</th></tr></thead>
                <tbody>
                  {data.stops.map((s, i) => (
                    <tr key={`${s.code}-${i}`}>
                      <td>{s.name}</td><td>{s.code}</td>
                      <td>{time(s.arrival)}</td><td>{time(s.departure)}</td>
                      <td>{s.platform || '—'}</td><td>{s.state}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}
