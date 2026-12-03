// Marriage matching (vivaha melapaka) from the Moon's position of bride and groom.
//
// Two systems are computed side by side:
//  * Ashtakoota (8 kootas, 36 points), used across North India and in Telugu almanacs.
//  * Dasa Porutham (10 agreements), the South Indian star match.
// Plus a Kuja (Mangal) dosha check when full charts are available.
//
// The classical source is Muhurta Chintamani, Vivaha Prakarana (Ch. 6). Almanacs
// differ on a few cells, so each table below says which tradition it follows. The
// Yoni, Gana, Graha Maitri, Bhakoot and Nadi tables match PyJHora
// (github.com/naturalstupid/PyJHora, AGPL), an open port of Jagannatha Hora;
// the Vashya table follows the Telugu almanac convention (onlinejyotish.com),
// which agrees with Astrotalk.

import { NAKSHATRAS, NAKSHATRA_SPAN, NATURAL_RELATION, PADA_SPAN, SIGNS, SIGN_LORD, type Named, type PlanetId } from './constants';
import { norm } from './ephemeris';

type Graha7 = 'Su' | 'Mo' | 'Ma' | 'Me' | 'Ju' | 'Ve' | 'Sa';

// ---------------------------------------------------------------- Moon position

export interface MoonPos {
  sign: number; // 0–11
  degInSign: number;
  nakshatra: number; // 0–26
  pada: number; // 1–4
}

export function moonPos(longitude: number): MoonPos {
  const lon = norm(longitude);
  const sign = Math.floor(lon / 30);
  return {
    sign,
    degInSign: lon - sign * 30,
    nakshatra: Math.floor(lon / NAKSHATRA_SPAN) % 27,
    pada: (Math.floor(lon / PADA_SPAN) % 4) + 1,
  };
}

/** Moon position for a known birth star and pada (birth time unknown): the middle of the pada. */
export function moonFromStar(nakshatra: number, pada: number): MoonPos {
  return moonPos(nakshatra * NAKSHATRA_SPAN + (pada - 0.5) * PADA_SPAN);
}

/** Count from star a to star b, counting a as 1 (1–27). */
export function countStars(a: number, b: number): number {
  return ((b - a + 27) % 27) + 1;
}

/** Count from sign a to sign b, counting a as 1 (1–12). */
export function countSigns(a: number, b: number): number {
  return ((b - a + 12) % 12) + 1;
}

// ---------------------------------------------------------------- Classifications

export const VARNAS: Named[] = [
  { en: 'Brahmin', te: 'బ్రాహ్మణ' },
  { en: 'Kshatriya', te: 'క్షత్రియ' },
  { en: 'Vaishya', te: 'వైశ్య' },
  { en: 'Shudra', te: 'శూద్ర' },
];
/** Varna by sign: water signs Brahmin, fire Kshatriya, earth Vaishya, air Shudra. */
export function varnaOf(sign: number): number {
  return [1, 2, 3, 0][sign % 4];
}

export const VASHYAS: Named[] = [
  { en: 'Chatushpada (quadruped)', te: 'చతుష్పాద' },
  { en: 'Manava (human)', te: 'మానవ (ద్విపాద)' },
  { en: 'Jalachara (water)', te: 'జలచర' },
  { en: 'Vanachara (wild)', te: 'వనచర' },
  { en: 'Keeta (insect)', te: 'కీటక' },
];
/** Vashya group. Sagittarius is human in its first half and quadruped in the second;
 *  Capricorn is quadruped in its first half and aquatic in the second. */
export function vashyaOf(m: MoonPos): number {
  const firstHalf = m.degInSign < 15;
  switch (m.sign) {
    case 0: case 1: return 0;
    case 2: case 5: case 6: case 10: return 1;
    case 3: case 11: return 2;
    case 4: return 3;
    case 7: return 4;
    case 8: return firstHalf ? 1 : 0;
    default: return firstHalf ? 0 : 2; // 9, Capricorn
  }
}
/** Vashya points, symmetric. Order: Chatushpada, Manava, Jalachara, Vanachara, Keeta. */
const VASHYA_POINTS = [
  [2, 1, 1, 0, 1],
  [1, 2, 0.5, 0, 1],
  [1, 0.5, 2, 0, 1],
  [0, 0, 0, 2, 0],
  [1, 1, 1, 0, 2],
];

export const TARAS: Named[] = [
  { en: 'Janma', te: 'జన్మ' },
  { en: 'Sampat', te: 'సంపత్' },
  { en: 'Vipat', te: 'విపత్' },
  { en: 'Kshema', te: 'క్షేమ' },
  { en: 'Pratyak', te: 'ప్రత్యక్' },
  { en: 'Sadhana', te: 'సాధన' },
  { en: 'Naidhana', te: 'నైధన' },
  { en: 'Mitra', te: 'మిత్ర' },
  { en: 'Parama Mitra', te: 'పరమ మిత్ర' },
];
/** Tara (0–8) of star b counted from star a. Vipat, Pratyak and Naidhana (2, 4, 6) are bad. */
export function taraOf(a: number, b: number): number {
  return (countStars(a, b) - 1) % 9;
}
const BAD_TARA = new Set([2, 4, 6]);

export const YONIS: Named[] = [
  { en: 'Horse', te: 'అశ్వం' },
  { en: 'Elephant', te: 'గజం' },
  { en: 'Sheep', te: 'మేక' },
  { en: 'Serpent', te: 'సర్పం' },
  { en: 'Dog', te: 'శునకం' },
  { en: 'Cat', te: 'మార్జాలం' },
  { en: 'Rat', te: 'మూషికం' },
  { en: 'Cow', te: 'గోవు' },
  { en: 'Buffalo', te: 'మహిషం' },
  { en: 'Tiger', te: 'వ్యాఘ్రం' },
  { en: 'Deer', te: 'మృగం' },
  { en: 'Monkey', te: 'వానరం' },
  { en: 'Mongoose', te: 'నకులం' },
  { en: 'Lion', te: 'సింహం' },
];
/** Yoni animal of each nakshatra. */
export const NAKSHATRA_YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
/** Yoni points, symmetric, in YONIS order. */
const YONI_POINTS = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 1, 3, 2, 1],
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
  [1, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
];
/** Sworn enemies (maha vaira): the Yoni porutham fails for these pairs. */
const YONI_ENEMIES: [number, number][] = [[0, 8], [1, 13], [2, 11], [3, 12], [3, 6], [4, 10], [5, 6], [7, 9]];
export function yoniEnemies(a: number, b: number): boolean {
  return YONI_ENEMIES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

export const GANAS: Named[] = [
  { en: 'Deva', te: 'దేవ' },
  { en: 'Manushya', te: 'మనుష్య' },
  { en: 'Rakshasa', te: 'రాక్షస' },
];
const DEVA = new Set([0, 4, 6, 7, 12, 14, 16, 21, 26]);
const RAKSHASA = new Set([2, 8, 9, 13, 15, 17, 18, 22, 23]);
export function ganaOf(nak: number): number {
  return DEVA.has(nak) ? 0 : RAKSHASA.has(nak) ? 2 : 1;
}
/** Gana points [bride][groom]. */
const GANA_POINTS = [
  [6, 6, 0],
  [5, 6, 0],
  [1, 0, 6],
];

export const NADIS: Named[] = [
  { en: 'Adi (Vata)', te: 'ఆది' },
  { en: 'Madhya (Pitta)', te: 'మధ్య' },
  { en: 'Antya (Kapha)', te: 'అంత్య' },
];
/** Nadi runs Adi, Madhya, Antya, Antya, Madhya, Adi … across the nakshatras. */
export function nadiOf(nak: number): number {
  return [0, 1, 2, 2, 1, 0][nak % 6];
}

export const RAJJUS: Named[] = [
  { en: 'Pada (feet)', te: 'పాద' },
  { en: 'Kati (waist)', te: 'కటి' },
  { en: 'Nabhi (navel)', te: 'నాభి' },
  { en: 'Kantha (neck)', te: 'కంఠ' },
  { en: 'Shiro (head)', te: 'శిరో' },
];
/** Rajju runs feet → head → feet in each group of nine stars. */
export function rajjuOf(nak: number): number {
  return [0, 1, 2, 3, 4, 3, 2, 1, 0][nak % 9];
}

/** Vedha (mutually obstructing) star pairs. Mrigashira, Chitra and Dhanishta obstruct each other. */
const VEDHA: [number, number][] = [
  [0, 17], [1, 16], [2, 15], [3, 14], [5, 21], [6, 20], [7, 19], [8, 18],
  [9, 26], [10, 25], [11, 24], [12, 23], [4, 13], [13, 22], [4, 22],
];
export function isVedha(a: number, b: number): boolean {
  return VEDHA.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

/** Signs that are vashya to each sign (South Indian Vasya porutham). */
const VASYA_SIGNS = [[4, 7], [3, 6], [5], [7, 8], [6], [2, 11], [5, 9], [3], [11], [0, 10], [0], [9]];

// ---------------------------------------------------------------- Planet friendship

/** Mutual natural relationship of two sign lords: 2 = both friends (or same lord), -2 = both enemies. */
function relation(a: Graha7, b: Graha7): [number, number] {
  return a === b ? [1, 1] : [NATURAL_RELATION[a][b], NATURAL_RELATION[b][a]];
}

/** Graha Maitri points from the two relationships (Muhurta Chintamani). */
export function grahaMaitriPoints(a: Graha7, b: Graha7): number {
  const [x, y] = relation(a, b);
  const key = [x, y].sort().join(',');
  const table: Record<string, number> = {
    '1,1': 5,
    '0,1': 4,
    '0,0': 3,
    '-1,1': 1,
    '-1,0': 0.5,
    '-1,-1': 0,
  };
  return table[key];
}

function lordOf(sign: number): Graha7 {
  return SIGN_LORD[sign] as Graha7;
}

// ---------------------------------------------------------------- Ashtakoota

export type KootaId = 'varna' | 'vashya' | 'tara' | 'yoni' | 'maitri' | 'gana' | 'bhakoot' | 'nadi';

export interface Koota {
  id: KootaId;
  max: number;
  points: number;
  /** Classification of bride and groom for this koota (display only). */
  bride: Named;
  groom: Named;
  /** A dosha (0 points in Bhakoot or Nadi, or Gana mismatch) and whether a classical exception cancels it. */
  dosha?: { cancelled: boolean; reason?: CancelReason };
}

export type CancelReason =
  | 'sameRashiDiffStar'
  | 'sameStarDiffRashi'
  | 'sameStarDiffPada'
  | 'lordsFriendly'
  | 'sameLord';

export interface Ashtakoota {
  kootas: Koota[];
  total: number;
  max: 36;
  verdict: 'excellent' | 'good' | 'average' | 'poor';
}

function verdictOf(total: number): Ashtakoota['verdict'] {
  if (total >= 33) return 'excellent';
  if (total >= 25) return 'good';
  if (total >= 18) return 'average';
  return 'poor';
}

export function ashtakoota(bride: MoonPos, groom: MoonPos): Ashtakoota {
  const kootas: Koota[] = [];

  // 1. Varna (1): the groom's varna should be equal to or higher than the bride's.
  const vb = varnaOf(bride.sign);
  const vg = varnaOf(groom.sign);
  kootas.push({ id: 'varna', max: 1, points: vg <= vb ? 1 : 0, bride: VARNAS[vb], groom: VARNAS[vg] });

  // 2. Vashya (2)
  const wb = vashyaOf(bride);
  const wg = vashyaOf(groom);
  kootas.push({ id: 'vashya', max: 2, points: VASHYA_POINTS[wb][wg], bride: VASHYAS[wb], groom: VASHYAS[wg] });

  // 3. Tara (3): 1.5 for each direction whose tara is not Vipat, Pratyak or Naidhana.
  const tGroom = taraOf(bride.nakshatra, groom.nakshatra); // groom's star counted from bride's
  const tBride = taraOf(groom.nakshatra, bride.nakshatra);
  const tara = (BAD_TARA.has(tGroom) ? 0 : 1.5) + (BAD_TARA.has(tBride) ? 0 : 1.5);
  kootas.push({ id: 'tara', max: 3, points: tara, bride: TARAS[tBride], groom: TARAS[tGroom] });

  // 4. Yoni (4)
  const yb = NAKSHATRA_YONI[bride.nakshatra];
  const yg = NAKSHATRA_YONI[groom.nakshatra];
  kootas.push({ id: 'yoni', max: 4, points: YONI_POINTS[yb][yg], bride: YONIS[yb], groom: YONIS[yg] });

  // 5. Graha Maitri (5): friendship of the Moon-sign lords.
  const lb = lordOf(bride.sign);
  const lg = lordOf(groom.sign);
  const maitri = grahaMaitriPoints(lb, lg);
  kootas.push({ id: 'maitri', max: 5, points: maitri, bride: planetName(lb), groom: planetName(lg) });

  // 6. Gana (6)
  const gb = ganaOf(bride.nakshatra);
  const gg = ganaOf(groom.nakshatra);
  const gana = GANA_POINTS[gb][gg];
  kootas.push({
    id: 'gana',
    max: 6,
    points: gana,
    bride: GANAS[gb],
    groom: GANAS[gg],
    // Commonly excused when the Moon-sign lords are friends or the same.
    dosha: gana <= 1 ? lordsException(lb, lg, maitri) : undefined,
  });

  // 7. Bhakoot (7): 2/12, 5/9 and 6/8 sign distances score 0.
  const d = countSigns(bride.sign, groom.sign);
  const bhakootBad = [2, 12, 5, 9, 6, 8].includes(d);
  kootas.push({
    id: 'bhakoot',
    max: 7,
    points: bhakootBad ? 0 : 7,
    bride: SIGNS[bride.sign],
    groom: SIGNS[groom.sign],
    dosha: bhakootBad ? lordsException(lb, lg, maitri) : undefined,
  });

  // 8. Nadi (8): the same nadi scores 0.
  const nb = nadiOf(bride.nakshatra);
  const ng = nadiOf(groom.nakshatra);
  kootas.push({
    id: 'nadi',
    max: 8,
    points: nb === ng ? 0 : 8,
    bride: NADIS[nb],
    groom: NADIS[ng],
    dosha: nb === ng ? nadiException(bride, groom) : undefined,
  });

  const total = kootas.reduce((s, k) => s + k.points, 0);
  return { kootas, total, max: 36, verdict: verdictOf(total) };
}

function lordsException(a: Graha7, b: Graha7, maitri: number): Koota['dosha'] {
  if (a === b) return { cancelled: true, reason: 'sameLord' };
  if (maitri >= 4) return { cancelled: true, reason: 'lordsFriendly' };
  return { cancelled: false };
}

/** Nadi dosha exceptions commonly applied (Muhurta Chintamani 6, with later commentaries). */
function nadiException(b: MoonPos, g: MoonPos): Koota['dosha'] {
  if (b.nakshatra === g.nakshatra && b.sign !== g.sign) return { cancelled: true, reason: 'sameStarDiffRashi' };
  if (b.sign === g.sign && b.nakshatra !== g.nakshatra) return { cancelled: true, reason: 'sameRashiDiffStar' };
  if (b.nakshatra === g.nakshatra && b.pada !== g.pada) return { cancelled: true, reason: 'sameStarDiffPada' };
  return { cancelled: false };
}

const PLANET_LABEL: Record<Graha7, Named> = {
  Su: { en: 'Sun', te: 'రవి' },
  Mo: { en: 'Moon', te: 'చంద్రుడు' },
  Ma: { en: 'Mars', te: 'కుజుడు' },
  Me: { en: 'Mercury', te: 'బుధుడు' },
  Ju: { en: 'Jupiter', te: 'గురువు' },
  Ve: { en: 'Venus', te: 'శుక్రుడు' },
  Sa: { en: 'Saturn', te: 'శని' },
};
function planetName(p: Graha7): Named {
  return PLANET_LABEL[p];
}

function ordinal(n: number): string {
  const suffix = n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th';
  return `${n}${suffix}`;
}
const fromBrideStar = (n: number): Named => ({ en: `${ordinal(n)} from the bride's star`, te: `వధువు నక్షత్రం నుండి ${n}వది` });
const fromBrideSign = (n: number): Named => ({ en: `${ordinal(n)} from the bride's sign`, te: `వధువు రాశి నుండి ${n}వది` });

// ---------------------------------------------------------------- Dasa Porutham

export type PoruthamId =
  | 'dinam'
  | 'ganam'
  | 'mahendram'
  | 'streeDeergham'
  | 'yoni'
  | 'rasi'
  | 'rasyadhipati'
  | 'vasya'
  | 'rajju'
  | 'vedha';

export type Agreement = 'good' | 'medium' | 'bad';

export interface Porutham {
  id: PoruthamId;
  result: Agreement;
  /** Supporting value shown with the result, e.g. the star count. */
  detail: Named;
}

export interface DasaPorutham {
  poruthams: Porutham[];
  /** Number agreeing, counting a medium result as a half. */
  score: number;
  /** Rajju and Vedha are treated as essential: either failing is a serious objection. */
  essentialFailed: boolean;
}

const pair = (a: Named, b: Named): Named => ({ en: `${a.en} · ${b.en}`, te: `${a.te} · ${b.te}` });

export function dasaPorutham(bride: MoonPos, groom: MoonPos): DasaPorutham {
  const b = bride.nakshatra;
  const g = groom.nakshatra;
  const count = countStars(b, g); // groom's star counted from the bride's
  const out: Porutham[] = [];

  // Dinam: count from the bride's star to the groom's; remainder (mod 9) 2, 4, 6, 8 or 0 agrees.
  // The same star agrees only when the padas differ (medium).
  const rem = count % 9;
  const dinam: Agreement = b === g ? (bride.pada !== groom.pada ? 'medium' : 'bad') : [2, 4, 6, 8, 0].includes(rem) ? 'good' : 'bad';
  out.push({ id: 'dinam', result: dinam, detail: fromBrideStar(count) });

  // Ganam: same gana best; Deva with Manushya acceptable; any pairing with Rakshasa fails.
  const gb = ganaOf(b);
  const gg = ganaOf(g);
  const ganam: Agreement = gb === gg ? 'good' : gb !== 2 && gg !== 2 ? 'medium' : 'bad';
  out.push({ id: 'ganam', result: ganam, detail: pair(GANAS[gb], GANAS[gg]) });

  // Mahendram: count 4, 7, 10, 13, 16, 19, 22 or 25.
  out.push({ id: 'mahendram', result: count % 3 === 1 && count > 1 ? 'good' : 'bad', detail: fromBrideStar(count) });

  // Stree Deergham: count above 13 agrees; above 9 is accepted by some (medium).
  out.push({ id: 'streeDeergham', result: count > 13 ? 'good' : count > 9 ? 'medium' : 'bad', detail: fromBrideStar(count) });

  // Yoni: fails only for sworn-enemy animals.
  const yb = NAKSHATRA_YONI[b];
  const yg = NAKSHATRA_YONI[g];
  out.push({
    id: 'yoni',
    result: yb === yg ? 'good' : yoniEnemies(yb, yg) ? 'bad' : 'medium',
    detail: pair(YONIS[yb], YONIS[yg]),
  });

  // Rasi: groom's sign counted from the bride's; same sign or beyond the 6th agrees, except the 8th (6/8).
  const sd = countSigns(bride.sign, groom.sign);
  out.push({ id: 'rasi', result: sd === 1 || (sd > 6 && sd !== 8) ? 'good' : 'bad', detail: fromBrideSign(sd) });

  // Rasyadhipati: sign lords friends (or the same) agree, neutral is medium, an enemy fails.
  const lb = lordOf(bride.sign);
  const lg = lordOf(groom.sign);
  const [x, y] = relation(lb, lg);
  out.push({
    id: 'rasyadhipati',
    result: x === -1 || y === -1 ? 'bad' : x === 1 && y === 1 ? 'good' : 'medium',
    detail: pair(PLANET_LABEL[lb], PLANET_LABEL[lg]),
  });

  // Vasya: one Moon sign is vashya to the other.
  const vasya =
    bride.sign === groom.sign || VASYA_SIGNS[bride.sign].includes(groom.sign) || VASYA_SIGNS[groom.sign].includes(bride.sign);
  out.push({ id: 'vasya', result: vasya ? 'good' : 'bad', detail: pair(SIGNS[bride.sign], SIGNS[groom.sign]) });

  // Rajju: both stars in the same rajju fails.
  const rb = rajjuOf(b);
  const rg = rajjuOf(g);
  out.push({
    id: 'rajju',
    result: rb === rg ? 'bad' : 'good',
    detail: pair(RAJJUS[rb], RAJJUS[rg]),
  });

  // Vedha: mutually obstructing stars fail.
  out.push({ id: 'vedha', result: isVedha(b, g) ? 'bad' : 'good', detail: pair(NAKSHATRAS[b], NAKSHATRAS[g]) });

  const score = out.reduce((s, p) => s + (p.result === 'good' ? 1 : p.result === 'medium' ? 0.5 : 0), 0);
  const essentialFailed = out.some((p) => (p.id === 'rajju' || p.id === 'vedha') && p.result === 'bad');
  return { poruthams: out, score, essentialFailed };
}

// ---------------------------------------------------------------- Kuja dosha

export interface KujaDosha {
  /** House of Mars counted from the lagna, Moon and Venus. */
  fromLagna: number;
  fromMoon: number;
  fromVenus: number;
  present: boolean;
  /** Mars in its own sign or exaltation, which most texts treat as cancelling the dosha. */
  cancelled: boolean;
}

/** Mars in the 1st, 2nd, 4th, 7th, 8th or 12th house from the lagna, Moon or Venus. */
export const KUJA_HOUSES = [1, 2, 4, 7, 8, 12];

export function kujaDosha(lagnaSign: number, signs: Record<PlanetId, number>): KujaDosha {
  const mars = signs.Ma;
  const from = (s: number) => countSigns(s, mars);
  const fromLagna = from(lagnaSign);
  const fromMoon = from(signs.Mo);
  const fromVenus = from(signs.Ve);
  const present = [fromLagna, fromMoon, fromVenus].some((h) => KUJA_HOUSES.includes(h));
  return { fromLagna, fromMoon, fromVenus, present, cancelled: present && [0, 7, 9].includes(mars) };
}
