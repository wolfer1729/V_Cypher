// Planetary dignity (sthana) and friendship, BPHS Ch. 3.

import {
  COMBUSTION_ORB,
  EXALTATION,
  MOOLATRIKONA,
  NATURAL_RELATION,
  SIGN_LORD,
  type PlanetId,
} from './constants';

export type Dignity =
  | 'exalted'
  | 'moolatrikona'
  | 'own'
  | 'great-friend'
  | 'friend'
  | 'neutral'
  | 'enemy'
  | 'great-enemy'
  | 'debilitated';

type Seven = 'Su' | 'Mo' | 'Ma' | 'Me' | 'Ju' | 'Ve' | 'Sa';
const isSeven = (p: PlanetId): p is Seven => p !== 'Ra' && p !== 'Ke';

/** Temporary (tatkalika) friend: the other planet sits 2nd, 3rd, 4th, 10th, 11th or 12th from this one. */
export function isTemporaryFriend(fromSign: number, toSign: number): boolean {
  const h = ((toSign - fromSign + 12) % 12) + 1;
  return [2, 3, 4, 10, 11, 12].includes(h);
}

/**
 * Compound (panchadha) relationship of `p` towards `other`.
 * natural friend + temp friend → great friend, and so on.
 */
export function compoundRelation(p: Seven, other: Seven, signs: Record<PlanetId, number>): number {
  const natural = NATURAL_RELATION[p][other];
  const temp = isTemporaryFriend(signs[p], signs[other]) ? 1 : -1;
  return natural + temp; // 2 great friend, 1 friend, 0 neutral, -1 enemy, -2 great enemy
}

/** Dignity of planet `p` at a sidereal longitude, given every planet's sign (for compound relations). */
export function dignityOf(p: PlanetId, longitude: number, signs: Record<PlanetId, number>): Dignity {
  const sign = Math.floor(longitude / 30) % 12;
  const deg = longitude - Math.floor(longitude / 30) * 30;
  const ex = EXALTATION[p];
  if (ex && ex.sign === sign) return 'exalted';
  if (ex && (ex.sign + 6) % 12 === sign) return 'debilitated';
  if (!isSeven(p)) return 'neutral';
  const mt = MOOLATRIKONA[p];
  if (mt && mt.sign === sign && deg >= mt.from && deg < mt.to) return 'moolatrikona';
  const lord = SIGN_LORD[sign];
  if (lord === p) return 'own';
  const r = compoundRelation(p, lord as Seven, signs);
  return (['great-enemy', 'enemy', 'neutral', 'friend', 'great-friend'] as const)[r + 2];
}

/** Is `p` combust (too close to the Sun)? */
export function isCombust(p: PlanetId, lon: number, sunLon: number, retrograde: boolean): boolean {
  const orb = COMBUSTION_ORB[p];
  if (!orb) return false;
  let d = Math.abs(lon - sunLon) % 360;
  if (d > 180) d = 360 - d;
  return d < (retrograde ? orb[1] : orb[0]);
}
