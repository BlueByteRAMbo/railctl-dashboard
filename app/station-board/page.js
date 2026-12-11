'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useApi } from '../../components/useApi';
import Status from '../../components/Status';
import StationInput from '../../components/StationInput';
import { Delay } from '../../components/ui';
import { useUrlInit, setUrl, useRecent } from '../../components/useUrlState';

export default function StationBoardPage() {
  const [code, setCode] = useState('');
  const [hours, setHours] = useState(2);
  const [filter, setFilter] = useState('');
  const [recent, addRecent] = useRecent('railctl:stations');
  const { data, error, loading, load } = useApi();

  const run = (c, h) => {
    const s = c.trim().toUpperCase();
    setUrl({ code: s, hours: String(h) }); addRecent(s);
    load(`/api/station-board?code=${encodeURIComponent(s)}&hours=${h}`);
  };
  useUrlInit((p) => {
    const c = p.get('code') || ''; const h = [2, 4, 8].includes(Number(p.get('hours'))) ? Number(p.get('hours')) : 2;
    setCode(c); setHours(h);
    if (c) run(c, h);
  });
  const submit = (e) => { e.preventDefault(); run(code, hours); };

  const q = filter.trim().toUpperCase();
  const trains = (data?.trains || []).filter((t) => !q || `${t.trainNumber} ${t.trainName} ${t.from.name} ${t.to.name} ${t.from.code} ${t.to.code}`.toUpperCase().includes(q));

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Station board</h1>
        <div className="page-subtitle">Trains arriving and leaving in the next few hours, with platforms.</div>
      </div>
      <div className="page-body">
        <form className="input-group" onSubmit={submit}>
          <StationInput label="Station" value={code} onChange={setCode} />
          <div className="input-field">
            <label htmlFor="hours">Next</label>
            <select id="hours" value={hours} onChange={(e) => setHours(Number(e.target.value))}>
              <option value={2}>2 hours</option><option value={4}>4 hours</option><option value={8}>8 hours</option>
            </select>
          </div>
          <button className="btn btn-primary" disabled={loading || !code.trim()}>{data ? 'Refresh' : 'Show board'}</button>
        </form>
        {recent.length > 0 && !data && (
          <div className="chips"><span className="card-sub">Recent:</span>
            {recent.map((s) => <button key={s} type="button" className="chip" onClick={() => { setCode(s); run(s, hours); }}>{s}</button>)}
          </div>
        )}
        <Status loading={loading} error={error} />
        {data && (
          <div>
            {data.summary && <div className="card-sub" style={{ marginBottom: 12 }}>{data.summary}</div>}
            {data.trains.length > 4 && (
              <div className="input-field" style={{ marginBottom: 16 }}>
                <label htmlFor="filter">Filter</label>
                <input id="filter" value={filter} placeholder="Train, number or city" onChange={(e) => setFilter(e.target.value)} />
              </div>
            )}
            {trains.length === 0 && <div className="empty-state">No trains in this window.</div>}
            <div className="board">
              {trains.map((t, i) => (
                <div key={`${t.trainNumber}-${i}`} className={`board-row${t.cancelled ? ' cancelled' : ''}`}>
                  <div className="board-pf"><small>PF</small>{t.platform || '—'}</div>
                  <div className="board-main">
                    <div className="tr-name">
                      <Link href={`/live-status?trainNo=${t.trainNumber}`} className="train-link">{t.trainNumber}</Link>
                      {' '}{t.trainName}
                      {t.type && <span className="tr-code">{t.type}</span>}
                      {t.cancelled && <span className="pill k-wl">Cancelled</span>}
                    </div>
                    <div className="tr-sub"><span>{t.from.name || t.from.code} → {t.to.name || t.to.code}</span>{t.classes && <span>{t.classes}</span>}</div>
                  </div>
                  <div className="board-time">
                    <label>Arrives</label><b>{t.arrival.actual || t.arrival.scheduled || '—'}</b>
                    {t.arrival.actual && t.arrival.scheduled && t.arrival.actual !== t.arrival.scheduled && <s>{t.arrival.scheduled}</s>}
                    <Delay min={t.arrival.delay} />
                  </div>
                  <div className="board-time">
                    <label>Departs</label><b>{t.departure.actual || t.departure.scheduled || '—'}</b>
                    {t.departure.actual && t.departure.scheduled && t.departure.actual !== t.departure.scheduled && <s>{t.departure.scheduled}</s>}
                    <Delay min={t.departure.delay} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
