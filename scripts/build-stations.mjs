// Builds public/stations.json from DataMeet (CC0) plus your corrections.
// Run: node scripts/build-stations.mjs
import { writeFile, mkdir, readFile } from 'node:fs/promises';

const SOURCE = 'https://raw.githubusercontent.com/datameet/railways/master/stations.json';
const res = await fetch(SOURCE);
if (!res.ok) throw new Error(`Download failed: ${res.status}`);
const { features } = await res.json();

const stations = new Map();
for (const { properties: p } of features) {
  if (p.code && p.name) stations.set(p.code.toUpperCase(), p.name);
}
const overrides = JSON.parse(await readFile(new URL('./station-overrides.json', import.meta.url)));
for (const [code, name] of Object.entries(overrides)) stations.set(code, name);

const list = [...stations].map(([code, name]) => ({ code, name }))
  .sort((a, b) => a.name.localeCompare(b.name));
await mkdir('public', { recursive: true });
await writeFile('public/stations.json', JSON.stringify(list));
console.log(`Wrote ${list.length} stations`);
