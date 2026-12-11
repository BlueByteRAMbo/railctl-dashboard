'use client';
import { useEffect, useRef, useState } from 'react';
import { layoutFor, variantsFor, BERTH_NAMES, CLASS_NAMES } from '../lib/coaches';

/**
 * Top view of one coach. `seats` = [{ berth, kind, tag, title }] are highlighted.
 * Rows run along the coach; the main berths sit above the aisle, side berths below.
 */
export default function CoachMap({ cls, coach, seats = [] }) {
  const maxBerth = Math.max(0, ...seats.map((s) => s.berth || 0));
  const options = variantsFor(cls).filter((o) => o.total >= maxBerth);
  const [variant, setVariant] = useState(options[0]?.variant);
  const layout = layoutFor(cls, maxBerth, variant);
  const scroller = useRef(null);

  const byBerth = new Map(seats.map((s) => [s.berth, s]));

  useEffect(() => {
    const el = scroller.current?.querySelector('.berth.hl');
    if (el && scroller.current) {
      const box = scroller.current;
      const x = el.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft;
      box.scrollTo({ left: x - box.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
    }
  }, [variant, coach, maxBerth]);

  if (!layout) {
    return <div className="card card-sub">No seat map for class {cls || 'unknown'} yet.</div>;
  }

  // Berths where RailKit's berth type disagrees with this layout.
  const typeOf = new Map(layout.rows.flatMap((r) => [...r.a, ...r.b]).map((c) => [c.n, c.t]));
  const mismatches = seats.filter((s) => s.code && typeOf.get(s.berth) && BERTH_NAMES[s.code] && s.code !== typeOf.get(s.berth));

  // Split rows into groups (bays / cabins / seat blocks).
  const groups = [];
  layout.rows.forEach((r) => {
    const last = groups[groups.length - 1];
    if (last && last.id === r.group) last.rows.push(r);
    else groups.push({ id: r.group, rows: [r] });
  });

  const isSeat = ['CC', 'EC', '2S'].includes(cls);
  const isCabin = cls === '1A';

  const cell = (c) => {
    if (!c) return null;
    const s = byBerth.get(c.n);
    return (
      <div key={c.n} className={`berth t-${c.t}${s ? ` hl k-${s.kind}` : ''}`}
        title={`${coach ? `${coach} · ` : ''}${c.n} · ${BERTH_NAMES[c.t] || c.t}${s ? ` · ${s.title}` : ''}`}>
        <span className="berth-n">{c.n}</span>
        <span className="berth-t">{c.t}</span>
        {s && <span className="berth-tag">{s.tag}</span>}
      </div>
    );
  };

  return (
    <div className="coach-wrap">
      <div className="coach-head">
        <div>
          <span className="coach-code">{coach || '—'}</span>
          <span className="card-sub"> {CLASS_NAMES[cls] || cls} · {layout.variant} coach · {layout.total} {isSeat ? 'seats' : 'berths'}</span>
        </div>
        {options.length > 1 && (
          <div className="seg" role="group" aria-label="Coach build">
            {options.map((o) => (
              <button key={o.variant} type="button" className={o.variant === layout.variant ? 'on' : ''}
                onClick={() => setVariant(o.variant)}>{o.variant} · {o.total}</button>
            ))}
          </div>
        )}
      </div>

      <div className="coach-scroll" ref={scroller}>
        <div className={`coach ${isSeat ? 'coach-seat' : ''} ${isCabin ? 'coach-cabin' : ''}`}>
          <div className="coach-end"><span>WC</span><span>DOOR</span><span>WC</span></div>
          {groups.map((g) => (
            <div key={g.id} className="bay">
              {isCabin && <div className="bay-label">{g.rows[0].label}</div>}
              <div className="bay-main">
                {g.rows.map((r, i) => <div key={i} className="col">{r.a.map(cell)}</div>)}
              </div>
              <div className="aisle" />
              <div className="bay-side">
                {g.rows.map((r, i) => (
                  <div key={i} className="col">
                    {r.b.length ? r.b.map(cell) : (r.label && !isCabin ? <div className="berth ghost">{r.label}</div> : null)}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="coach-end"><span>WC</span><span>DOOR</span><span>WC</span></div>
        </div>
      </div>
      {mismatches.map((s) => (
        <div key={s.berth} className="note" style={{ margin: '8px 0 0' }}>
          The ticket lists berth {s.berth} as {BERTH_NAMES[s.code].toLowerCase()}, but this layout shows it as {BERTH_NAMES[typeOf.get(s.berth)].toLowerCase()}. Try the other coach build, or trust the ticket.
        </div>
      ))}
      <div className="coach-legend card-sub">
        {isSeat ? 'W window · M middle · A aisle' : 'LB lower · MB middle · UB upper · SL side lower · SU side upper'}
        {' · '}Layout from published Indian Railways seat maps; pick LHB or ICF if your coach looks different.
      </div>
    </div>
  );
}
