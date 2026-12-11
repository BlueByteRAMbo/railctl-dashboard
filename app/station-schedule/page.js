'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useApi } from '../../components/useApi';
import Status from '../../components/Status';
import { RunDays } from '../../components/ui';
import { useUrlInit, setUrl, useRecent } from '../../components/useUrlState';

export default function SchedulePage() {
  const [trainNo, setTrainNo] = useState('');
  const [recent, addRecent] = useRecent('railctl:trains');
  const { data, error, loading, load } = useApi();

  const run = (no) => { setUrl({ trainNo: no }); addRecent(no); load(`/api/station-schedule?trainNo=${no}`); };
  useUrlInit((p) => {
    const no = (p.get('trainNo') || '').replace(/\D/g, '').slice(0, 5);
    setTrainNo(no);
    if (no.length === 5) run(no);
  });
  const submit = (e) => { e.preventDefault(); run(trainNo); };

  const last = data?.stations.length - 1;

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Train schedule</h1>
        <div className="page-subtitle">Every stop with arrival, departure and halt times.</div>
      </div>
      <div className="page-body">
        <form className="input-group" onSubmit={submit}>
          <div className="input-field">
            <label htmlFor="train">Train number</label>
            <input id="train" inputMode="numeric" value={trainNo} placeholder="e.g. 12301"
              onChange={(e) => setTrainNo(e.target.value.replace(/\D/g, '').slice(0, 5))} />
          </div>
          <button className="btn btn-primary" disabled={loading || trainNo.length !== 5}>Show schedule</button>
        </form>
        {recent.length > 0 && !data && (
          <div className="chips"><span className="card-sub">Recent:</span>
            {recent.map((no) => <button key={no} type="button" className="chip" onClick={() => { setTrainNo(no); run(no); }}>{no}</button>)}
          </div>
        )}
        <Status loading={loading} error={error} />
        {data && (
          <div>
            <div className="live-hero">
              <div>
                <div className="train-number">{data.trainNumber}</div>
                <div className="tk-trainname">{data.trainName}{data.type ? `, ${data.type.toLowerCase()}` : ''}</div>
                <div className="tk-route compact">
                  <div className="tk-stn"><div className="tk-code">{data.from.code}</div><div className="tk-name">{data.from.time}</div></div>
                  <div className="tk-line"><span>{data.travelTime || ''}</span></div>
                  <div className="tk-stn"><div className="tk-code">{data.to.code}</div><div className="tk-name">{data.to.time}</div></div>
                </div>
              </div>
              <div className="live-stats">
                <div><label>Runs on</label><RunDays days={data.runDays} /></div>
                <div><label>Stops</label>{data.stations.length}</div>
                <div><label>Distance</label>{data.stations[last]?.distance ?? '—'} km</div>
                <div className="actions">
                  <Link className="btn" href={`/live-status?trainNo=${data.trainNumber}`}>Live status</Link>
                </div>
              </div>
            </div>

            <h2 className="section-title">Route</h2>
            <div className="track-card">
              <ol className="track">
                {data.stations.map((s, i) => {
                  const newDay = i > 0 && s.day !== null && s.day !== data.stations[i - 1].day;
                  return (
                    <li key={`${s.code}-${i}`} className={`tr-row stop upcoming${i === 0 || i === last ? ' end' : ''}`}>
                      <div className="tr-time">
                        <div className="sched">{s.departure && i !== last ? s.departure : s.arrival || '—'}</div>
                        {newDay && <div className="day-tag">Day {s.day}</div>}
                      </div>
                      <div className="tr-rail"><span className="tr-dot" /></div>
                      <div className="tr-info">
                        <div className="tr-name">
                          {s.name} <span className="tr-code">{s.code}</span>
                          {s.platform && <span className="pf">PF {s.platform}</span>}
                        </div>
                        <div className="tr-sub">
                          {s.arrival && <span>Arr {s.arrival}</span>}
                          {s.departure && <span>Dep {s.departure}</span>}
                          {s.halt && i !== 0 && i !== last && <span>Halt {s.halt}</span>}
                          {s.distance !== null && <span>{s.distance} km</span>}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
