'use client';
import { useState } from 'react';
import { useApi } from '../../components/useApi';
import Status from '../../components/Status';

const station = (s) => (s ? `${s.name} (${s.code})` : '—');

export default function PnrPage() {
  const [pnr, setPnr] = useState('');
  const { data, error, loading, load } = useApi();

  const submit = (e) => {
    e.preventDefault();
    load('/api/pnr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pnr }),
    });
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">PNR STATUS</h1>
        <div className="page-subtitle">YOUR PNR IS SENT TO A THIRD-PARTY DATA PROVIDER (RAILKIT)</div>
      </div>
      <div className="page-body">
        <form className="input-group" onSubmit={submit}>
          <div className="input-field">
            <label htmlFor="pnr">PNR (10 digits)</label>
            <input id="pnr" inputMode="numeric" value={pnr}
              onChange={(e) => setPnr(e.target.value.replace(/\D/g, '').slice(0, 10))} />
          </div>
          <button className="btn btn-primary" disabled={loading || pnr.length !== 10}>CHECK</button>
        </form>
        <Status loading={loading} error={error} />
        {data && (
          <>
            <div className="section-title">{data.trainNumber} {data.trainName}</div>
            <div className="grid-3" style={{ marginBottom: 16 }}>
              {[['Date', data.date], ['Class / Quota', `${data.travelClass || '—'} / ${data.quota || '—'}`],
                ['Chart', data.chart], ['From', station(data.from)], ['To', station(data.to)],
                ['Boarding', station(data.boarding)]].map(([label, value]) => (
                <div className="pnr-field" key={label}>
                  <div className="pnr-field-label">{label}</div>
                  <div className="pnr-field-value">{value || '—'}</div>
                </div>
              ))}
            </div>
            <div className="card table-wrap">
              <table className="data-table">
                <thead><tr><th>Passenger</th><th>At booking</th><th>Now</th></tr></thead>
                <tbody>
                  {data.passengers.map((p, i) => (
                    <tr key={i}><td>{i + 1}</td><td>{p.booking || '—'}</td><td>{p.current || '—'}</td></tr>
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
