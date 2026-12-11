// Booking status -> colour group used across the app.
export function statusKind(status) {
  const s = String(status || '').toUpperCase();
  if (!s) return 'none';
  if (s.startsWith('CNF') || s === 'CONFIRMED') return 'cnf';
  if (s.startsWith('RAC')) return 'rac';
  if (s.includes('WL') || s.startsWith('WAIT')) return 'wl';
  if (s.startsWith('CAN')) return 'can';
  return 'other';
}

export const STATUS_LABEL = {
  cnf: 'Confirmed', rac: 'RAC (shared berth)', wl: 'Waiting list', can: 'Cancelled', other: 'Other', none: 'Unknown',
};

/** Availability text such as 'AVAILABLE-0123', 'RAC 12', 'GNWL45/WL20', 'REGRET'. */
export function availabilityKind(text) {
  const s = String(text || '').toUpperCase();
  if (s.startsWith('AVAIL') || s.startsWith('CURR_AVBL')) return 'cnf';
  if (s.includes('RAC')) return 'rac';
  if (s.includes('WL')) return 'wl';
  if (s.includes('REGRET') || s.includes('NOT AVAIL') || s.includes('CANCEL')) return 'can';
  return 'other';
}

/** Delay in minutes -> 'On time' / '+12m' / '+1h 05m' and a colour group. */
export function delayInfo(min) {
  if (min === null || min === undefined) return null;
  if (min <= 0) return { text: min < 0 ? `${-min}m early` : 'On time', kind: 'cnf' };
  const text = min >= 60 ? `+${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}m` : `+${min}m`;
  return { text, kind: min <= 15 ? 'rac' : 'wl' };
}
