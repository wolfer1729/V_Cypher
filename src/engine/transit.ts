// Transits (gochara), counted from the natal Moon sign as Phaladeepika Ch. 26
// requires, with the vedha (obstruction) rule and the dignity rule of
// 26.31–32. Also: tara bala, Sade Sati and sign-change dates.

import { bodyPosition, norm, type AyanamsaId, type NodeType } from './ephemeris';
import { EXALTATION, NAKSHATRA_SPAN, PLANETS, SIGN_LORD, type PlanetId } from './constants';

/** 26.2: houses from the Moon in which each planet's transit is good. Ketu follows Rahu. */
export const GOOD_HOUSES: Record<PlanetId, number[]> = {
  Su: [3, 6, 10, 11],
  Mo: [1, 3, 6, 7, 10, 11],
  Ma: [3, 6, 11],
  Me: [2, 4, 6, 8, 10, 11],
  Ju: [2, 5, 7, 9, 11],
  Ve: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  Sa: [3, 6, 11],
  Ra: [3, 6, 10, 11],
  Ke: [3, 6, 10, 11],
};

/** 26.3–8: for each good house, the vedha house where another planet blocks the good result. */
const VEDHA: Partial<Record<PlanetId, Record<number, number>>> = {
  Su: { 3: 9, 6: 12, 10: 4, 11: 5 },
  Mo: { 1: 5, 3: 9, 6: 12, 7: 2, 10: 4, 11: 8 },
  Ma: { 3: 12, 6: 9, 11: 5 },
  Sa: { 3: 12, 6: 9, 11: 5 },
  Me: { 2: 5, 4: 3, 6: 9, 8: 1, 10: 8, 11: 12 },
  Ju: { 2: 12, 5: 4, 7: 3, 9: 10, 11: 8 },
  Ve: { 1: 8, 2: 7, 3: 1, 4: 10, 5: 9, 8: 5, 9: 11, 11: 3, 12: 6 },
};
/** No vedha between the Sun and Saturn, nor between the Moon and Mercury (26.3–6). */
const NO_VEDHA: Partial<Record<PlanetId, PlanetId>> = { Su: 'Sa', Sa: 'Su', Mo: 'Me', Me: 'Mo' };

const OWN: Partial<Record<PlanetId, number[]>> = {
  Su: [4],
  Mo: [3],
  Ma: [0, 7],
  Me: [2, 5],
  Ju: [8, 11],
  Ve: [1, 6],
  Sa: [9, 10],
};

export type Tone = 'good' | 'mixed' | 'care';

export interface Transit {
  id: PlanetId;
  longitude: number;
  sign: number;
  retrograde: boolean;
  /** House counted from the natal Moon sign, 1–12. */
  house: number;
  /** The table in 26.2 calls this house good. */
  goodHouse: boolean;
  /** A planet in the vedha house that blocks the good result. */
  blockedBy?: PlanetId;
  /** Own or exaltation sign softens a bad house; debilitation weakens a good one (26.31–32). */
  dignity?: 'own' | 'exalted' | 'debilitated';
  effect: Tone;
}

export type Positions = Record<PlanetId, { longitude: number; speed: number }>;

export function positionsAt(jd: number, ayanamsa: AyanamsaId, node: NodeType): Positions {
  const out = {} as Positions;
  for (const p of PLANETS) {
    const b = bodyPosition(jd, p, ayanamsa, node);
    out[p] = { longitude: b.longitude, speed: b.speed };
  }
  return out;
}

export const houseFrom = (from: number, sign: number) => ((sign - from + 12) % 12) + 1;
const signOf = (lon: number) => Math.floor(norm(lon) / 30);

export function gochara(moonSign: number, pos: Positions): Transit[] {
  const houses = Object.fromEntries(PLANETS.map((p) => [p, houseFrom(moonSign, signOf(pos[p].longitude))])) as Record<PlanetId, number>;
  return PLANETS.map((id) => {
    const sign = signOf(pos[id].longitude);
    const house = houses[id];
    const goodHouse = GOOD_HOUSES[id].includes(house);
    const vedhaHouse = goodHouse ? VEDHA[id]?.[house] : undefined;
    const blockedBy = vedhaHouse
      ? PLANETS.find((o) => o !== id && o !== NO_VEDHA[id] && o !== 'Ke' && o !== 'Ra' && houses[o] === vedhaHouse)
      : undefined;
    const ex = EXALTATION[id];
    const dignity = ex?.sign === sign ? 'exalted' : ex && (ex.sign + 6) % 12 === sign ? 'debilitated' : OWN[id]?.includes(sign) ? 'own' : undefined;
    let effect: Tone = goodHouse ? 'good' : 'care';
    if (goodHouse && (blockedBy || dignity === 'debilitated')) effect = 'mixed';
    if (!goodHouse && (dignity === 'own' || dignity === 'exalted')) effect = 'mixed';
    return {
      id,
      longitude: pos[id].longitude,
      sign,
      retrograde: pos[id].speed < 0,
      house,
      goodHouse,
      blockedBy,
      dignity,
      effect,
    };
  });
}

/** Tara (0–8) of the day's star counted from the birth star. Vipat, Pratyak and Naidhana (2, 4, 6) are bad. */
export function taraBala(birthStar: number, dayStar: number): number {
  return (((dayStar - birthStar + 27) % 27) + 1 - 1) % 9;
}
export const BAD_TARAS = [2, 4, 6];

export type SaturnPhase = 'sadeSati1' | 'sadeSati2' | 'sadeSati3' | 'ardhashtama' | 'ashtama' | null;

/** Saturn's house from the Moon → Sade Sati (12th, 1st, 2nd), Ardhashtama (4th) or Ashtama (8th) Shani. */
export function saturnPhase(house: number): SaturnPhase {
  return ({ 12: 'sadeSati1', 1: 'sadeSati2', 2: 'sadeSati3', 4: 'ardhashtama', 8: 'ashtama' } as Record<number, SaturnPhase>)[house] ?? null;
}

export interface SignSpan {
  sign: number;
  start: number; // JD UT (clamped to the range asked for)
  end: number;
}

/** The signs a planet occupies between two moments, with the change times (to about a minute). */
export function signSpans(p: PlanetId, from: number, to: number, ayanamsa: AyanamsaId, node: NodeType): SignSpan[] {
  const step = p === 'Mo' ? 0.25 : p === 'Su' || p === 'Me' || p === 'Ve' || p === 'Ma' ? 1 : 3;
  const sAt = (jd: number) => signOf(bodyPosition(jd, p, ayanamsa, node).longitude);
  const out: SignSpan[] = [];
  let t = from;
  let s = sAt(t);
  let start = from;
  while (t < to) {
    const next = Math.min(t + step, to);
    const s2 = sAt(next);
    if (s2 !== s) {
      let lo = t;
      let hi = next;
      while (hi - lo > 1 / 1440) {
        const mid = (lo + hi) / 2;
        if (sAt(mid) === s) lo = mid;
        else hi = mid;
      }
      out.push({ sign: s, start, end: hi });
      start = hi;
      s = s2;
    }
    t = next;
  }
  out.push({ sign: s, start, end: to });
  return out;
}

/** Nakshatra (0–26) of a longitude. */
export const starOf = (lon: number) => Math.floor(norm(lon) / NAKSHATRA_SPAN) % 27;

/** Houses (from the lagna) ruled by a planet. Rahu and Ketu take their sign lord's houses. */
export function housesRuled(p: PlanetId, lagnaSign: number): number[] {
  const out: number[] = [];
  for (let h = 1; h <= 12; h++) if (SIGN_LORD[(lagnaSign + h - 1) % 12] === p) out.push(h);
  return out;
}
