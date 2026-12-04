import { describe, expect, it } from 'vitest';
import { PLANETS, type PlanetId } from '../constants';
import { computeChart, DEFAULT_SETTINGS } from '../chart';
import { gochara, saturnPhase, signSpans, taraBala, type Positions } from '../transit';
import { dashaTheme, dayForecast, monthForecast, yearForecast } from '../forecast';
import { aadayaVyaya } from '../aadaya';
import { jdToLocal } from '../time';
import { transitText, TIPS, REMEDIES } from '../../readings/forecast';

const IST = { kind: 'iana', name: 'Asia/Kolkata' } as const;
const HYD = { name: 'Hyderabad', latitude: 17.384, longitude: 78.456, zone: IST };

/** Positions with each planet at the middle of the given sign (Aries = 0). */
const at = (signs: Partial<Record<PlanetId, number>>): Positions => {
  const base: Record<PlanetId, number> = { Su: 0, Mo: 0, Ma: 0, Me: 0, Ju: 0, Ve: 0, Sa: 0, Ra: 0, Ke: 6 };
  const all = { ...base, ...signs };
  return Object.fromEntries(PLANETS.map((p) => [p, { longitude: all[p] * 30 + 15, speed: 1 }])) as Positions;
};
const get = (moonSign: number, pos: Positions, id: PlanetId) => gochara(moonSign, pos).find((t) => t.id === id)!;

describe('gochara (Phaladeepika 26)', () => {
  it('Jupiter in the 11th from the Moon is good; in the 8th it needs care', () => {
    // Natal Moon in Aries (0). Jupiter in Aquarius (10) = 11th.
    expect(get(0, at({ Ju: 10, Sa: 1 }), 'Ju').effect).toBe('good');
    expect(get(0, at({ Ju: 7, Sa: 1 }), 'Ju').effect).toBe('care');
  });

  it('vedha: a planet in the vedha house blocks a good transit', () => {
    // Jupiter 11th (Aquarius) has vedha from the 8th (Scorpio). Mars there blocks it.
    const t = get(0, at({ Ju: 10, Ma: 7, Sa: 1 }), 'Ju');
    expect(t.blockedBy).toBe('Ma');
    expect(t.effect).toBe('mixed');
  });

  it('no vedha between the Sun and Saturn', () => {
    // Sun 11th (Aquarius) has vedha from the 5th (Leo); Saturn there does not block it.
    const t = get(0, at({ Su: 10, Sa: 4 }), 'Su');
    expect(t.blockedBy).toBeUndefined();
    expect(t.effect).toBe('good');
  });

  it('own or exaltation sign softens a bad house (26.31)', () => {
    // Saturn in Libra (exalted) = 7th from an Aries Moon: a bad house, softened to mixed.
    expect(get(0, at({ Sa: 6 }), 'Sa').effect).toBe('mixed');
  });

  it('tara bala and Saturn phases', () => {
    expect(taraBala(0, 0)).toBe(0);
    expect(taraBala(0, 1)).toBe(1);
    expect(taraBala(0, 9)).toBe(0);
    expect(taraBala(5, 4)).toBe(8); // 27th star from the birth star
    expect(saturnPhase(12)).toBe('sadeSati1');
    expect(saturnPhase(1)).toBe('sadeSati2');
    expect(saturnPhase(2)).toBe('sadeSati3');
    expect(saturnPhase(8)).toBe('ashtama');
    expect(saturnPhase(5)).toBeNull();
  });

  it('the Sun enters Capricorn on 14 January (Makara Sankranti)', () => {
    const from = 2461041.5; // 2026-01-01 00:00 UT
    const spans = signSpans('Su', from, from + 31, 'lahiri', 'true');
    expect(spans.map((s) => s.sign)).toEqual([8, 9]);
    const d = jdToLocal(spans[0].end, IST);
    expect([d.month, d.day]).toEqual([1, 14]);
  });
});

describe('forecasts for a real chart', () => {
  const chart = computeChart({
    name: 'Test',
    gender: 'male',
    local: { year: 1992, month: 11, day: 25, hour: 21, minute: 40, second: 0 },
    place: HYD,
  });
  const moonSign = chart.planets.find((p) => p.id === 'Mo')!.sign;

  it('day forecast: Chandrashtama exactly when the Moon is 8th from the natal Moon', () => {
    for (let d = 1; d <= 10; d++) {
      const f = dayForecast(chart, { year: 2026, month: 12, day: d }, HYD, DEFAULT_SETTINGS);
      expect(f.chandrashtama).toBe(f.moon.house === 8);
      if (f.chandrashtama) expect(f.tone).not.toBe('good');
      expect(f.dashas.length).toBe(3);
    }
  });

  it('month forecast covers every day and lists the sub-periods', () => {
    const f = monthForecast(chart, 2026, 12, HYD, DEFAULT_SETTINGS);
    expect(f.days).toHaveLength(31);
    expect(f.planets.map((p) => p.id)).toEqual(['Su', 'Ma', 'Me', 'Ve', 'Ju', 'Sa', 'Ra', 'Ke']);
    expect(f.periods.length).toBeGreaterThan(0);
    // The Sun changes sign once in a month.
    expect(f.planets[0].spans.length).toBe(2);
  });

  it('year forecast uses the almanac numbers for the Moon sign and the year’s Raja', () => {
    const f = yearForecast(chart, 2026, HYD, DEFAULT_SETTINGS);
    expect(f.telugu.raja).toBe('Ju');
    expect(f.numbers).toEqual(aadayaVyaya(moonSign, 'Ju'));
    expect(f.months.length).toBeGreaterThanOrEqual(12);
    expect(f.antardashas.length).toBeGreaterThan(0);
  });

  it('dasha themes name the houses each lord rules and occupies', () => {
    // Cancer lagna: Saturn rules the 7th and 8th and sits in the 7th.
    const th = dashaTheme(chart, 'Sa');
    expect(th.houses.sort()).toEqual([7, 8]);
  });
});

describe('forecast wording', () => {
  it('every planet has 12 transit texts, tips and a remedy in both languages', () => {
    for (const p of PLANETS) {
      for (let h = 1; h <= 12; h++) {
        const [en, te] = transitText(p, h);
        expect(en.length).toBeGreaterThan(3);
        expect(te.length).toBeGreaterThan(3);
      }
      expect(TIPS[p].good[1]).not.toBe('');
      expect(REMEDIES[p].text[1]).not.toBe('');
    }
  });
});
