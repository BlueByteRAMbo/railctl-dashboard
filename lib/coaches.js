// Top-view coach layouts, rebuilt from the published seat maps at
// etrain.info/page/seatmap (LHB and ICF stock). A layout is a list of
// rows across the coach, read from one end to the other:
//   { a: [cells on the main side], b: [cells on the far side], group, label? }
// A cell is { n: berth/seat number, t: type }. Rows with the same group
// sit together (one bay, cabin or seat block); a gap separates groups.

const T3 = ['LB', 'MB', 'UB'];
const T2 = ['LB', 'UB'];

const cells = (from, types) => types.map((t, i) => ({ n: from + i, t }));

/** Sleeper-style bays: n bays of (half x 2) main berths + SL/SU side berths. */
function bays(n, half) {
  const B = 2 * half + 2;
  const types = half === 3 ? T3 : T2;
  const rows = [{ a: cells(1, types), b: [{ n: 2 * half + 1, t: 'SL' }], group: 0 }];
  for (let k = 0; k < n - 1; k++) {
    const base = B * k;
    const next = B * (k + 1);
    rows.push({ a: cells(base + half + 1, types), b: [{ n: base + B, t: 'SU' }], group: k + 1 });
    rows.push({ a: cells(next + 1, types), b: [{ n: next + 2 * half + 1, t: 'SL' }], group: k + 1 });
  }
  const last = B * (n - 1);
  rows.push({ a: cells(last + half + 1, types), b: [{ n: last + B, t: 'SU' }], group: n });
  return rows;
}

/** 3E: ten 3-tier bays plus one extra main row (81-83) at the far end. */
function economy() {
  const rows = bays(10, 3);
  rows.push({ a: cells(81, T3), b: [], group: 10 });
  return rows;
}

/** ICF 2A (46): eight 2-tier bays, the last one has only two side berths. */
function icf2A() {
  const rows = bays(8, 2).slice(0, -1);
  rows[rows.length - 1].b = [{ n: 45, t: 'SL' }];
  rows.push({ a: [], b: [{ n: 46, t: 'SU' }], group: 8 });
  return rows;
}

/** 1A: cabins (4 berths) and coupes (2), lettered; odd = lower, even = upper. */
function firstAc(plan) {
  const rows = [];
  let n = 1;
  for (const [letter, size] of plan) {
    for (let r = 0; r < size / 2; r++) {
      rows.push({
        a: [{ n, t: 'LB' }, { n: n + 1, t: 'UB' }],
        b: [],
        group: letter,
        label: r === 0 ? `${size === 4 ? 'Cabin' : 'Coupe'} ${letter}` : null,
      });
      n += 2;
    }
  }
  return rows;
}

/** AC Chair Car: 3 + 2 seats; first and last rows have 2 + 2. Table mid-coach. */
function chairCar(total) {
  const rows = [{ a: [{ n: 1, t: 'W' }, { n: 2, t: 'M' }], b: [{ n: 3, t: 'A' }, { n: 4, t: 'W' }], group: 0 }];
  let n = 5;
  const half = Math.ceil((total - 8) / 5 / 2);
  for (let r = 0; n + 4 <= total - 4; r++) {
    rows.push({
      a: [{ n, t: 'W' }, { n: n + 1, t: 'M' }, { n: n + 2, t: 'A' }],
      b: [{ n: n + 3, t: 'A' }, { n: n + 4, t: 'W' }],
      group: r < half ? 0 : 1,
    });
    n += 5;
  }
  rows.push({ a: [{ n, t: 'W' }, { n: n + 1, t: 'M' }], b: [{ n: n + 2, t: 'A' }, { n: n + 3, t: 'W' }], group: 1 });
  return rows;
}

/** Executive Chair Car: 2 + 2 seats. An odd last pair sits opposite the pantry. */
function executive(total) {
  const rows = [];
  for (let n = 1; n <= total; n += 4) {
    const b = n + 2 <= total ? [{ n: n + 2, t: 'A' }, { n: n + 3, t: 'W' }] : [];
    rows.push({ a: [{ n, t: 'W' }, { n: n + 1, t: 'A' }], b, group: 0, label: b.length ? null : 'Pantry opposite' });
  }
  return rows;
}

/** Second Sitting (108): blocks of 3 + 3, every other block numbered in reverse. */
function secondSitting() {
  const groups = [[0], [1, 2], [3, 4], [5, 6], [7], [8], [9, 10], [11, 12], [13, 14], [15, 16], [17]];
  const rows = [];
  groups.forEach((blocks, g) => blocks.forEach((b) => {
    const s = 6 * b + 1;
    const up = b % 2 === 0;
    rows.push({
      a: up ? cells(s, ['W', 'M', 'A']) : [{ n: s + 5, t: 'W' }, { n: s + 4, t: 'M' }, { n: s + 3, t: 'A' }],
      b: up ? [{ n: s + 3, t: 'A' }, { n: s + 4, t: 'M' }, { n: s + 5, t: 'W' }] : [{ n: s + 2, t: 'A' }, { n: s + 1, t: 'M' }, { n: s, t: 'W' }],
      group: g,
    });
  }));
  return rows;
}

const LAYOUTS = {
  SL: [
    { variant: 'LHB', total: 80, rows: () => bays(10, 3) },
    { variant: 'ICF', total: 72, rows: () => bays(9, 3) },
  ],
  '3A': [
    { variant: 'LHB', total: 72, rows: () => bays(9, 3) },
    { variant: 'ICF', total: 64, rows: () => bays(8, 3) },
  ],
  '3E': [{ variant: 'LHB', total: 83, rows: economy }],
  '2A': [
    { variant: 'LHB', total: 54, rows: () => bays(9, 2) },
    { variant: 'ICF', total: 46, rows: icf2A },
  ],
  '1A': [
    { variant: 'LHB', total: 24, rows: () => firstAc([['A', 4], ['B', 2], ['C', 4], ['D', 2], ['E', 2], ['F', 4], ['G', 2], ['H', 4]]) },
    { variant: 'ICF', total: 22, rows: () => firstAc([['A', 4], ['B', 4], ['C', 2], ['D', 2], ['E', 2], ['F', 4], ['G', 4]]) },
  ],
  CC: [{ variant: 'LHB', total: 78, rows: () => chairCar(78) }],
  EC: [
    { variant: 'LHB', total: 56, rows: () => executive(56) },
    { variant: 'ICF', total: 46, rows: () => executive(46) },
  ],
  '2S': [{ variant: 'ICF', total: 108, rows: secondSitting }],
};

export const CLASS_NAMES = {
  SL: 'Sleeper', '3A': 'AC 3 Tier', '3E': 'AC 3 Economy', '2A': 'AC 2 Tier',
  '1A': 'AC First Class', CC: 'AC Chair Car', EC: 'Executive Chair Car', '2S': 'Second Sitting',
};

export const BERTH_NAMES = {
  LB: 'Lower', MB: 'Middle', UB: 'Upper', SL: 'Side lower', SU: 'Side upper',
  W: 'Window', M: 'Middle', A: 'Aisle',
};

/** Layout variants available for a class ('3A' etc.), or []. */
export function variantsFor(cls) {
  return LAYOUTS[cls] || [];
}

/** Pick the layout: the requested variant if it fits every berth, else the first that does. */
export function layoutFor(cls, maxBerth = 0, variant) {
  const options = variantsFor(cls);
  const fits = options.filter((o) => o.total >= maxBerth);
  const chosen = fits.find((o) => o.variant === variant) || fits[0] || options[0];
  return chosen ? { ...chosen, rows: chosen.rows() } : null;
}
