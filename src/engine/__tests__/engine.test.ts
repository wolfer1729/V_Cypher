import { describe, expect, it } from 'vitest';
import { ayanamsa, bodyPosition, julianDayUT } from '../ephemeris';
import { localToUtcMs, offsetForLocal, utcMsToJd, jdToLocal } from '../time';
import { vargaSign } from '../varga';
import { dashaBalance, mahadashas, subPeriods, runningPeriods } from '../dasha';
import { karanaIndex, panchangaFromLongitudes, sunDayAt } from '../panchanga';
import { computeChart, vargaChart } from '../chart';
import { dignityOf } from '../dignity';
import type { PlanetId } from '../constants';

const IST = { kind: 'iana', name: 'Asia/Kolkata' } as const;
const sign = (lon: number) => Math.floor(lon / 30);

describe('ephemeris', () => {
  it('Lahiri ayanamsa at J2000 matches Swiss Ephemeris (true ≈ 23°51′12″)', () => {
    const jd = julianDayUT(2000, 1, 1, 12);
    expect(ayanamsa(jd, 'lahiri')).toBeCloseTo(23.8532, 3);
  });

  it('total solar eclipse of 22 Jul 2009: Sun and Moon together in Cancer, Pushya', () => {
    const jd = julianDayUT(2009, 7, 22, 2 + 35 / 60);
    const sun = bodyPosition(jd, 'Su', 'lahiri', 'true').longitude;
    const moon = bodyPosition(jd, 'Mo', 'lahiri', 'true').longitude;
    expect(Math.abs(sun - moon)).toBeLessThan(0.5);
    expect(sign(sun)).toBe(3);
    const p = panchangaFromLongitudes(sun, moon);
    expect(p.nakshatra).toBe(7); // Pushya
  });

  it('Rahu and Ketu are exactly opposite', () => {
    const jd = julianDayUT(1990, 5, 15, 6);
    const ra = bodyPosition(jd, 'Ra', 'lahiri', 'true').longitude;
    const ke = bodyPosition(jd, 'Ke', 'lahiri', 'true').longitude;
    expect(Math.abs(((ra - ke + 360) % 360) - 180)).toBeLessThan(1e-9);
  });
});

describe('time zones', () => {
  it('IST is UTC+5:30', () => {
    expect(offsetForLocal({ year: 2000, month: 1, day: 1, hour: 6, minute: 0, second: 0 }, IST)).toBe(330);
  });

  it('knows Indian war time (UTC+6:30) in 1943', () => {
    expect(offsetForLocal({ year: 1943, month: 6, day: 1, hour: 12, minute: 0, second: 0 }, IST)).toBe(390);
  });

  it('round-trips local time through UT', () => {
    const t = { year: 1985, month: 8, day: 17, hour: 23, minute: 45, second: 10 };
    const jd = utcMsToJd(localToUtcMs(t, IST));
    const back = jdToLocal(jd, IST);
    expect([back.year, back.month, back.day, back.hour, back.minute, back.second]).toEqual([1985, 8, 17, 23, 45, 10]);
  });
});

describe('vargas', () => {
  it('navamsa starts: movable from itself, fixed from 9th, dual from 5th', () => {
    expect(vargaSign(0.1, 'D9')).toBe(0); // Aries → Aries
    expect(vargaSign(30.1, 'D9')).toBe(9); // Taurus → Capricorn
    expect(vargaSign(60.1, 'D9')).toBe(6); // Gemini → Libra
    expect(vargaSign(90.1, 'D9')).toBe(3); // Cancer → Cancer
  });

  it('vargottama navamsas: first of movable, middle of fixed, last of dual', () => {
    expect(vargaSign(0 * 30 + 1, 'D9')).toBe(0);
    expect(vargaSign(1 * 30 + 15, 'D9')).toBe(1);
    expect(vargaSign(2 * 30 + 29, 'D9')).toBe(2);
  });

  it('hora: odd signs Sun then Moon, even signs Moon then Sun', () => {
    expect(vargaSign(5, 'D2')).toBe(4);
    expect(vargaSign(20, 'D2')).toBe(3);
    expect(vargaSign(35, 'D2')).toBe(3);
    expect(vargaSign(50, 'D2')).toBe(4);
  });

  it('trimsamsa boundaries', () => {
    expect(vargaSign(4.9, 'D30')).toBe(0);
    expect(vargaSign(17.9, 'D30')).toBe(8);
    expect(vargaSign(30 + 11.9, 'D30')).toBe(5);
    expect(vargaSign(30 + 29, 'D30')).toBe(7);
  });

  it('every varga returns a valid sign for every degree', () => {
    for (const v of ['D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60'] as const) {
      for (let d = 0; d < 360; d += 0.37) {
        const s = vargaSign(d, v);
        expect(s >= 0 && s < 12 && Number.isInteger(s)).toBe(true);
      }
    }
  });
});

describe('vimshottari dasha', () => {
  it('Moon at 0° Aries gives the full 7 years of Ketu', () => {
    const b = dashaBalance(0);
    expect(b.lord).toBe('Ke');
    expect(b.balanceYears).toBeCloseTo(7, 10);
  });

  it('Moon halfway through Rohini gives 5 years of Moon', () => {
    const b = dashaBalance(3 * (360 / 27) + (360 / 27) / 2);
    expect(b.lord).toBe('Mo');
    expect(b.balanceYears).toBeCloseTo(5, 10);
  });

  it('mahadashas span 120 years and sub-periods tile their parent exactly', () => {
    const m = mahadashas(2450000, 100, 365.25);
    expect((m[8].end - m[0].start) / 365.25).toBeCloseTo(120, 8);
    for (const maha of m) {
      const subs = subPeriods(maha);
      expect(subs[0].start).toBeCloseTo(maha.start, 8);
      expect(subs[8].end).toBeCloseTo(maha.end, 8);
      expect(subs[0].lord).toBe(maha.lord);
    }
    expect(runningPeriods(m, 2450000 + 1000, 5)).toHaveLength(5);
  });
});

describe('panchanga', () => {
  it('karana sequence', () => {
    expect(karanaIndex(0)).toBe(10); // Kimstughna
    expect(karanaIndex(1)).toBe(0); // Bava
    expect(karanaIndex(7)).toBe(6); // Vishti
    expect(karanaIndex(8)).toBe(0); // Bava again
    expect(karanaIndex(56)).toBe(6); // Vishti
    expect(karanaIndex(57)).toBe(7); // Shakuni
    expect(karanaIndex(59)).toBe(9); // Naga
  });

  it('sunrise in Hyderabad on 1 Jan 2000 is about 06:46 IST', () => {
    const jd = utcMsToJd(localToUtcMs({ year: 2000, month: 1, day: 1, hour: 12, minute: 0, second: 0 }, IST));
    const d = sunDayAt(jd, 17.385, 78.4867, IST, 'upper-limb');
    const sr = jdToLocal(d.sunrise!, IST);
    expect(sr.hour).toBe(6);
    expect(Math.abs(sr.minute - 46)).toBeLessThanOrEqual(2);
    expect(d.vara).toBe(6); // Saturday
  });

  it('a birth before sunrise belongs to the previous weekday', () => {
    const jd = utcMsToJd(localToUtcMs({ year: 2000, month: 1, day: 1, hour: 5, minute: 0, second: 0 }, IST));
    expect(sunDayAt(jd, 17.385, 78.4867, IST, 'upper-limb').vara).toBe(5); // Friday
  });
});

describe('dignity', () => {
  const signs = { Su: 0, Mo: 1, Ma: 9, Me: 5, Ju: 3, Ve: 11, Sa: 6, Ra: 1, Ke: 7 } as Record<PlanetId, number>;
  it('exaltation, debilitation, moolatrikona, own sign', () => {
    expect(dignityOf('Su', 10, signs)).toBe('exalted');
    expect(dignityOf('Su', 190, signs)).toBe('debilitated');
    expect(dignityOf('Su', 125, signs)).toBe('moolatrikona');
    expect(dignityOf('Su', 145, signs)).toBe('own');
    expect(dignityOf('Mo', 31, signs)).toBe('exalted');
  });
});

describe('full chart: Mahatma Gandhi, 2 Oct 1869 07:12 LMT, Porbandar', () => {
  // Widely published chart: Libra lagna; Mars, Mercury, Venus in Libra; Sun Virgo; Moon Cancer;
  // Jupiter Aries; Saturn Scorpio; Rahu Cancer (with the Moon); Ketu Capricorn.
  const chart = computeChart({
    name: 'Gandhi',
    gender: 'male',
    local: { year: 1869, month: 10, day: 2, hour: 7, minute: 12, second: 0 },
    place: { name: 'Porbandar', latitude: 21.6417, longitude: 69.6293, zone: { kind: 'offset', minutes: (69.6293 / 15) * 60 } },
  });
  const signOf = (id: PlanetId) => chart.planets.find((p) => p.id === id)!.sign;

  it('Libra lagna', () => expect(chart.lagna.sign).toBe(6));
  it('planet signs', () => {
    expect(signOf('Su')).toBe(5);
    expect(signOf('Mo')).toBe(3);
    expect(signOf('Ma')).toBe(6);
    expect(signOf('Me')).toBe(6);
    expect(signOf('Ve')).toBe(6);
    expect(signOf('Ju')).toBe(0);
    expect(signOf('Sa')).toBe(7);
    expect(signOf('Ra')).toBe(3);
    expect(signOf('Ke')).toBe(9);
  });
  it('houses are whole-sign from lagna', () => {
    expect(chart.planets.find((p) => p.id === 'Mo')!.house).toBe(10);
  });
  it('navamsa chart is computed for all planets', () => {
    const d9 = vargaChart(chart, 'D9');
    expect(Object.keys(d9.signs)).toHaveLength(9);
  });
});
