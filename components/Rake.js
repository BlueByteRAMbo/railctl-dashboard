// Coach order of a train (engine first), coloured by class.
const CLASS_OF = [
  [/^(ENG|LOCO|L)$/i, 'eng'], [/^H/i, '1a'], [/^HA/i, '1a'], [/^A/i, '2a'], [/^B/i, '3a'], [/^M/i, '3e'],
  [/^S\d/i, 'sl'], [/^C\d/i, 'cc'], [/^E\d/i, 'ec'], [/^D\d/i, '2s'], [/^(GS|GEN|UR|G\d)/i, 'gen'],
  [/^(PC|PANTRY)/i, 'pc'], [/^(SLR|EOG|LPR|PWR|SLRD|LSLRD)/i, 'pwr'],
];
const kindOf = (number) => (CLASS_OF.find(([re]) => re.test(number || '')) || [null, 'other'])[1];

export default function Rake({ coaches, highlight }) {
  if (!coaches?.length) return null;
  return (
    <div className="rake-scroll">
      <div className="rake">
        {coaches.map((c, i) => (
          <div key={`${c.number}-${i}`} className={`rake-coach r-${kindOf(c.number)}${c.number === highlight ? ' hl' : ''}`}
            title={`${c.number}${c.cls && c.cls !== c.number ? `, ${c.cls}` : ''}, position ${c.position ?? i}`}>
            {c.number}
          </div>
        ))}
      </div>
      <div className="card-sub">Engine on the left. Coach order can change on the way; check the platform display.</div>
    </div>
  );
}
