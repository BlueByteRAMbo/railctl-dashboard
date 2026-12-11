'use client';
import { useState } from 'react';
import { useApi } from '../../components/useApi';
import Status from '../../components/Status';

export default function SchedulePage() {
  const [trainNo, setTrainNo] = useState('');
  const { data, error, loading, load } = useApi();

  const submit = (e) => {
    e.preventDefault();
    load(`/api/station-schedule?trainNo=${trainNo}`);
  };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">TRAIN SCHEDULE</h1>
        <div className="page-subtitle">FULL ROUTE TIMETABLE</div>
      </div>
      <div className="page-body">
        <form className="input-group" onSubmit={submit}>
          <div className="input-field">
            <label htmlFor="train">Train number</label>
            <input id="train" inputMode="numeric" value={trainNo} placeholder="e.g. 12301"
              onChange={(e) => setTrainNo(e.target.value.replace(/\D/g, '').slice(0, 5))} />
          </div>
          <button className="btn btn-primary" disabled={loading || trainNo.length !== 5}>GET SCHEDULE</button>
        </form>
        <Status loading={loading} error={error} />
        {data && (
          <>
            <div className="section-title">{data.trainNumber} {data.trainName}</div>
            <p className="card-sub">Runs on: {data.runDays.join(', ') || 'Not available'}</p>
            <div className="card table-wrap">
              <table className="data-table">
                <thead><tr><th>Day</th><th>Station</th><th>Code</th><th>Arrives</th><th>Departs</th><th>Halt</th><th>Km</th><th>PF</th></tr></thead>
                <tbody>
                  {data.stations.map((s, i) => (
                    <tr key={`${s.code}-${i}`}>
                      <td>{s.day ?? '—'}</td><td>{s.name}</td><td>{s.code}</td>
                      <td>{s.arrival || '—'}</td><td>{s.departure || '—'}</td>
                      <td>{s.halt || '—'}</td><td>{s.distance ?? '—'}</td><td>{s.platform || '—'}</td>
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
