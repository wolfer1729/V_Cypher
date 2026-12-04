import { describe, expect, it } from 'vitest';
import { PLANETS, SIGN_LORD, type PlanetId } from '../constants';
import { computeChart, pointInfo, type Chart } from '../chart';
import { dignityOf, isCombust } from '../dignity';
import { mahadashas } from '../dasha';
import { vargaSign } from '../varga';
import { aspects, houseReport, LIFE_AREAS, lifeReading, signDignity } from '../life';
import { utcMsToJd } from '../time';
import { AREA_HEADLINE, AREA_NAME, AREA_TIPS, CAREER_FIELDS, HELPER, LAGNA_NATURE, LIFE_TOPICS, PARTNER, BODY } from '../../readings/life';

const IST = { kind: 'iana', name: 'Asia/Kolkata' } as const;
const HYD = { name: 'Hyderabad', latitude: 17.384, longitude: 78.456, zone: IST };
const NOW = utcMsToJd(Date.UTC(2026, 11, 4));

/** A chart from a lagna longitude and planet longitudes, with real dignities, houses and dashas. */
function make(lagnaLon: number, lons: Record<PlanetId, number>, gender: 'male' | 'female' = 'male'): Chart {
  const jd = utcMsToJd(Date.UTC(1990, 0, 1));
  const lagna = pointInfo(lagnaLon);
  const signs = Object.fromEntries(PLANETS.map((p) => [p, Math.floor(lons[p] / 30)])) as Record<PlanetId, number>;
  const planets = PLANETS.map((id) => {
    const info = pointInfo(lons[id]);
    const node = id === 'Ra' || id === 'Ke';
    return {
      ...info,
      id,
      speed: 1,
      retrograde: node,
      combust: id !== 'Su' && isCombust(id, lons[id], lons.Su, false),
      dignity: dignityOf(id, lons[id], signs),
      house: ((info.sign - lagna.sign + 12) % 12) + 1,
    };
  });
  return { jd, lagna, planets, input: { gender }, sunDay: { isDay: false }, dashas: mahadashas(jd, lons.Mo, 365.25) } as unknown as Chart;
}

describe('aspects and dignity helpers', () => {
  it('whole-sign aspects: all the 7th; Mars 4/8, Jupiter 5/9, Saturn 3/10; none for the nodes', () => {
    // From Aries (0).
    expect(aspects('Ve', 0, 6)).toBe(true);
    expect(aspects('Ve', 0, 4)).toBe(false);
    expect(aspects('Ma', 0, 3)).toBe(true);
    expect(aspects('Ma', 0, 7)).toBe(true);
    expect(aspects('Ju', 0, 4)).toBe(true);
    expect(aspects('Ju', 0, 8)).toBe(true);
    expect(aspects('Sa', 0, 2)).toBe(true);
    expect(aspects('Sa', 0, 9)).toBe(true);
    expect(aspects('Sa', 0, 4)).toBe(false);
    expect(aspects('Ra', 0, 6)).toBe(false);
  });

  it('sign dignity for the navamsa', () => {
    expect(signDignity('Ve', 11)).toBe('exalted');
    expect(signDignity('Ve', 5)).toBe('debilitated');
    expect(signDignity('Ve', 6)).toBe('own');
    expect(signDignity('Ve', 0)).toBeNull();
  });
});

describe('career (Phaladeepika Ch. 5)', () => {
  // The worked example in the notes to 5.1: Leo lagna, Sun in Scorpio, Moon in Pisces, Venus (lord of
  // the 10th, Taurus) at Libra 5° — in Scorpio navamsa, so the work is of Mars.
  const chart = make(130, { Su: 220, Mo: 340, Ma: 70, Me: 225, Ju: 230, Ve: 185, Sa: 280, Ra: 100, Ke: 280 });
  const c = lifeReading(chart, NOW).career;

  it('counts the 10th from the strongest of lagna, Moon and Sun', () => {
    expect(c.from).toBe('lagna');
    expect(c.tenthSign).toBe(1); // Taurus
    expect(c.tenthLord).toBe('Ve');
  });

  it('takes the lord of the navamsa held by the 10th lord', () => {
    expect(c.navamsaSign).toBe(7); // Scorpio
    expect(c.fieldLord).toBe('Ma');
  });

  it('the other examples in the notes: Sun at Scorpio 26° is in Aquarius navamsa, Jupiter at Virgo 15° in Taurus', () => {
    expect(SIGN_LORD[vargaSign(7 * 30 + 26, 'D9')]).toBe('Sa');
    expect(SIGN_LORD[vargaSign(5 * 30 + 15, 'D9')]).toBe('Ve');
  });

  it('5.9: a fixed-sign navamsa keeps the work at home', () => {
    expect(c.place).toBe('home');
  });

  it('5.1: planets in the 10th show through whom money comes', () => {
    // Put Saturn in Taurus, 10th from the Leo lagna.
    const withSa = make(130, { Su: 220, Mo: 340, Ma: 70, Me: 225, Ju: 230, Ve: 185, Sa: 40, Ra: 100, Ke: 280 });
    expect(lifeReading(withSa, NOW).career.helpers).toContain('Sa');
  });
});

describe('life reading for a real chart', () => {
  // Cancer lagna; Saturn in Capricorn (7th, own sign); Mars debilitated in the lagna; Moon in Scorpio.
  const chart = computeChart({
    name: 'Test',
    gender: 'male',
    local: { year: 1992, month: 11, day: 25, hour: 21, minute: 40, second: 0 },
    place: HYD,
  });
  const r = lifeReading(chart, NOW);

  it('7th house: Saturn as lord sits in it in its own sign — a good house, marriage a little late', () => {
    const m = r.marriage;
    expect(m.house.lord).toBe('Sa');
    expect(m.house.lordHouse).toBe(7);
    expect(m.house.occupants).toContain('Sa');
    expect(m.house.tone).toBe('good');
    expect(m.late).toBe(true);
    expect(m.partner).toBe('Sa');
    expect(m.karaka).toBe('Ve');
    expect(m.kuja.present).toBe(true); // Mars in the lagna
  });

  it('10.13: marriage periods are the 7th lord, planets in or aspecting the 7th, or Venus', () => {
    const m = r.marriage;
    expect(m.periods.length).toBeGreaterThan(0);
    for (const p of m.periods) {
      expect(p.reasons.length).toBeGreaterThan(0);
      expect(p.period.end).toBeGreaterThan(NOW);
      expect(p.period.start).toBeLessThan(NOW + 15 * 365.25);
    }
    const sat = m.periods.find((p) => p.period.lord === 'Sa');
    expect(sat?.reasons).toEqual(expect.arrayContaining(['in7', 'lord7']));
  });

  it('career periods bring the 10th house forward', () => {
    expect(r.career.periods.length).toBeGreaterThan(0);
    // The field lord is the lord of the 10th lord's navamsa sign.
    const tenthLord = chart.planets.find((p) => p.id === r.career.tenthLord)!;
    expect(r.career.fieldLord).toBe(SIGN_LORD[vargaSign(tenthLord.longitude, 'D9')]);
  });

  it('health watches the debilitated planets', () => {
    expect(r.health.watch).toEqual(expect.arrayContaining(['Mo', 'Ma']));
  });

  it('house reports agree with the chart', () => {
    const h = houseReport(chart, 1);
    expect(h.sign).toBe(chart.lagna.sign);
    expect(h.occupants).toContain('Ma');
    expect(h.aspectedBy).toContain('Sa'); // Saturn in the 7th aspects the lagna
  });

  it('a woman’s chart takes Jupiter as the marriage karaka', () => {
    const f = computeChart({ ...chart.input, gender: 'female' });
    expect(lifeReading(f, NOW).marriage.karaka).toBe('Ju');
  });

  it('no period is listed before the age it applies to', () => {
    const child = computeChart({ ...chart.input, local: { ...chart.input.local, year: 2020 } });
    const cr = lifeReading(child, NOW);
    const age18 = child.jd + 18 * 365.25;
    for (const p of [...cr.marriage.periods, ...cr.career.periods]) expect(p.period.end).toBeGreaterThan(age18);
  });
});

describe('life wording', () => {
  it('every area, sign and planet has text in both languages', () => {
    for (const a of LIFE_AREAS) {
      expect(AREA_NAME[a][1]).not.toBe('');
      for (const tone of ['good', 'mixed', 'care'] as const) expect(AREA_HEADLINE[a][tone][1]).not.toBe('');
      expect(AREA_TIPS[a].always.length).toBeGreaterThan(0);
    }
    expect(LAGNA_NATURE).toHaveLength(12);
    expect(LIFE_TOPICS).toHaveLength(12);
    for (const [en, te] of LAGNA_NATURE) expect(en.length * te.length).toBeGreaterThan(0);
    for (const p of ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'] as PlanetId[]) {
      expect(CAREER_FIELDS[p].modern[1]).not.toBe('');
      expect(CAREER_FIELDS[p].classic[0]).not.toBe('');
      expect(HELPER[p][1]).not.toBe('');
    }
    for (const p of PLANETS) {
      expect(PARTNER[p][1]).not.toBe('');
      expect(BODY[p][1]).not.toBe('');
    }
  });
});
