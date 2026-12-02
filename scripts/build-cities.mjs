// Build the offline city list (public/data/cities.json) from GeoNames dumps.
//
// Usage: node scripts/build-cities.mjs <dir-with-geonames-files>
// The directory must contain cities1000.txt, admin1CodesASCII.txt and countryInfo.txt
// from https://download.geonames.org/export/dump/ (CC BY 4.0, credit GeoNames).
//
// Kept: every place worldwide with population ≥ 15,000, plus every place with
// population ≥ 1,000 in South Asia, where most birth places will be.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = process.argv[2];
if (!dir) {
  console.error('usage: node scripts/build-cities.mjs <geonames-dir>');
  process.exit(1);
}

const SOUTH_ASIA = new Set(['IN', 'NP', 'LK', 'BD', 'PK', 'BT', 'MV']);
const WORLD_MIN_POP = 15000;

const lines = (f) => readFileSync(join(dir, f), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));

const countries = new Map(lines('countryInfo.txt').map((l) => { const c = l.split('\t'); return [c[0], c[4]]; }));
const admin1 = new Map(lines('admin1CodesASCII.txt').map((l) => { const c = l.split('\t'); return [c[0], c[1]]; }));

const tzList = [];
const tzIndex = new Map();
const adminList = [];
const adminIndex = new Map();
const intern = (list, index, v) => {
  if (!index.has(v)) { index.set(v, list.length); list.push(v); }
  return index.get(v);
};

const rows = [];
for (const l of lines('cities1000.txt')) {
  const c = l.split('\t');
  const [name, lat, lon, cc, a1, pop, tz] = [c[1], +c[4], +c[5], c[8], c[10], +c[14], c[17]];
  if (!tz) continue;
  if (pop < WORLD_MIN_POP && !(SOUTH_ASIA.has(cc) && pop >= 1000)) continue;
  const adminName = admin1.get(`${cc}.${a1}`) ?? '';
  rows.push([
    name,
    intern(adminList, adminIndex, adminName),
    cc,
    Math.round(lat * 1000) / 1000,
    Math.round(lon * 1000) / 1000,
    intern(tzList, tzIndex, tz),
    pop,
  ]);
}
rows.sort((a, b) => b[6] - a[6]);

const usedCountries = Object.fromEntries([...new Set(rows.map((r) => r[2]))].sort().map((cc) => [cc, countries.get(cc) ?? cc]));

const out = {
  source: 'GeoNames (https://www.geonames.org), CC BY 4.0',
  fields: ['name', 'adminIndex', 'country', 'lat', 'lon', 'tzIndex', 'population'],
  countries: usedCountries,
  admins: adminList,
  zones: tzList,
  rows,
};

const here = dirname(fileURLToPath(import.meta.url));
const dest = join(here, '..', 'public', 'data', 'cities.json');
mkdirSync(dirname(dest), { recursive: true });
writeFileSync(dest, JSON.stringify(out));
console.log(`wrote ${rows.length} places, ${tzList.length} zones → ${dest}`);
