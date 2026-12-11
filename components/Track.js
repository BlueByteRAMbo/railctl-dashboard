'use client';
import { useEffect, useRef, useState } from 'react';
import { Delay } from './ui';

// '16:50 11-Dec' -> time on top, date below.
const t = (x) => {
  if (!x) return '—';
  const [hm, date] = String(x).split(' ');
  return date ? <>{hm}<small>{date}</small></> : hm;
};

/** Vertical track: every stop and every station passed through, with the train marker. */
export default function Track({ points }) {
  const [showAll, setShowAll] = useState(true);
  const here = useRef(null);

  let cur = points.findIndex((p) => p.state === 'current');
  if (cur < 0) cur = points.map((p) => p.state).lastIndexOf('passed');
  const passCount = points.filter((p) => p.type === 'pass').length;

  // Instant scroll: a smooth scroll over hundreds of rows gets cut short.
  const jump = () => here.current?.scrollIntoView({ block: 'center' });
  useEffect(() => { const id = setTimeout(jump, 300); return () => clearTimeout(id); }, [points]);

  // Build the visible list; hidden in-between stations collapse into one line.
  const rows = [];
  let hidden = [];
  points.forEach((p, i) => {
    if (!showAll && p.type === 'pass' && i !== cur) { hidden.push(i); return; }
    if (hidden.length) { rows.push({ fold: hidden }); hidden = []; }
    rows.push({ i, p });
  });
  if (hidden.length) rows.push({ fold: hidden });

  return (
    <div className="track-card">
      <div className="track-tools">
        <button type="button" className="btn" onClick={jump}>🚆 JUMP TO TRAIN</button>
        {passCount > 0 && (
          <label className="switch">
            <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
            Show {passCount} stations without a stop
          </label>
        )}
      </div>
      <ol className="track">
        {rows.map((r, k) => {
          if (r.fold) {
            const done = r.fold[r.fold.length - 1] <= cur;
            return (
              <li key={`f${k}`} className={`tr-row fold ${done ? 'passed' : 'upcoming'}`}>
                <div className="tr-time" />
                <div className="tr-rail"><span className="tr-dot" /></div>
                <button type="button" className="tr-fold" onClick={() => setShowAll(true)}>
                  ··· {r.fold.length} station{r.fold.length > 1 ? 's' : ''} without a stop
                </button>
              </li>
            );
          }
          const { p, i } = r;
          const state = i < cur ? 'passed' : i === cur ? 'current' : 'upcoming';
          const delay = p.departure.delay ?? p.arrival.delay;
          return (
            <li key={`${p.code}-${i}`} ref={i === cur ? here : null}
              className={`tr-row ${p.type} ${state}`}>
              <div className="tr-time">
                {p.type === 'stop' ? (
                  <>
                    <div className="sched">{t(p.arrival.scheduled === 'SRC' ? p.departure.scheduled : p.arrival.scheduled)}</div>
                    {(p.arrival.actual || p.departure.actual) && (
                      <div className="act">{t(p.arrival.actual === 'SRC' ? p.departure.actual : p.arrival.actual)}</div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="sched dim">{t(p.arrival.scheduled || p.departure.scheduled)}</div>
                    {(p.arrival.actual || p.departure.actual) && <div className="act">{t(p.arrival.actual || p.departure.actual)}</div>}
                  </>
                )}
              </div>
              <div className="tr-rail">
                <span className="tr-dot" />
                {i === cur && <span className="tr-train" aria-label="Train is here">🚆</span>}
              </div>
              <div className="tr-info">
                <div className="tr-name">
                  {p.name} <span className="tr-code">{p.code}</span>
                  {p.type === 'stop' && p.platform && <span className="pf">PF {p.platform}</span>}
                  {p.type === 'stop' && <Delay min={delay} />}
                  {i === cur && <span className="pill k-cnf">TRAIN HERE</span>}
                </div>
                {p.type === 'stop' ? (
                  <div className="tr-sub">
                    {p.arrival.scheduled && p.arrival.scheduled !== 'SRC' && <span>Arr {p.arrival.scheduled}{p.arrival.actual ? `${state === 'upcoming' ? ' · expected ' : ' → '}${p.arrival.actual}` : ''}</span>}
                    {p.departure.scheduled && p.departure.scheduled !== 'DSTN' && <span>Dep {p.departure.scheduled}{p.departure.actual ? `${state === 'upcoming' ? ' · expected ' : ' → '}${p.departure.actual}` : ''}</span>}
                    {p.km !== null && <span>{p.km} km</span>}
                  </div>
                ) : p.km !== null && <div className="tr-sub"><span>{p.km} km · passes without stopping</span></div>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
