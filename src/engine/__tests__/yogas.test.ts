import { describe, expect, it } from 'vitest';
import type { PlanetId } from '../constants';
import type { Chart } from '../chart';
import { findYogas, type YogaId } from '../yogas';
import { YOGA_TEXTS } from '../../readings/yogas';
import { DASHA_TEXTS, dashaFits, placementOf } from '../../readings/dasha';
import { PHALADEEPIKA_HOUSES, BHRIGU_HOUSES, bhriguReading, phaladeepikaVerse } from '../../readings/houses';

// Signs: 0 Aries … 11 Pisces.
type Signs = Record<PlanetId, number>;

function fake(lagna: number, signs: Signs, opts: { gender?: 'male' | 'female'; isDay?: boolean } = {}): Chart {
  return {
    lagna: { sign: lagna },
    planets: (Object.keys(signs) as PlanetId[]).map((id) => ({ id, sign: signs[id] })),
    input: { gender: opts.gender ?? 'other' },
    sunDay: { isDay: opts.isDay ?? true },
  } as unknown as Chart;
}

const ids = (c: Chart) => findYogas(c).map((y) => y.id);
const get = (c: Chart, id: YogaId) => findYogas(c).find((y) => y.id === id);

// A spread-out base chart: Aries lagna, nothing in its own sign in a kendra.
const BASE: Signs = { Su: 4, Mo: 2, Ma: 5, Me: 4, Ju: 6, Ve: 3, Sa: 1, Ra: 8, Ke: 2 };

describe('Mahapurusha yogas (Phaladeepika 6.1)', () => {
  it('Hamsa: Jupiter exalted in Cancer, 4th from an Aries lagna', () => {
    expect(ids(fake(0, { ...BASE, Ju: 3 }))).toContain('hamsa');
  });
  it('Ruchaka: Mars in Capricorn, 10th from Aries', () => {
    expect(ids(fake(0, { ...BASE, Ma: 9 }))).toContain('ruchaka');
  });
  it('no yoga when the planet is in its own sign outside a kendra', () => {
    // Saturn in Aquarius = 11th from Aries.
    expect(ids(fake(0, { ...BASE, Sa: 10 }))).not.toContain('sasa');
  });
});

describe('lunar yogas (6.5)', () => {
  it('Sunapha, Anapha, Durudhara by the 2nd/12th from the Moon', () => {
    // Moon in Gemini (2). 2nd = Cancer (3), 12th = Taurus (1).
    const signs: Signs = { Su: 3, Mo: 2, Ma: 7, Me: 7, Ju: 7, Ve: 7, Sa: 7, Ra: 1, Ke: 7 };
    expect(ids(fake(0, signs))).not.toContain('sunapha'); // the Sun and Rahu don't count
    expect(ids(fake(0, { ...signs, Ve: 3 }))).toContain('sunapha');
    expect(ids(fake(0, { ...signs, Sa: 1 }))).toContain('anapha');
    expect(ids(fake(0, { ...signs, Ve: 3, Sa: 1 }))).toContain('durudhara');
  });

  it('Kemadruma is formed, and cancelled by a kendra from the lagna or the Moon', () => {
    // Lagna Aries, Moon Gemini (3rd). Others in Scorpio (8th from lagna, 6th from Moon) or Libra?
    // Put all five grahas in Scorpio (7): 8th from lagna, 6th from Moon: no kendra anywhere.
    const lonely: Signs = { Su: 7, Mo: 2, Ma: 7, Me: 7, Ju: 7, Ve: 7, Sa: 7, Ra: 7, Ke: 1 };
    const k = get(fake(0, lonely), 'kemadruma');
    expect(k).toBeDefined();
    expect(k!.cancelled).toBe(false);
    // Jupiter to Libra (6) = 7th from lagna → cancelled.
    expect(get(fake(0, { ...lonely, Ju: 6 }), 'kemadruma')!.cancelled).toBe(true);
    // Moon in Cancer (kendra from Aries) with planets still not 2nd/12th → cancelled.
    expect(get(fake(0, { ...lonely, Mo: 3 }), 'kemadruma')!.cancelled).toBe(true);
  });
});

describe('Moon–Jupiter yogas', () => {
  it('Gaja Kesari when the Moon is in a kendra from Jupiter', () => {
    expect(ids(fake(0, { ...BASE, Ju: 2, Mo: 5 }))).toContain('gajaKesari'); // 4th
    expect(ids(fake(0, { ...BASE, Ju: 2, Mo: 2 }))).toContain('gajaKesari'); // together
    expect(ids(fake(0, { ...BASE, Ju: 2, Mo: 4 }))).not.toContain('gajaKesari'); // 3rd
  });
  it('Sakata (6/8/12 from Jupiter), cancelled when the Moon is in a kendra from the lagna', () => {
    // Jupiter in Leo (4); Moon in Capricorn (9) = 6th from Jupiter, 10th from Aries → cancelled.
    expect(get(fake(0, { ...BASE, Ju: 4, Mo: 9 }), 'sakata')!.cancelled).toBe(true);
    // Moon in Pisces (11) = 8th from Jupiter, 12th from Aries → stands.
    expect(get(fake(0, { ...BASE, Ju: 4, Mo: 11 }), 'sakata')!.cancelled).toBe(false);
  });
});

describe('house-lord yogas', () => {
  it('Raja yoga: 9th and 10th lords together', () => {
    // Aries lagna: 9th lord Jupiter, 10th lord Saturn. Both in Leo (5th).
    expect(ids(fake(0, { ...BASE, Ju: 4, Sa: 4 }))).toContain('rajaYoga');
    // Both in Virgo (6th) → no.
    expect(ids(fake(0, { ...BASE, Ju: 5, Sa: 5 }))).not.toContain('rajaYoga');
  });
  it('Parivartana is classed by the houses involved', () => {
    // Aries lagna. Sun in Aries, Mars in Leo: 1st and 5th → Maha.
    expect(ids(fake(0, { ...BASE, Su: 0, Ma: 4 }))).toContain('mahaParivartana');
    // Mercury (lord of 3rd, 6th) in Aries, Mars in Gemini (3rd): 1st and 3rd → Khala.
    expect(ids(fake(0, { ...BASE, Me: 0, Ma: 2 }))).toContain('khalaParivartana');
    // Mars in Virgo (6th), Mercury in Aries → Dainya.
    expect(ids(fake(0, { ...BASE, Me: 0, Ma: 5 }))).toContain('dainyaParivartana');
  });
  it('Harsha: lord of the 6th in a dusthana', () => {
    // Aries lagna: 6th lord Mercury. Mercury in Scorpio (8th).
    expect(ids(fake(0, { ...BASE, Me: 7 }))).toContain('harsha');
  });
  it('Neechabhanga: debilitated Saturn rescued by Mars in a kendra', () => {
    // Saturn in Aries (debilitated), Mars (lord of Aries) in Cancer = 4th from Aries.
    const y = findYogas(fake(0, { ...BASE, Sa: 0, Ma: 3 }));
    expect(y.some((x) => x.id === 'neechabhanga' && x.planets[0] === 'Sa')).toBe(true);
  });
});

describe('Mahabhagya (6.14)', () => {
  const odd: Signs = { ...BASE, Su: 4, Mo: 2 }; // Leo, Gemini, Aries lagna: all odd
  it('man born by day with lagna, Sun and Moon in odd signs', () => {
    expect(ids(fake(0, odd, { gender: 'male', isDay: true }))).toContain('mahabhagya');
    expect(ids(fake(0, odd, { gender: 'male', isDay: false }))).not.toContain('mahabhagya');
    expect(ids(fake(0, odd, { gender: 'female', isDay: true }))).not.toContain('mahabhagya');
  });
  it('woman born by night with all three in even signs', () => {
    const even: Signs = { ...BASE, Su: 3, Mo: 5 };
    expect(ids(fake(1, even, { gender: 'female', isDay: false }))).toContain('mahabhagya');
  });
});

describe('readings tables', () => {
  it('every yoga has a text', () => {
    for (const t of Object.values(YOGA_TEXTS)) {
      expect(t.name[0]).not.toBe('');
      expect(t.name[1]).not.toBe('');
      expect(t.result[1]).not.toBe('');
    }
  });
  it('every planet has 12 house readings in both sources and both languages', () => {
    for (const p of Object.keys(PHALADEEPIKA_HOUSES) as PlanetId[]) {
      expect(PHALADEEPIKA_HOUSES[p]).toHaveLength(12);
      for (let h = 1; h <= 12; h++) {
        expect(PHALADEEPIKA_HOUSES[p][h - 1][1].length).toBeGreaterThan(0);
        expect(phaladeepikaVerse(p, h)).toMatch(/^8\.\d/);
        expect(bhriguReading(p, h).text[0].length).toBeGreaterThan(0);
      }
    }
    expect(Object.keys(BHRIGU_HOUSES)).toHaveLength(8);
  });
  it('every planet has a dasha reading', () => {
    for (const p of Object.keys(DASHA_TEXTS) as PlanetId[]) expect(DASHA_TEXTS[p].length).toBeGreaterThan(0);
  });
});

describe('dasha placement', () => {
  it('classes a planet as well or badly placed', () => {
    expect(placementOf({ id: 'Su', sign: 0, house: 10, dignity: 'exalted' })).toBe('strong');
    expect(placementOf({ id: 'Su', sign: 0, house: 8, dignity: 'exalted' })).toBe('weak');
    expect(placementOf({ id: 'Su', sign: 6, house: 1, dignity: 'debilitated' })).toBe('weak');
    expect(placementOf({ id: 'Su', sign: 2, house: 1, dignity: 'neutral' })).toBe('mixed');
  });
  it('Rahu verses', () => {
    const ra = { id: 'Ra' as PlanetId, sign: 5, house: 2, dignity: 'neutral' };
    expect(dashaFits('rahuSign', ra, [ra])).toBe(true);
    expect(dashaFits('rahuGood', ra, [ra])).toBe(false);
    expect(dashaFits('rahuGood', ra, [ra, { id: 'Ju', sign: 5, house: 2, dignity: 'enemy' }])).toBe(true);
  });
});
