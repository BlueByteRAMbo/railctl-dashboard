export const isTrainNo = (v) => /^\d{5}$/.test(v || '');
export const isStationCode = (v) => /^[A-Z]{1,5}$/.test(v || '');
export const isPnr = (v) => /^\d{10}$/.test(v || '');

/** 'YYYY-MM-DD' -> 'DD-MM-YYYY', or null if it is not a real date. */
export function toDmy(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return null;
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso) return null;
  return iso.split('-').reverse().join('-');
}

/** Today's date in India (YYYY-MM-DD), shifted by offsetDays. */
export function istDate(offsetDays = 0) {
  const t = Date.now() + offsetDays * 86400000;
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(t);
}
