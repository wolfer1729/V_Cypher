// Life readings: what the birth chart promises for personal nature, career,
// money, marriage, children and home, and health, with the dasha periods that
// bring each area forward. Houses are whole-sign houses from the lagna.
//
//  * Nature: Phaladeepika Ch. 9 (the lagna and the Moon sign, 9.13).
//  * Career: Phaladeepika Ch. 5 (the navamsa lord of the 10th lord, 5.1–9).
//  * Marriage: Phaladeepika Ch. 10 (7th house, 7th lord, Venus; timing 10.13).
//  * House strength: lord placement and dignity, occupants and aspects — the
//    common rules behind Phaladeepika Ch. 8 and 15.
//
// Longevity is deliberately left out. The plain wording lives in src/readings/life.ts.

import { SIGN_LORD, type PlanetId } from './constants';
import { vargaChart, type Chart, type PlanetInfo } from './chart';
import { subPeriods, type DashaPeriod } from './dasha';
import { kujaDosha, type KujaDosha } from './matching';
import { findYogas, type YogaId } from './yogas';
import { dashaTheme } from './forecast';
import { houseFrom, type Tone } from './transit';

export type LifeArea = 'nature' | 'career' | 'money' | 'marriage' | 'family' | 'health';
export const LIFE_AREAS: LifeArea[] = ['nature', 'career', 'money', 'marriage', 'family', 'health'];

const KENDRA = [1, 4, 7, 10];
const TRIKONA = [1, 5, 9];
const DUSTHANA = [6, 8, 12];
const UPACHAYA = [3, 6, 10, 11];
const STRONG_DIGNITY = ['exalted', 'moolatrikona', 'own'];
const SEVEN: PlanetId[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];

const toneOf = (score: number, good = 1.5, care = -1): Tone => (score >= good ? 'good' : score <= care ? 'care' : 'mixed');

/** Whole-sign aspect (Parashara): every planet aspects the 7th; Mars also the 4th and 8th, Jupiter the 5th and 9th, Saturn the 3rd and 10th. */
const SPECIAL_ASPECTS: Partial<Record<PlanetId, number[]>> = { Ma: [4, 8], Ju: [5, 9], Sa: [3, 10] };
export function aspects(p: PlanetId, fromSign: number, toSign: number): boolean {
  if (p === 'Ra' || p === 'Ke') return false;
  const h = houseFrom(fromSign, toSign);
  return h === 7 || (SPECIAL_ASPECTS[p] ?? []).includes(h);
}

/** Dignity from the sign alone (used for the navamsa). */
export type SignDignity = 'exalted' | 'own' | 'debilitated' | null;
const EXALT_SIGN: Record<PlanetId, number> = { Su: 0, Mo: 1, Ma: 9, Me: 5, Ju: 3, Ve: 11, Sa: 6, Ra: 1, Ke: 7 };
export function signDignity(p: PlanetId, sign: number): SignDignity {
  if (EXALT_SIGN[p] === sign) return 'exalted';
  if ((EXALT_SIGN[p] + 6) % 12 === sign) return 'debilitated';
  if (SIGN_LORD[sign] === p && p !== 'Ra' && p !== 'Ke') return 'own';
  return null;
}

function waxing(chart: Chart): boolean {
  const su = chart.planets.find((p) => p.id === 'Su')!.longitude;
  const mo = chart.planets.find((p) => p.id === 'Mo')!.longitude;
  return (mo - su + 360) % 360 < 180;
}

/** Natural benefics: Jupiter, Venus, Mercury and a waxing Moon. */
function isBenefic(chart: Chart, p: PlanetId): boolean {
  return p === 'Ju' || p === 'Ve' || p === 'Me' || (p === 'Mo' && waxing(chart));
}

/** Dignity and combustion only: −1.5 … +1. */
function dignityScore(p: PlanetInfo): number {
  let s = 0;
  if (STRONG_DIGNITY.includes(p.dignity)) s += 1;
  else if (p.dignity === 'great-friend' || p.dignity === 'friend') s += 0.5;
  else if (p.dignity === 'enemy' || p.dignity === 'great-enemy') s -= 0.5;
  else if (p.dignity === 'debilitated') s -= 1;
  if (p.combust) s -= 0.5;
  return s;
}

/** A simple strength score for a planet: dignity, house and combustion. Roughly −2.5 … +1.5. */
export function planetScore(p: PlanetInfo): number {
  let s = dignityScore(p);
  if (DUSTHANA.includes(p.house)) s -= 1;
  else if (KENDRA.includes(p.house) || TRIKONA.includes(p.house)) s += 0.5;
  return s;
}

export type Strength = 'strong' | 'average' | 'weak';
export const strengthOf = (score: number): Strength => (score >= 1 ? 'strong' : score <= -1 ? 'weak' : 'average');

// ---------------------------------------------------------------- house strength

export interface HouseReport {
  house: number;
  sign: number;
  lord: PlanetId;
  /** House (from the lagna) where the lord sits. */
  lordHouse: number;
  lordStrength: Strength;
  occupants: PlanetId[];
  /** Planets aspecting the house (not counting occupants). */
  aspectedBy: PlanetId[];
  /** Jupiter occupies or aspects the house. */
  jupiter: boolean;
  score: number;
  tone: Tone;
}

export function houseReport(chart: Chart, house: number): HouseReport {
  const sign = (chart.lagna.sign + house - 1) % 12;
  const lord = SIGN_LORD[sign];
  const pl = (id: PlanetId) => chart.planets.find((p) => p.id === id)!;
  const L = pl(lord);
  let score = 0;

  // The lord: well placed in a kendra, trikona, the 2nd or the 11th; troubled in the 6th, 8th or 12th
  // unless it is in its own or exaltation sign there.
  if (DUSTHANA.includes(L.house)) score -= STRONG_DIGNITY.includes(L.dignity) ? 0 : 1;
  else if ([...KENDRA, ...TRIKONA, 2, 11].includes(L.house)) score += 1;
  score += Math.max(-1, dignityScore(L));

  // Occupants: benefics and planets in their own or exaltation sign help; malefics hurt, except in the
  // upachaya houses (3, 6, 10, 11) where they do well.
  const occupants = chart.planets.filter((p) => p.house === house).map((p) => p.id);
  for (const id of occupants) {
    const p = pl(id);
    if (STRONG_DIGNITY.includes(p.dignity)) score += 1;
    else if (p.dignity === 'debilitated') score -= 1;
    else if (isBenefic(chart, id)) score += 1;
    else score += UPACHAYA.includes(house) ? 0.5 : -1;
  }

  // Aspects: Jupiter's is the great protector; Venus, Mercury and a waxing Moon help a little;
  // Saturn and Mars weigh on a house unless it is an upachaya.
  const aspectedBy = SEVEN.filter((id) => !occupants.includes(id) && aspects(id, pl(id).sign, sign));
  for (const id of aspectedBy) {
    if (id === 'Ju') score += 1;
    else if (isBenefic(chart, id)) score += 0.5;
    else if ((id === 'Sa' || id === 'Ma') && !UPACHAYA.includes(house)) score -= 0.5;
  }
  const jupiter = occupants.includes('Ju') || aspectedBy.includes('Ju');

  return { house, sign, lord, lordHouse: L.house, lordStrength: strengthOf(planetScore(L)), occupants, aspectedBy, jupiter, score, tone: toneOf(score) };
}

// ---------------------------------------------------------------- periods

export interface LifePeriod {
  /** The antardasha (bhukti). */
  period: DashaPeriod;
  tone: Tone;
  /** Running now. */
  now: boolean;
  /** The mahadasha lord points to the same area too, making it stronger. */
  both: boolean;
}

const YEAR = 365.25;

/** Antardashas between `from` and `to` whose lord matches, with the mahadasha lord as a booster. */
function periodsWhere(chart: Chart, from: number, to: number, match: (lord: PlanetId) => boolean, limit = 5): LifePeriod[] {
  const out: LifePeriod[] = [];
  for (const m of chart.dashas) {
    if (m.end <= from || m.start >= to) continue;
    for (const a of subPeriods(m)) {
      if (a.end <= from || a.start >= to || !match(a.lord)) continue;
      out.push({ period: a, tone: dashaTheme(chart, a.lord).tone, now: a.start <= from && a.end > from, both: match(m.lord) });
    }
  }
  return out.slice(0, limit);
}

const themeHas = (chart: Chart, houses: number[]) => (lord: PlanetId) => dashaTheme(chart, lord).houses.some((h) => houses.includes(h));

// ---------------------------------------------------------------- the areas

export interface NatureReading {
  lagnaSign: number;
  moonSign: number;
  lagnaLord: PlanetId;
  lagnaLordHouse: number;
  lagnaLordStrength: Strength;
  moonStrength: Strength;
  waxingMoon: boolean;
  /** The best and the most troubled of the seven planets. */
  strongest: PlanetId;
  weakest: PlanetId;
  /** The planet to strengthen with a remedy, when the area needs it. */
  remedy?: PlanetId;
  tone: Tone;
}

export interface CareerReading {
  house: HouseReport;
  /** The strongest of the lagna, Moon and Sun, from which the 10th is counted (5.1). */
  from: 'lagna' | 'Mo' | 'Su';
  tenthSign: number;
  tenthLord: PlanetId;
  /** Navamsa sign of the 10th lord, and its lord: the kind of work (5.2–8). */
  navamsaSign: number;
  fieldLord: PlanetId;
  fieldStrength: Strength;
  /** Planets in the 10th from the lagna or the Moon (whichever is stronger): through whom money comes (5.1). */
  helpers: PlanetId[];
  /** 5.9: 'home' when the 10th is held or seen by its own lord or the navamsa is a fixed sign; 'away' when other planets hold or see it. */
  place: 'home' | 'away' | null;
  periods: LifePeriod[];
  /** The planet to strengthen with a remedy, when the area needs it. */
  remedy?: PlanetId;
  tone: Tone;
}

export interface MoneyReading {
  second: HouseReport;
  eleventh: HouseReport;
  yogas: YogaId[];
  /** Kemadruma without cancellation. */
  kemadruma: boolean;
  periods: LifePeriod[];
  /** The planet to strengthen with a remedy, when the area needs it. */
  remedy?: PlanetId;
  tone: Tone;
}

export type MarriageReason = 'in7' | 'aspects7' | 'lord7' | 'karaka';

export interface MarriageReading {
  house: HouseReport;
  /** Venus, or Jupiter for a woman. */
  karaka: PlanetId;
  karakaStrength: Strength;
  /** Navamsa dignity of the 7th lord and the karaka. */
  lordD9: SignDignity;
  karakaD9: SignDignity;
  kuja: KujaDosha;
  /** Saturn in or aspecting the 7th, or with the 7th lord: marriage tends to come later and last. */
  late: boolean;
  /** The planet that describes the partner: the strongest occupant of the 7th, else the 7th lord. */
  partner: PlanetId;
  periods: (LifePeriod & { reasons: MarriageReason[] })[];
  /** The planet to strengthen with a remedy, when the area needs it. */
  remedy?: PlanetId;
  tone: Tone;
}

export interface FamilyReading {
  children: HouseReport;
  home: HouseReport;
  jupiterStrength: Strength;
  childPeriods: LifePeriod[];
  homePeriods: LifePeriod[];
  /** The planet to strengthen with a remedy, when the area needs it. */
  remedy?: PlanetId;
  tone: Tone;
}

export interface HealthReading {
  lagna: HouseReport;
  sixth: HouseReport;
  vitality: Strength;
  /** Planets whose body areas need watching. */
  watch: PlanetId[];
  /** Periods to take extra care (lords tied to the 6th or 8th and poorly placed). */
  carePeriods: LifePeriod[];
  /** The planet to strengthen with a remedy, when the area needs it. */
  remedy?: PlanetId;
  tone: Tone;
}

export interface LifeReading {
  nature: NatureReading;
  career: CareerReading;
  money: MoneyReading;
  marriage: MarriageReading;
  family: FamilyReading;
  health: HealthReading;
}

/** Years of age before which an area's periods are not listed. */
const MIN_AGE: Record<'career' | 'money' | 'marriage' | 'children' | 'home' | 'health', number> = {
  career: 18,
  money: 18,
  marriage: 18,
  children: 21,
  home: 18,
  health: 0,
};

export function lifeReading(chart: Chart, now: number, years = 15): LifeReading {
  const pl = (id: PlanetId) => chart.planets.find((p) => p.id === id)!;
  const score = (id: PlanetId) => planetScore(pl(id));
  /** The weakest of the candidates, if the area is not already good or one of them is weak. */
  const pickRemedy = (tone: Tone, ...ids: PlanetId[]): PlanetId | undefined => {
    const sorted = [...new Set(ids)].sort((a, b) => score(a) - score(b));
    if (!sorted.length) return undefined;
    return tone !== 'good' || score(sorted[0]) <= -1 ? sorted[0] : undefined;
  };
  const lagna = chart.lagna.sign;
  const to = now + years * YEAR;
  const fromAge = (k: keyof typeof MIN_AGE) => Math.max(now, chart.jd + MIN_AGE[k] * YEAR);
  const wax = waxing(chart);
  const moonScore = score('Mo') + (wax ? 0.5 : -0.5);

  // ---- nature (Ch. 9)
  const l1 = SIGN_LORD[lagna];
  const ranked = [...SEVEN].sort((a, b) => score(b) - score(a));
  const lagnaH = houseReport(chart, 1);
  const nature: NatureReading = {
    lagnaSign: lagna,
    moonSign: pl('Mo').sign,
    lagnaLord: l1,
    lagnaLordHouse: pl(l1).house,
    lagnaLordStrength: strengthOf(score(l1)),
    moonStrength: strengthOf(moonScore),
    waxingMoon: wax,
    strongest: ranked[0],
    weakest: ranked[ranked.length - 1],
    tone: toneOf(lagnaH.score / 2 + score(l1) / 2 + moonScore / 2, 1, -0.75),
  };
  nature.remedy = pickRemedy(nature.tone, l1, 'Mo', nature.weakest);

  // ---- career (Ch. 5)
  // The strongest of the lagna (by its lord), the Moon and the Sun; ties go to the lagna.
  const lagnaStrength = score(l1) + 0.25;
  const refs: ['lagna' | 'Mo' | 'Su', number, number][] = [
    ['lagna', lagna, lagnaStrength],
    ['Mo', pl('Mo').sign, moonScore],
    ['Su', pl('Su').sign, score('Su')],
  ];
  const best = refs.reduce((a, b) => (b[2] > a[2] ? b : a));
  const tenthSign = (best[1] + 9) % 12;
  const tenthLord = SIGN_LORD[tenthSign];
  const d9 = vargaChart(chart, 'D9');
  const navamsaSign = d9.signs[tenthLord];
  const fieldLord = SIGN_LORD[navamsaSign];
  // 5.1: the planet in the 10th from the lagna or the Moon, whichever is stronger.
  const helperFrom = moonScore > lagnaStrength ? pl('Mo').sign : lagna;
  const helpers = SEVEN.filter((id) => houseFrom(helperFrom, pl(id).sign) === 10);
  // 5.9: own country or away.
  const holdsOrSees = (id: PlanetId) => pl(id).sign === tenthSign || aspects(id, pl(id).sign, tenthSign);
  const others = SEVEN.filter((id) => id !== tenthLord && holdsOrSees(id));
  const place = holdsOrSees(tenthLord) || navamsaSign % 3 === 1 ? 'home' : others.length ? 'away' : null;
  const tenth = houseReport(chart, 10);
  const fieldStrength = strengthOf(score(fieldLord));
  const career: CareerReading = {
    house: tenth,
    from: best[0],
    tenthSign,
    tenthLord,
    navamsaSign,
    fieldLord,
    fieldStrength,
    helpers,
    place,
    periods: periodsWhere(chart, fromAge('career'), to, themeHas(chart, [10])),
    tone: toneOf(tenth.score + (fieldStrength === 'strong' ? 1 : fieldStrength === 'weak' ? -1 : 0)),
  };
  career.remedy = pickRemedy(career.tone, tenth.lord, fieldLord);

  // ---- money: the 2nd (savings, family wealth) and the 11th (income), with the wealth yogas
  const yogas = findYogas(chart);
  const WEALTH: YogaId[] = ['vasumati', 'adhi', 'durudhara', 'sunapha', 'anapha', 'gajaKesari', 'mahaParivartana', 'rajaYoga', 'malavya', 'hamsa'];
  const wealthYogas = yogas.filter((y) => !y.cancelled && WEALTH.includes(y.id)).map((y) => y.id);
  const kemadruma = yogas.some((y) => y.id === 'kemadruma' && !y.cancelled);
  const second = houseReport(chart, 2);
  const eleventh = houseReport(chart, 11);
  const moneyScore = (second.score + eleventh.score) / 2 + Math.min(2, wealthYogas.length) * 0.5 - (kemadruma ? 1 : 0);
  const money: MoneyReading = {
    second,
    eleventh,
    yogas: wealthYogas,
    kemadruma,
    periods: periodsWhere(chart, fromAge('money'), to, themeHas(chart, [2, 11])),
    tone: toneOf(moneyScore),
  };
  money.remedy = pickRemedy(money.tone, second.lord, eleventh.lord);

  // ---- marriage (Ch. 10)
  const seventh = houseReport(chart, 7);
  const karaka: PlanetId = chart.input.gender === 'female' ? 'Ju' : 'Ve';
  const kuja = kujaDosha(lagna, Object.fromEntries(chart.planets.map((p) => [p.id, p.sign])) as Record<PlanetId, number>);
  const l7 = seventh.lord;
  const late = seventh.occupants.includes('Sa') || seventh.aspectedBy.includes('Sa') || (l7 !== 'Sa' && pl('Sa').sign === pl(l7).sign);
  const partner = seventh.occupants.length ? [...seventh.occupants].sort((a, b) => score(b) - score(a))[0] : l7;
  // 10.13: the dasha of a planet in the 7th, aspecting the 7th, or the 7th lord; Venus (the karaka) as well.
  const reasons = (lord: PlanetId): MarriageReason[] => {
    const r: MarriageReason[] = [];
    if (seventh.occupants.includes(lord)) r.push('in7');
    if (seventh.aspectedBy.includes(lord)) r.push('aspects7');
    if (lord === l7) r.push('lord7');
    if (lord === karaka || lord === 'Ve') r.push('karaka');
    return r;
  };
  const karakaStrength = strengthOf(score(karaka));
  const kujaWeight = kuja.present && !kuja.cancelled ? 0.5 : 0;
  const marriage: MarriageReading = {
    house: seventh,
    karaka,
    karakaStrength,
    lordD9: signDignity(l7, d9.signs[l7]),
    karakaD9: signDignity(karaka, d9.signs[karaka]),
    kuja,
    late,
    partner,
    periods: periodsWhere(chart, fromAge('marriage'), to, (l) => reasons(l).length > 0, 6).map((p) => ({ ...p, reasons: reasons(p.period.lord) })),
    tone: toneOf(seventh.score + (karakaStrength === 'strong' ? 1 : karakaStrength === 'weak' ? -1 : 0) - kujaWeight),
  };
  marriage.remedy = pickRemedy(marriage.tone, karaka, l7);

  // ---- children (5th) and home (4th), with Jupiter as the karaka for children
  const fifth = houseReport(chart, 5);
  const fourth = houseReport(chart, 4);
  const jupiterStrength = strengthOf(score('Ju'));
  const family: FamilyReading = {
    children: fifth,
    home: fourth,
    jupiterStrength,
    childPeriods: periodsWhere(chart, fromAge('children'), to, (l) => l === 'Ju' || themeHas(chart, [5])(l), 4),
    homePeriods: periodsWhere(chart, fromAge('home'), to, themeHas(chart, [4]), 4),
    tone: toneOf((fifth.score + fourth.score) / 2 + (jupiterStrength === 'strong' ? 1 : jupiterStrength === 'weak' ? -1 : 0)),
  };
  family.remedy = pickRemedy(family.tone, 'Ju', fifth.lord, fourth.lord);

  // ---- health: the lagna and its lord (vitality), the Sun and Moon, and the 6th house
  const sixth = houseReport(chart, 6);
  const vitalityScore = (score(l1) + score('Su') + moonScore) / 3 + lagnaH.score / 3;
  const weakOnes = [...SEVEN].filter((id) => score(id) <= -1 || pl(id).dignity === 'debilitated').sort((a, b) => score(a) - score(b));
  const nodes = (['Ra', 'Ke'] as PlanetId[]).filter((id) => [1, 6, 8].includes(pl(id).house));
  const watch = [...new Set([...weakOnes, ...nodes, ...(weakOnes.length ? [] : [sixth.lord])])].slice(0, 3);
  const health: HealthReading = {
    lagna: lagnaH,
    sixth,
    vitality: strengthOf(vitalityScore),
    watch,
    carePeriods: periodsWhere(chart, fromAge('health'), to, (l) => dashaTheme(chart, l).tone === 'care' && themeHas(chart, [6, 8])(l), 4),
    tone: toneOf(vitalityScore, 1, -0.75),
  };
  health.remedy = pickRemedy(health.tone, l1, 'Su', ...watch.filter((id) => SEVEN.includes(id)));

  return { nature, career, money, marriage, family, health };
}
