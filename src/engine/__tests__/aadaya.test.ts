import { describe, expect, it } from 'vitest';
import { aadayaVyaya, teluguYearAt, ugadiOf } from '../aadaya';
import { SAMVATSARAS } from '../calendar';
import { localMidnightJd } from '../time';
import type { PlanetId } from '../constants';

const IST = { kind: 'iana', name: 'Asia/Kolkata' } as const;
const HYD = { latitude: 17.384, longitude: 78.456, zone: IST };

const row = (raja: PlanetId) =>
  Array.from({ length: 12 }, (_, r) => {
    const a = aadayaVyaya(r, raja);
    return [a.aadayam, a.vyayam, a.rajapujyam, a.avamanam];
  });

describe('Aadayam / Vyayam / Rajapujyam / Avamanam', () => {
  it('Plavanga 2027–28 (Raja Mercury) matches the published table', () => {
    expect(row('Me')).toEqual([
      [5, 5, 3, 1],
      [14, 11, 6, 1],
      [2, 11, 2, 4],
      [11, 8, 5, 4],
      [14, 2, 1, 7],
      [2, 11, 4, 7],
      [14, 11, 7, 7],
      [5, 5, 3, 3],
      [8, 11, 6, 3],
      [11, 5, 2, 6],
      [11, 5, 5, 6],
      [8, 11, 1, 2],
    ]);
  });

  it('Krodhi 2024–25 (Raja Mars) matches the published table', () => {
    const r = row('Ma');
    expect(r.map((x) => x[0])).toEqual([8, 2, 5, 14, 2, 5, 2, 8, 11, 14, 14, 11]);
    expect(r.map((x) => x[1])).toEqual([14, 8, 5, 2, 14, 5, 8, 14, 5, 14, 14, 5]);
    expect(r.map((x) => x[2])).toEqual([4, 7, 3, 6, 2, 5, 1, 4, 7, 3, 6, 2]);
    expect(r.map((x) => x[3])).toEqual([3, 3, 6, 6, 2, 2, 5, 5, 5, 1, 1, 4]);
  });

  it('Viswavasu 2025–26 (Raja Sun) matches the published table', () => {
    const r = row('Su');
    expect(r.map((x) => x[0])).toEqual([2, 11, 14, 8, 11, 14, 11, 2, 5, 8, 8, 5]);
    expect(r.map((x) => x[1])).toEqual([14, 5, 2, 2, 11, 2, 5, 14, 5, 14, 14, 5]);
    expect(r.map((x) => x[2])).toEqual([5, 1, 4, 7, 3, 6, 2, 5, 1, 4, 7, 3]);
    // One published table gives Karkataka 6 and Kumbha 1 here: it skips the "remainder 0 → 7, quotient − 1"
    // step for Rajapujyam. The other tables (Krodhi, Plavanga) apply it, so we do too.
    expect(r.map((x) => x[3])).toEqual([7, 3, 3, 3, 6, 6, 2, 2, 5, 5, 5, 1]);
  });
});

describe('Ugadi and the Raja of the year', () => {
  const cases: [number, [number, number], PlanetId, string][] = [
    [2024, [4, 9], 'Ma', 'Krodhi'],
    [2025, [3, 30], 'Su', 'Vishvavasu'],
    [2026, [3, 19], 'Ju', 'Parabhava'],
    [2027, [4, 7], 'Me', 'Plavanga'],
  ];
  for (const [y, [m, d], raja, name] of cases) {
    it(`${name} begins ${y}-${m}-${d} with Raja ${raja}`, () => {
      const u = ugadiOf(y, HYD, 'lahiri', 'upper-limb');
      expect(u.ugadi).toEqual({ year: y, month: m, day: d });
      expect(u.raja).toBe(raja);
      expect(SAMVATSARAS[u.samvatsara].en).toMatch(new RegExp(name.slice(0, 5), 'i'));
    });
  }

  it('a date in January belongs to the previous Telugu year', () => {
    const jd = localMidnightJd(2027, 1, 15, IST);
    expect(teluguYearAt(jd, HYD, 'lahiri', 'upper-limb').startYear).toBe(2026);
  });
});
