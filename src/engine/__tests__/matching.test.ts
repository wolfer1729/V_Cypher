import { describe, expect, it } from 'vitest';
import {
  ashtakoota,
  countStars,
  dasaPorutham,
  ganaOf,
  grahaMaitriPoints,
  isVedha,
  kujaDosha,
  moonFromStar,
  moonPos,
  nadiOf,
  rajjuOf,
  taraOf,
  vashyaOf,
} from '../matching';
import type { PlanetId } from '../constants';

const pts = (r: ReturnType<typeof ashtakoota>) => Object.fromEntries(r.kootas.map((k) => [k.id, k.points]));

describe('classifications', () => {
  it('nadi follows the published lists', () => {
    // Adi: Ashwini, Ardra, Punarvasu, U.Phalguni, Hasta, Jyeshtha, Mula, Shatabhisha, P.Bhadra
    for (const n of [0, 5, 6, 11, 12, 17, 18, 23, 24]) expect(nadiOf(n)).toBe(0);
    // Antya: Krittika, Rohini, Ashlesha, Magha, Swati, Vishakha, U.Ashadha, Shravana, Revati
    for (const n of [2, 3, 8, 9, 14, 15, 20, 21, 26]) expect(nadiOf(n)).toBe(2);
  });

  it('gana lists', () => {
    expect([0, 4, 6, 7, 12, 14, 16, 21, 26].every((n) => ganaOf(n) === 0)).toBe(true);
    expect([2, 8, 9, 13, 15, 17, 18, 22, 23].every((n) => ganaOf(n) === 2)).toBe(true);
    expect(ganaOf(1)).toBe(1);
  });

  it('rajju groups', () => {
    for (const n of [4, 13, 22]) expect(rajjuOf(n)).toBe(4); // head: Mrigashira, Chitra, Dhanishta
    for (const n of [0, 8, 9, 17, 18, 26]) expect(rajjuOf(n)).toBe(0); // feet
    for (const n of [3, 5, 12, 14, 21, 23]) expect(rajjuOf(n)).toBe(3); // neck
  });

  it('vedha pairs', () => {
    expect(isVedha(0, 17)).toBe(true); // Ashwini–Jyeshtha
    expect(isVedha(22, 4)).toBe(true); // Dhanishta–Mrigashira
    expect(isVedha(0, 1)).toBe(false);
    // Every pair sums to 17, 26 or 35 (0-based), the classical rule.
    for (let a = 0; a < 27; a++) for (let b = 0; b < 27; b++) if (isVedha(a, b)) expect([17, 26, 35]).toContain(a + b);
  });

  it('vashya splits Sagittarius and Capricorn at 15°', () => {
    expect(vashyaOf(moonPos(240 + 5))).toBe(1); // Sagittarius first half: human
    expect(vashyaOf(moonPos(240 + 20))).toBe(0); // second half: quadruped
    expect(vashyaOf(moonPos(270 + 5))).toBe(0); // Capricorn first half: quadruped
    expect(vashyaOf(moonPos(270 + 20))).toBe(2); // second half: aquatic
  });

  it('star from nakshatra and pada', () => {
    const m = moonFromStar(18, 2); // Mula pada 2
    expect(m).toMatchObject({ nakshatra: 18, pada: 2, sign: 8 });
    expect(moonFromStar(2, 1).sign).toBe(0); // Krittika 1 is in Aries
    expect(moonFromStar(2, 2).sign).toBe(1); // Krittika 2 is in Taurus
  });

  it('tara counting', () => {
    expect(countStars(0, 0)).toBe(1);
    expect(countStars(26, 0)).toBe(2);
    expect(taraOf(0, 2)).toBe(2); // 3rd star: Vipat
    expect(taraOf(0, 11)).toBe(2); // 12th star: Vipat again
  });
});

describe('graha maitri', () => {
  // PyJHora raasi_adhipathi_array (from Jagannatha Hora), order Su Mo Ma Me Ju Ve Sa.
  const PYJHORA = [
    [5, 5, 5, 4, 5, 0, 0],
    [5, 5, 4, 1, 4, 0.5, 0.5],
    [5, 4, 5, 0.5, 5, 3, 0.5],
    [4, 1, 0.5, 5, 0.5, 5, 4],
    [5, 4, 5, 0.5, 5, 0.5, 3],
    [0, 0.5, 3, 5, 0.5, 5, 5],
    [0, 0.5, 0.5, 4, 3, 5, 5],
  ];
  const order = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'] as const;
  it('derived from natural friendship equals the reference table', () => {
    order.forEach((a, i) => order.forEach((b, j) => expect(grahaMaitriPoints(a, b)).toBe(PYJHORA[i][j])));
  });
});

describe('ashtakoota', () => {
  it('Ashwini bride, Bharani groom (both Aries) = 34', () => {
    const r = ashtakoota(moonFromStar(0, 1), moonFromStar(1, 1));
    expect(pts(r)).toEqual({ varna: 1, vashya: 2, tara: 3, yoni: 2, maitri: 5, gana: 6, bhakoot: 7, nadi: 8 });
    expect(r.total).toBe(34);
    expect(r.verdict).toBe('excellent');
  });

  it('Rohini bride, Mula groom: Bhakoot 6/8 and Nadi', () => {
    // Rohini (Taurus, Manushya, Antya, Serpent); Mula (Sagittarius 1st half, Rakshasa, Adi, Dog)
    const r = ashtakoota(moonFromStar(3, 2), moonFromStar(18, 1));
    const p = pts(r);
    expect(p.varna).toBe(1); // Vaishya bride, Kshatriya groom
    expect(p.vashya).toBe(1); // quadruped–human
    // Mula from Rohini = 16th → Naidhana (bad); Rohini from Mula = 13th → Kshema (good)
    expect(p.tara).toBe(1.5);
    expect(p.yoni).toBe(2); // serpent–dog
    expect(p.maitri).toBe(0.5); // Venus–Jupiter
    expect(p.gana).toBe(0); // Manushya bride, Rakshasa groom
    expect(p.bhakoot).toBe(0); // Sagittarius is 8th from Taurus
    expect(p.nadi).toBe(8);
    expect(r.total).toBe(14);
    expect(r.verdict).toBe('poor');
    expect(r.kootas.find((k) => k.id === 'bhakoot')!.dosha).toEqual({ cancelled: false });
  });

  it('Nadi dosha cancelled for same rashi, different stars', () => {
    // Krittika 2 and Rohini: both Taurus, both Antya nadi.
    const r = ashtakoota(moonFromStar(2, 2), moonFromStar(3, 1));
    const nadi = r.kootas.find((k) => k.id === 'nadi')!;
    expect(nadi.points).toBe(0);
    expect(nadi.dosha).toEqual({ cancelled: true, reason: 'sameRashiDiffStar' });
  });

  it('gana points depend on who is Rakshasa', () => {
    // Deva bride (Ashwini) with Rakshasa groom (Krittika 1, Aries) = 0; reversed = 1.
    expect(pts(ashtakoota(moonFromStar(0, 1), moonFromStar(2, 1))).gana).toBe(0);
    expect(pts(ashtakoota(moonFromStar(2, 1), moonFromStar(0, 1))).gana).toBe(1);
  });

  it('every pair scores between 0 and 36 in half points', () => {
    for (let b = 0; b < 108; b++)
      for (let g = 0; g < 108; g += 7) {
        const r = ashtakoota(moonFromStar(Math.floor(b / 4), (b % 4) + 1), moonFromStar(Math.floor(g / 4), (g % 4) + 1));
        expect(r.total).toBeGreaterThanOrEqual(0);
        expect(r.total).toBeLessThanOrEqual(36);
        expect((r.total * 2) % 1).toBe(0);
      }
  });
});

describe('dasa porutham', () => {
  const res = (b: number, bp: number, g: number, gp: number) =>
    Object.fromEntries(dasaPorutham(moonFromStar(b, bp), moonFromStar(g, gp)).poruthams.map((p) => [p.id, p.result]));

  it('Ashwini bride, Bharani groom', () => {
    const r = res(0, 1, 1, 1);
    expect(r.dinam).toBe('good'); // count 2
    expect(r.mahendram).toBe('bad');
    expect(r.streeDeergham).toBe('bad');
    expect(r.ganam).toBe('medium'); // Deva · Manushya
    expect(r.rasi).toBe('good'); // same sign
    expect(r.rasyadhipati).toBe('good'); // same lord
    expect(r.rajju).toBe('good'); // feet · waist
    expect(r.vedha).toBe('good');
  });

  it('Ashwini bride, Jyeshtha groom: vedha and rajju both fail', () => {
    const d = dasaPorutham(moonFromStar(0, 1), moonFromStar(17, 1));
    const r = Object.fromEntries(d.poruthams.map((p) => [p.id, p.result]));
    expect(r.vedha).toBe('bad');
    expect(r.rajju).toBe('bad'); // both feet
    expect(r.streeDeergham).toBe('good'); // count 18
    expect(d.essentialFailed).toBe(true);
  });

  it('mahendram counts', () => {
    expect(res(0, 1, 3, 1).mahendram).toBe('good'); // count 4
    expect(res(0, 1, 24, 1).mahendram).toBe('good'); // count 25
    expect(res(0, 1, 4, 1).mahendram).toBe('bad'); // count 5
  });

  it('vasya: Aries bride with Leo groom agrees', () => {
    expect(res(0, 1, 9, 1).vasya).toBe('good'); // Magha is in Leo
    expect(res(0, 1, 3, 1).vasya).toBe('bad'); // Rohini is in Taurus
  });
});

describe('kuja dosha', () => {
  const signs = (ma: number, mo: number, ve: number) => ({ Su: 0, Mo: mo, Ma: ma, Me: 0, Ju: 0, Ve: ve, Sa: 0, Ra: 0, Ke: 6 }) as Record<PlanetId, number>;
  it('Mars in the 7th from the lagna', () => {
    const k = kujaDosha(0, signs(6, 6, 6)); // Mars in Libra, lagna Aries; Moon and Venus with Mars
    expect(k.fromLagna).toBe(7);
    expect(k.fromMoon).toBe(1);
    expect(k.present).toBe(true);
    expect(k.cancelled).toBe(false);
  });
  it('no dosha in the 3rd, 5th, 6th, 9th, 10th or 11th from all three', () => {
    const k = kujaDosha(0, signs(2, 8, 10)); // Mars Gemini: 3rd from Aries, 7th from Sagittarius → dosha from Moon
    expect(k.present).toBe(true);
    const k2 = kujaDosha(0, signs(2, 9, 0)); // 3rd from lagna, 6th from Capricorn, 3rd from Aries
    expect(k2.present).toBe(false);
  });
  it('Mars in its own sign cancels', () => {
    expect(kujaDosha(0, signs(0, 0, 0))).toMatchObject({ present: true, cancelled: true });
  });
});
