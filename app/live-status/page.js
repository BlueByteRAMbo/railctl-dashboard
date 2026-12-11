'use client';
import { useState } from 'react';
import { useApi } from '../../components/useApi';
import Status from '../../components/Status';
import Track from '../../components/Track';
import Rake from '../../components/Rake';
import { Delay } from '../../components/ui';
import { useUrlInit, setUrl, useRecent } from '../../components/useUrlState';
import { istDate } from '../../lib/validate';

export default function LiveStatusPage() {
  const [trainNo, setTrainNo] = useState('');
  const [date, setDate] = useState(() => istDate());
  const [recent, addRecent] = useRecent('railctl:trains');
  const { data, error, loading, load } = useApi();

  const run = (no, d) => {
    setUrl({ trainNo: no, date: d });
    addRecent(no);
    load(`/api/live-status?trainNo=${no}&date=${d}`);
  };
  useUrlInit((p) => {
    const no = (p.get('trainNo') || '').replace(/\D/g, '').slice(0, 5);
    const d = p.get('date') || istDate();
    setTrainNo(no); setDate(d);
    if (no.length === 5) run(no, d);
  });

  const submit = (e) => { e.preventDefault(); run(trainNo, date); };

  const stops = data?.points.filter((p) => p.type === 'stop') || [];
  let cur = data ? data.points.findIndex((p) => p.state === 'current') : -1;
  if (data && cur < 0) cur = data.points.map((p) => p.state).lastIndexOf('passed');
  const lastStopReached = data?.points.slice(0, cur + 1).filter((p) => p.type === 'stop').at(-1);
  const nextStop = data?.points.slice(cur + 1).find((p) => p.type === 'stop');
  const nowDelay = lastStopReached ? (lastStopReached.departure.delay ?? lastStopReached.arrival.delay) : null;
  const pct = data?.progress.percent;

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Live train status</h1>
        <div className="page-subtitle">See where a train is now, station by station. Press Refresh for newer data.</div>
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
          <button className="btn btn-primary" disabled={loading || trainNo.length !== 5}>{data ? 'Refresh' : 'Track train'}</button>
        </form>
        {recent.length > 0 && !data && (
          <div className="chips"><span className="card-sub">Recent:</span>
            {recent.map((no) => <button key={no} type="button" className="chip" onClick={() => { setTrainNo(no); run(no, date); }}>{no}</button>)}
          </div>
        )}
        <Status loading={loading} error={error} />
        {data && (
          <div>
            <div className="live-hero">
              <div>
                <div className="train-number">{data.trainNumber}</div>
                <div className="tk-trainname">{data.trainName}</div>
                <div className="live-note">{data.note || 'No status message'}</div>
                <div className="card-sub">Updated {data.lastUpdate || 'at an unknown time'}{data.date ? `. Started ${data.date}.` : ''}</div>
              </div>
              <div className="live-stats">
                <div><label>Running</label><Delay min={nowDelay} />{nowDelay === null && '—'}</div>
                <div><label>Next stop</label>{nextStop ? `${nextStop.name}` : (data.progress.status === 'completed' ? 'Reached' : '—')}
                  {nextStop?.arrival.scheduled && <span className="card-sub"> at {nextStop.arrival.scheduled}</span>}</div>
                <div><label>Covered</label>{data.progress.km ?? '—'}{data.totalKm ? ` / ${data.totalKm} km` : ' km'}</div>
                <div><label>Avg speed</label>{data.avgSpeed ? `${Math.round(data.avgSpeed)} km/h` : '—'}</div>
              </div>
            </div>

            {pct !== null && (
              <div className="journey">
                <div className="journey-bar"><div className="journey-fill" style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}><span aria-hidden="true" /></div></div>
                <div className="journey-ends">
                  <span>{stops[0]?.name}</span><span>{Math.round(pct)}%</span><span>{stops.at(-1)?.name}</span>
                </div>
              </div>
            )}

            {data.coaches.length > 0 && (
              <>
                <h2 className="section-title">Coach order</h2>
                <Rake coaches={data.coaches} />
              </>
            )}

            <h2 className="section-title">Route</h2>
            <Track points={data.points} />
          </div>
        )}
      </div>
    </>
  );
}
