// Offline place search over the bundled GeoNames city list.

export interface PlaceHit {
  name: string;
  admin: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  zone: string;
  population: number;
}

interface CityFile {
  countries: Record<string, string>;
  admins: string[];
  zones: string[];
  rows: [string, number, string, number, number, number, number][];
}

interface Index {
  file: CityFile;
  keys: string[]; // normalised names, parallel to rows
}

let loading: Promise<Index> | null = null;

export function normalise(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
}

export function loadPlaces(): Promise<Index> {
  if (!loading) {
    loading = fetch(`${import.meta.env.BASE_URL}data/cities.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`cities.json: ${r.status}`);
        return r.json() as Promise<CityFile>;
      })
      .then((file) => ({ file, keys: file.rows.map((r) => normalise(r[0])) }))
      .catch((e) => {
        loading = null;
        throw e;
      });
  }
  return loading;
}

/** Prefix matches first (by population), then word-start and substring matches. */
export async function searchPlaces(query: string, limit = 12): Promise<PlaceHit[]> {
  const q = normalise(query);
  if (q.length < 2) return [];
  const { file, keys } = await loadPlaces();
  const prefix: number[] = [];
  const inner: number[] = [];
  for (let i = 0; i < keys.length && prefix.length < limit; i++) {
    const k = keys[i];
    if (k.startsWith(q)) prefix.push(i);
    else if (inner.length < limit && (k.includes(' ' + q) || (q.length >= 4 && k.includes(q)))) inner.push(i);
  }
  return [...prefix, ...inner].slice(0, limit).map((i) => {
    const r = file.rows[i];
    return {
      name: r[0],
      admin: file.admins[r[1]],
      countryCode: r[2],
      country: file.countries[r[2]] ?? r[2],
      latitude: r[3],
      longitude: r[4],
      zone: file.zones[r[5]],
      population: r[6],
    };
  });
}
