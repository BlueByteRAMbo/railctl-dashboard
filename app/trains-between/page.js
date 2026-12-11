'use client';
import { useState } from 'react';
import { useApi } from '../../components/useApi';
import Status from '../../components/Status';
import StationInput from '../../components/StationInput';
import { istDate } from '../../lib/validate';

export default function TrainsBetweenPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState(() => istDate());
  const { data, error, loading, load } = useApi();

  const submit = (e) => {
    e.preventDefault();
    load(`/api/trains-between?${new URLSearchParams({ from, to, date })}`);
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">TRAINS BETWEEN STATIONS</h1>
        <div className="page-subtitle">SEARCH BY STATION NAME OR CODE</div>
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
          <button className="btn btn-primary" disabled={loading || !from || !to || !date}>SEARCH</button>
        </form>
        <Status loading={loading} error={error} />
        {data && data.length === 0 && <div className="empty-state">No direct trains found.</div>}
        {data && data.length > 0 && (
          <div className="card table-wrap">
            <table className="data-table">
              <thead><tr><th>Train</th><th>Name</th><th>From</th><th>Departs</th><th>To</th><th>Arrives</th><th>Duration</th><th>Runs on</th></tr></thead>
              <tbody>
                {data.map((t) => (
                  <tr key={t.trainNumber}>
                    <td>{t.trainNumber}</td><td>{t.trainName}</td>
                    <td>{t.from}</td><td>{t.departure}</td><td>{t.to}</td><td>{t.arrival}</td>
                    <td>{t.duration || '—'}</td><td>{t.runDays.join(' ') || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
