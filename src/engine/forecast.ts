// Day, month and year forecasts for a birth chart: transits from the natal
// Moon (Phaladeepika Ch. 26), tara bala, the running dashas and, for the year,
// the almanac's Aadayam–Vyayam numbers. Everything here is data; the plain
// wording lives in src/readings/forecast.ts.

import { SIGN_LORD, type PlanetId } from './constants';
import type { Chart, Place, Settings } from './chart';
import { computeDaily, type DailyPanchangam } from './daily';
import { runningPeriods, subPeriods, type DashaPeriod } from './dasha';
import { nextSunEvent, bodyPosition } from './ephemeris';
import { localMidnightJd, weekdayOf } from './time';
import {
  BAD_TARAS,
  gochara,
  housesRuled,
  positionsAt,
  saturnPhase,
  signSpans,
  starOf,
  taraBala,
  type SaturnPhase,
  type Tone,
  type Transit,
} from './transit';
import { aadayaVyaya, ugadiOf, type AadayaVyaya, type TeluguYear } from './aadaya';

export type YMD = { year: number; month: number; day: number };

const toneOf = (score: number, band = 2): Tone => (score >= band ? 'good' : score <= -band ? 'care' : 'mixed');
const val = (t: Tone) => (t === 'good' ? 1 : t === 'care' ? -1 : 0);

function natal(chart: Chart) {
  const moon = chart.planets.find((p) => p.id === 'Mo')!;
  return { moonSign: moon.sign, birthStar: moon.nakshatra };
}

// ---------------------------------------------------------------- dasha themes

const TRIKONA = [1, 5, 9];
const DUSTHANA = [6, 8, 12];
const STRONG = ['exalted', 'moolatrikona', 'own', 'great-friend', 'friend'];
const WEAK = ['debilitated', 'enemy', 'great-enemy'];

export interface DashaTheme {
  lord: PlanetId;
  /** Houses from the lagna that this period brings forward (ruled and occupied). */
  houses: number[];
  tone: Tone;
}

/** What a dasha lord's period is about: houses it rules and occupies (Phaladeepika Ch. 20), and how well placed it is. */
export function dashaTheme(chart: Chart, lord: PlanetId): DashaTheme {
  const p = chart.planets.find((x) => x.id === lord)!;
  const lagna = chart.lagna.sign;
  const node = lord === 'Ra' || lord === 'Ke';
  const ruled = node ? housesRuled(SIGN_LORD[p.sign], lagna) : housesRuled(lord, lagna);
  const houses = [...new Set([p.house, ...ruled])];
  let score = 0;
  if (node) {
    if ([3, 6, 10, 11].includes(p.house)) score += 1;
    if ([8, 12].includes(p.house)) score -= 1;
  } else {
    if (STRONG.includes(p.dignity) && !DUSTHANA.includes(p.house)) score += 1;
    if (WEAK.includes(p.dignity) || DUSTHANA.includes(p.house)) score -= 1;
    if (ruled.some((h) => TRIKONA.includes(h))) score += 1;
    if (ruled.length > 0 && ruled.every((h) => DUSTHANA.includes(h))) score -= 1;
  }
  return { lord, houses, tone: toneOf(score, 1) };
}

// ---------------------------------------------------------------- day

export interface DayForecast {
  date: YMD;
  daily: DailyPanchangam;
  /** Moon's transit at sunrise, and after it changes sign during the day (if it does). */
  moon: Transit;
  moonLater?: { from: number; transit: Transit };
  tara: number;
  taraLater?: { from: number; tara: number };
  chandrashtama: boolean;
  score: number;
  tone: Tone;
  dashas: DashaPeriod[];
  saturn: Transit;
  jupiter: Transit;
  saturnPhase: SaturnPhase;
}

export function dayForecast(chart: Chart, date: YMD, place: Place, settings: Settings): DayForecast {
  const { moonSign, birthStar } = natal(chart);
  const daily = computeDaily(date, place, { ayanamsa: settings.ayanamsa, sunrise: settings.sunrise });
  const at = (jd: number) => gochara(moonSign, positionsAt(jd, settings.ayanamsa, settings.node));
  const g = at(daily.sunrise);
  const moon = g.find((t) => t.id === 'Mo')!;
  const saturn = g.find((t) => t.id === 'Sa')!;
  const jupiter = g.find((t) => t.id === 'Ju')!;

  let moonLater: DayForecast['moonLater'];
  if (daily.moonSigns.length > 1) {
    const from = daily.moonSigns[1].start;
    moonLater = { from, transit: at(from + 1e-3).find((t) => t.id === 'Mo')! };
  }
  const tara = taraBala(birthStar, daily.nakshatras[0].index);
  const taraLater = daily.nakshatras.length > 1 ? { from: daily.nakshatras[1].start, tara: taraBala(birthStar, daily.nakshatras[1].index) } : undefined;

  const chandrashtama = moon.house === 8;
  let score = val(moon.effect) * 2 + (chandrashtama ? -1 : 0);
  score += tara === 6 ? -2 : BAD_TARAS.includes(tara) ? -1 : tara === 0 ? 0 : 1;
  return {
    date,
    daily,
    moon,
    moonLater,
    tara,
    taraLater,
    chandrashtama,
    score,
    tone: toneOf(score),
    dashas: runningPeriods(chart.dashas, daily.sunrise, 3),
    saturn,
    jupiter,
    saturnPhase: saturnPhase(saturn.house),
  };
}

// ---------------------------------------------------------------- month

export interface TransitSpan {
  start: number;
  end: number;
  transit: Transit;
}

export interface DayMark {
  day: number;
  vara: number;
  tone: Tone;
  score: number;
  moonHouse: number;
  tara: number;
  chandrashtama: boolean;
}

export interface MonthForecast {
  year: number;
  month: number;
  start: number;
  end: number;
  planets: { id: PlanetId; spans: TransitSpan[] }[];
  days: DayMark[];
  /** Antardasha and pratyantardasha periods that touch the month. */
  periods: DashaPeriod[];
  score: number;
  tone: Tone;
}

const WEIGHT: Record<PlanetId, number> = { Su: 1, Mo: 0, Ma: 1, Me: 0.5, Ju: 1.5, Ve: 0.5, Sa: 1.5, Ra: 0.5, Ke: 0.5 };
export const MONTH_PLANETS: PlanetId[] = ['Su', 'Ma', 'Me', 'Ve', 'Ju', 'Sa', 'Ra', 'Ke'];

/** Weighted transit score at one moment, plus the running antardasha lord's tone. */
function periodScore(chart: Chart, g: Transit[], jd: number): number {
  let s = 0;
  for (const t of g) s += WEIGHT[t.id] * val(t.effect);
  const antar = runningPeriods(chart.dashas, jd, 2)[1];
  if (antar) s += val(dashaTheme(chart, antar.lord).tone);
  return s;
}

function periodsTouching(chart: Chart, from: number, to: number, level: 2 | 3): DashaPeriod[] {
  const out: DashaPeriod[] = [];
  for (const m of chart.dashas) {
    if (m.end <= from || m.start >= to) continue;
    for (const a of subPeriods(m)) {
      if (a.end <= from || a.start >= to) continue;
      if (level === 2) out.push(a);
      else for (const p of subPeriods(a)) if (p.end > from && p.start < to) out.push(p);
    }
  }
  return out;
}

export function monthForecast(chart: Chart, year: number, month: number, place: Place, settings: Settings): MonthForecast {
  const { moonSign, birthStar } = natal(chart);
  const { ayanamsa, node } = settings;
  const start = localMidnightJd(year, month, 1, place.zone);
  const nextM = month === 12 ? { y: year + 1, m: 1 } : { y: year, m: month + 1 };
  const end = localMidnightJd(nextM.y, nextM.m, 1, place.zone);

  const planets = MONTH_PLANETS.map((id) => ({
    id,
    spans: signSpans(id, start, end, ayanamsa, node).map((s) => {
      const mid = (s.start + s.end) / 2;
      return { start: s.start, end: s.end, transit: gochara(moonSign, positionsAt(mid, ayanamsa, node)).find((t) => t.id === id)! };
    }),
  }));

  const days: DayMark[] = [];
  const nDays = Math.round(end - start);
  for (let d = 1; d <= nDays; d++) {
    const mid = localMidnightJd(year, month, d, place.zone);
    const rise = nextSunEvent(mid, place.latitude, place.longitude, 'rise', settings.sunrise) ?? mid + 0.25;
    const moonLon = bodyPosition(rise, 'Mo', ayanamsa, node).longitude;
    const g = gochara(moonSign, positionsAt(rise, ayanamsa, node));
    const moon = g.find((t) => t.id === 'Mo')!;
    const tara = taraBala(birthStar, starOf(moonLon));
    const chandrashtama = moon.house === 8;
    let score = val(moon.effect) * 2 + (chandrashtama ? -1 : 0);
    score += tara === 6 ? -2 : BAD_TARAS.includes(tara) ? -1 : tara === 0 ? 0 : 1;
    days.push({ day: d, vara: weekdayOf(year, month, d), tone: toneOf(score), score, moonHouse: moon.house, tara, chandrashtama });
  }

  const midJd = (start + end) / 2;
  const score = periodScore(chart, gochara(moonSign, positionsAt(midJd, ayanamsa, node)), midJd);
  return { year, month, start, end, planets, days, periods: periodsTouching(chart, start, end, 3), score, tone: toneOf(score, 1.5) };
}

// ---------------------------------------------------------------- year (Telugu year, Ugadi to Ugadi)

export interface MonthTone {
  year: number;
  month: number;
  tone: Tone;
  score: number;
  /** The most helpful and the most troubling fast-moving transit in that month. */
  best?: Transit;
  worst?: Transit;
}

export interface YearForecast {
  telugu: TeluguYear;
  next: TeluguYear;
  numbers: AadayaVyaya;
  slow: { id: PlanetId; spans: TransitSpan[] }[];
  /** Saturn phases during the year (Sade Sati etc.), with dates. */
  saturnPhases: { phase: Exclude<SaturnPhase, null>; start: number; end: number }[];
  antardashas: DashaPeriod[];
  months: MonthTone[];
  score: number;
  tone: Tone;
}

export const SLOW: PlanetId[] = ['Ju', 'Sa', 'Ra', 'Ke'];
const FAST: PlanetId[] = ['Su', 'Ma', 'Me', 'Ve'];

export function yearForecast(chart: Chart, startYear: number, place: Place, settings: Settings): YearForecast {
  const { moonSign } = natal(chart);
  const { ayanamsa, node, sunrise } = settings;
  const telugu = ugadiOf(startYear, place, ayanamsa, sunrise);
  const next = ugadiOf(startYear + 1, place, ayanamsa, sunrise);
  const from = telugu.ugadiSunrise;
  const to = next.ugadiSunrise;

  const slow = SLOW.map((id) => ({
    id,
    spans: signSpans(id, from, to, ayanamsa, node).map((s) => ({
      start: s.start,
      end: s.end,
      transit: gochara(moonSign, positionsAt((s.start + s.end) / 2, ayanamsa, node)).find((t) => t.id === id)!,
    })),
  }));
  const saturnPhases = slow
    .find((p) => p.id === 'Sa')!
    .spans.map((s) => ({ phase: saturnPhase(s.transit.house), start: s.start, end: s.end }))
    .filter((s): s is { phase: Exclude<SaturnPhase, null>; start: number; end: number } => s.phase !== null);

  const months: MonthTone[] = [];
  let y = telugu.ugadi.year;
  let m = telugu.ugadi.month;
  for (let i = 0; i < 13; i++) {
    const jd = localMidnightJd(y, m, 15, place.zone);
    if (jd > to + 15) break;
    const g = gochara(moonSign, positionsAt(jd, ayanamsa, node)).filter((t) => t.id !== 'Mo');
    const score = periodScore(chart, g, jd);
    // The slow planets are the same all year; name what changes from month to month.
    const ranked = g.filter((t) => FAST.includes(t.id)).sort((a, b) => val(b.effect) - val(a.effect));
    months.push({
      year: y,
      month: m,
      score,
      tone: toneOf(score, 1.5),
      best: val(ranked[0].effect) > 0 ? ranked[0] : undefined,
      worst: val(ranked[ranked.length - 1].effect) < 0 ? ranked[ranked.length - 1] : undefined,
    });
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  const score = months.reduce((s, x) => s + x.score, 0) / Math.max(1, months.length);
  return {
    telugu,
    next,
    numbers: aadayaVyaya(moonSign, telugu.raja),
    slow,
    saturnPhases,
    antardashas: periodsTouching(chart, from, to, 2),
    months,
    score,
    tone: toneOf(score, 1.5),
  };
}

