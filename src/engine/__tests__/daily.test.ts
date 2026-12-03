import { describe, expect, it } from 'vitest';
import { computeDaily, monthSummary } from '../daily';
import { samvatsaraOf } from '../calendar';
import { localToUtcMs, utcMsToJd } from '../time';

// Reference values: Drik Panchang, Hyderabad (geoname 1269843), read on 2 Dec 2026.
const IST = { kind: 'iana', name: 'Asia/Kolkata' } as const;
const HYD = { latitude: 17.384, longitude: 78.456, zone: IST };
const OPTS = { ayanamsa: 'lahiri', sunrise: 'upper-limb' } as const;
const at = (y: number, mo: number, d: number, h: number, mi: number) =>
  utcMsToJd(localToUtcMs({ year: y, month: mo, day: d, hour: h, minute: mi, second: 0 }, IST));
// Tolerance 2 min: Drik shows whole minutes and its Sun differs from Swiss Ephemeris by about half an arcminute, moving tithi ends by ~1 min.
const near = (jd: number, ref: number, minutes = 2) => expect(Math.abs(jd - ref) * 1440).toBeLessThanOrEqual(minutes);

describe('daily panchangam vs Drik Panchang: Wed 2 Dec 2026, Hyderabad', () => {
  const p = computeDaily({ year: 2026, month: 12, day: 2 }, HYD, OPTS);

  it('calendar', () => {
    expect(p.vara).toBe(3);
    expect(p.masa).toEqual({ index: 7, adhika: false }); // Kartika (amanta)
    expect(p.paksha).toBe(1);
    expect(p.shaka).toBe(1948);
    expect(p.samvatsara).toBe(39); // Parabhava
    expect(p.ritu).toBe(3); // Sharad (Vedic ritu)
    expect(p.ayana).toBe(1); // Dakshinayana
  });

  it('sun and moon', () => {
    near(p.sunrise, at(2026, 12, 2, 6, 31));
    near(p.sunset, at(2026, 12, 2, 17, 40));
    near(p.moonrise!, at(2026, 12, 3, 1, 32));
    near(p.moonset!, at(2026, 12, 2, 12, 59));
  });

  it('five limbs', () => {
    expect(p.tithis[0].index).toBe(23); // Krishna Navami
    near(p.tithis[0].end, at(2026, 12, 2, 22, 51));
    expect(p.nakshatras[0].index).toBe(10); // Purva Phalguni
    near(p.nakshatras[0].end, at(2026, 12, 2, 8, 55));
    expect(p.yogas[0].index).toBe(0); // Vishkambha
    near(p.yogas[0].end, at(2026, 12, 2, 10, 32));
    expect(p.karanas.map((k) => k.karana).slice(0, 3)).toEqual([3, 4, 5]); // Taitila, Garaja, Vanija
    near(p.karanas[0].end, at(2026, 12, 2, 10, 58));
    expect(p.moonSigns[0].index).toBe(4); // Leo
    near(p.moonSigns[0].end, at(2026, 12, 2, 14, 59));
  });

  it('muhurta timings', () => {
    near(p.rahuKalam.start, at(2026, 12, 2, 12, 6));
    near(p.rahuKalam.end, at(2026, 12, 2, 13, 29));
    near(p.yamagandam.start, at(2026, 12, 2, 7, 54));
    near(p.gulikaKalam.start, at(2026, 12, 2, 10, 42));
    expect(p.abhijit).toBeNull(); // Wednesday
    near(p.brahmaMuhurta.start, at(2026, 12, 2, 4, 48));
    expect(p.durmuhurtam).toHaveLength(1);
    near(p.durmuhurtam[0].start, at(2026, 12, 2, 11, 43));
    expect(p.varjyam).toHaveLength(1);
    near(p.varjyam[0].start, at(2026, 12, 2, 16, 15));
    near(p.varjyam[0].end, at(2026, 12, 2, 17, 53));
    expect(p.amritaKalam).toHaveLength(1);
    near(p.amritaKalam[0].start, at(2026, 12, 3, 2, 3));
    near(p.amritaKalam[0].end, at(2026, 12, 3, 3, 41));
  });
});

describe('daily panchangam vs Drik Panchang: Sun 6 Dec 2026, Hyderabad', () => {
  const p = computeDaily({ year: 2026, month: 12, day: 6 }, HYD, OPTS);
  it('matches', () => {
    expect(p.tithis[0].index).toBe(27); // Krishna Trayodashi
    near(p.tithis[0].end, at(2026, 12, 7, 2, 22));
    near(p.nakshatras[0].end, at(2026, 12, 6, 13, 38));
    near(p.moonrise!, at(2026, 12, 7, 5, 1));
    near(p.rahuKalam.start, at(2026, 12, 6, 16, 18));
    near(p.abhijit!.start, at(2026, 12, 6, 11, 45));
    near(p.durmuhurtam[0].start, at(2026, 12, 6, 16, 12));
    near(p.varjyam[0].start, at(2026, 12, 6, 19, 44));
    near(p.amritaKalam[0].start, at(2026, 12, 7, 6, 12));
  });
});

describe('calendar rules', () => {
  it('samvatsara cycle anchors', () => {
    expect(samvatsaraOf(1909)).toBe(0); // 1987 Ugadi: Prabhava
    expect(samvatsaraOf(1946)).toBe(37); // 2024: Krodhi
    expect(samvatsaraOf(1947)).toBe(38); // 2025: Vishvavasu
  });

  it('month summary covers every day and flags the sankranti', () => {
    const m = monthSummary(2027, 1, HYD, OPTS);
    expect(m).toHaveLength(31);
    // Makara Sankranti (Sun enters sidereal Capricorn) falls on 14 or 15 January.
    const s = m.filter((d) => d.sankranti === 9).map((d) => d.day);
    expect(s.length).toBe(1);
    expect([14, 15]).toContain(s[0]);
  });
});
