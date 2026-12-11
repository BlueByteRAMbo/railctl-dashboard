import { statusKind, delayInfo } from '../lib/status';

export function StatusPill({ status, kind }) {
  const k = kind || statusKind(status);
  return <span className={`pill k-${k}`}>{status || '—'}</span>;
}

export function Delay({ min }) {
  const d = delayInfo(min);
  return d ? <span className={`pill k-${d.kind}`}>{d.text}</span> : null;
}

const WEEK = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
/** Seven day dots; `highlight` is a day name such as 'SAT'. */
export function RunDays({ days = [], highlight }) {
  if (!days.length) return <span className="card-sub">Days not available</span>;
  return (
    <span className="days" aria-label={`Runs on ${days.join(', ')}`}>
      {WEEK.map((d) => (
        <span key={d} className={`day${days.includes(d) ? ' on' : ''}${d === highlight ? ' hi' : ''}`}>{d[0]}</span>
      ))}
    </span>
  );
}

/** Day name of a YYYY-MM-DD date, e.g. 'SAT'. */
export function weekday(iso) {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][d];
}
