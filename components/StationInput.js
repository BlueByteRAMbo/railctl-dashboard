'use client';
import { useEffect, useId, useState } from 'react';

let loading;
const loadStations = () => (loading ||= fetch('/stations.json')
  .then((r) => (r.ok ? r.json() : []))
  .catch(() => []));

export default function StationInput({ label, value, onChange }) {
  const id = useId();
  const [all, setAll] = useState([]);
  useEffect(() => { loadStations().then(setAll); }, []);

  const q = value.trim().toUpperCase();
  const matches = q.length < 2 ? [] : all
    .filter((s) => s.code.startsWith(q) || s.name.toUpperCase().includes(q))
    .sort((a, b) => (b.code === q) - (a.code === q))
    .slice(0, 8);

  return (
    <div className="input-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} list={`${id}-list`} value={value} autoComplete="off"
        placeholder="Type name or code" onChange={(e) => onChange(e.target.value)} />
      <datalist id={`${id}-list`}>
        {matches.map((s) => <option key={s.code} value={s.code}>{s.name} ({s.code})</option>)}
      </datalist>
    </div>
  );
}
