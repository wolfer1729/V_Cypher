// Daily Panchangam for a civil date at a place: the five limbs with their
// start/end times across the Hindu day (sunrise to next sunrise), the lunar
// calendar (masa, samvatsara, ritu, ayana) and the muhurta timings
// (Rahu Kalam, Yamagandam, Gulika, Durmuhurtam, Varjyam, Amrita Kalam,
// Abhijit, Brahma Muhurta).

import { NAKSHATRA_SPAN, WEEKDAY_LORD, type PlanetId } from './constants';
import { bodyPosition, nextMoonEvent, nextSunEvent, norm, type AyanamsaId, type SunriseMode } from './ephemeris';
import { karanaIndex } from './panchanga';
import {
  AMRITA_GHATI,
  DURMUHURTA,
  GULIKA_PART,
  RAHU_PART,
  VARJYAM_GHATI,
  YAMA_PART,
  samvatsaraOf,
} from './calendar';
import { jdToLocal, localMidnightJd, weekdayOf, type Zone } from './time';

export type Limb = 'tithi' | 'nakshatra' | 'yoga' | 'karana' | 'moonSign' | 'sunSign';

const SPAN: Record<Limb, number> = {
  tithi: 12,
  nakshatra: NAKSHATRA_SPAN,
  yoga: NAKSHATRA_SPAN,
  karana: 6,
  moonSign: 30,
  sunSign: 30,
};

interface Ctx {
  ayanamsa: Exclude<AyanamsaId, 'tropical'>;
}

function sunMoon(jd: number, c: Ctx) {
  const s = bodyPosition(jd, 'Su', c.ayanamsa, 'true');
  const m = bodyPosition(jd, 'Mo', c.ayanamsa, 'true');
  return { sun: s.longitude, moon: m.longitude, sunSpeed: s.speed, moonSpeed: m.speed };
}

/** Angle that the limb measures, and how fast it grows (degrees/day). */
function limbAngle(jd: number, limb: Limb, c: Ctx): { angle: number; rate: number } {
  const p = sunMoon(jd, c);
  switch (limb) {
    case 'tithi':
    case 'karana':
      return { angle: norm(p.moon - p.sun), rate: p.moonSpeed - p.sunSpeed };
    case 'nakshatra':
    case 'moonSign':
      return { angle: p.moon, rate: p.moonSpeed };
    case 'yoga':
      return { angle: norm(p.moon + p.sun), rate: p.moonSpeed + p.sunSpeed };
    case 'sunSign':
      return { angle: p.sun, rate: p.sunSpeed };
  }
}

/** Moment near `guess` when the limb's angle equals `target` (Newton's method on the real speeds). */
function solve(limb: Limb, target: number, guess: number, c: Ctx): number {
  let t = guess;
  for (let i = 0; i < 30; i++) {
    const { angle, rate } = limbAngle(t, limb, c);
    const d = ((target - angle + 540) % 360) - 180; // signed difference in (-180, 180]
    if (Math.abs(d) < 1e-7) break;
    t += d / rate;
  }
  return t;
}

export interface Period {
  /** Limb index: tithi 0–29, nakshatra 0–26, yoga 0–26, karana half-tithi 0–59, sign 0–11. */
  index: number;
  start: number; // JD UT
  end: number; // JD UT
}

/** The period of a limb that contains `jd`. */
export function periodAt(limb: Limb, jd: number, c: Ctx): Period {
  const span = SPAN[limb];
  const { angle, rate } = limbAngle(jd, limb, c);
  const index = Math.floor(angle / span + 1e-12);
  const startTarget = index * span;
  const endTarget = norm((index + 1) * span);
  const start = solve(limb, startTarget, jd - (angle - startTarget) / rate, c);
  const end = solve(limb, endTarget, jd + ((index + 1) * span - angle) / rate, c);
  const count = Math.round(360 / span);
  return { index: index % count, start, end };
}

/** All periods of a limb that overlap [from, to). */
export function periodsBetween(limb: Limb, from: number, to: number, c: Ctx): Period[] {
  const out: Period[] = [];
  let p = periodAt(limb, from, c);
  out.push(p);
  while (p.end < to) {
    p = periodAt(limb, p.end + 1e-6, c);
    out.push(p);
  }
  return out;
}

export interface Span {
  start: number;
  end: number;
}

export interface DailyPanchangam {
  date: { year: number; month: number; day: number };
  zone: Zone;
  vara: number;
  varaLord: PlanetId;
  sunrise: number;
  sunset: number;
  nextSunrise: number;
  moonrise: number | null;
  moonset: number | null;
  tithis: Period[];
  nakshatras: Period[];
  yogas: Period[];
  karanas: (Period & { karana: number })[];
  moonSigns: Period[];
  sunSigns: Period[];
  /** Lunar month (Chaitra = 0) and whether it is an adhika (intercalary) month. */
  masa: { index: number; adhika: boolean };
  paksha: 0 | 1;
  ritu: number;
  ayana: 0 | 1;
  shaka: number;
  samvatsara: number;
  rahuKalam: Span;
  yamagandam: Span;
  gulikaKalam: Span;
  abhijit: Span | null;
  brahmaMuhurta: Span;
  durmuhurtam: Span[];
  varjyam: Span[];
  amritaKalam: Span[];
}

export interface DailyOptions {
  ayanamsa: AyanamsaId;
  sunrise: SunriseMode;
}

/** The new moon at or before `jd`, and the next one after it. */
function lunation(jd: number, c: Ctx): Span {
  const { angle } = limbAngle(jd, 'tithi', c);
  const start = solve('tithi', 0, jd - angle / 12.19, c);
  const end = solve('tithi', 0, start + 29.53, c);
  return { start, end };
}

/** Amanta month containing `jd`: named from the Sun's sign at the new moon that begins it. */
export function lunarMonth(jd: number, c: Ctx): { index: number; adhika: boolean } {
  const l = lunation(jd, c);
  const signAtStart = Math.floor(sunMoon(l.start, c).sun / 30);
  const signAtEnd = Math.floor(sunMoon(l.end, c).sun / 30);
  // Sun at Pisces when the month begins → Chaitra. No sankranti within the month → adhika.
  return { index: (signAtStart + 1) % 12, adhika: signAtStart === signAtEnd };
}

const between = (from: number, to: number, part: number, parts: number): Span => {
  const len = (to - from) / parts;
  return { start: from + (part - 1) * len, end: from + part * len };
};

export function computeDaily(
  date: { year: number; month: number; day: number },
  place: { latitude: number; longitude: number; zone: Zone },
  opts: DailyOptions,
): DailyPanchangam {
  const c: Ctx = { ayanamsa: opts.ayanamsa === 'tropical' ? 'lahiri' : opts.ayanamsa };
  const { latitude: lat, longitude: lon, zone } = place;
  const midnight = localMidnightJd(date.year, date.month, date.day, zone);

  const sunrise = nextSunEvent(midnight, lat, lon, 'rise', opts.sunrise) ?? midnight + 0.25;
  const sunset = nextSunEvent(sunrise, lat, lon, 'set', opts.sunrise) ?? sunrise + 0.5;
  const nextSunrise = nextSunEvent(sunset, lat, lon, 'rise', opts.sunrise) ?? sunrise + 1;
  const prevSunset = nextSunEvent(sunrise - 1, lat, lon, 'set', opts.sunrise) ?? sunrise - 0.5;
  const moonrise = nextMoonEvent(sunrise, lat, lon, 'rise');
  const moonset = nextMoonEvent(sunrise, lat, lon, 'set');

  const vara = weekdayOf(date.year, date.month, date.day);
  const tithis = periodsBetween('tithi', sunrise, nextSunrise, c);
  const nakshatras = periodsBetween('nakshatra', sunrise, nextSunrise, c);

  // Muhurta timings.
  const dayMuhurta = (sunset - sunrise) / 15;
  const nightMuhurta = (nextSunrise - sunset) / 15;
  const muhurta = (n: number): Span =>
    n <= 15
      ? { start: sunrise + (n - 1) * dayMuhurta, end: sunrise + n * dayMuhurta }
      : { start: sunset + (n - 16) * nightMuhurta, end: sunset + (n - 15) * nightMuhurta };
  const prevNightMuhurta = (sunrise - prevSunset) / 15;

  // Varjyam / Amrita Kalam: from every nakshatra that touches the day, including the one before sunrise.
  const nakForWindows = [periodAt('nakshatra', nakshatras[0].start - 1e-6, c), ...nakshatras];
  const window = (ghatis: number[]) =>
    nakForWindows
      .map((n) => {
        const len = n.end - n.start;
        const start = n.start + (ghatis[n.index] / 60) * len;
        return { start, end: start + (4 / 60) * len };
      })
      .filter((w) => w.end > sunrise && w.start < nextSunrise);

  // Calendar.
  const sunAtRise = sunMoon(sunrise, c).sun;
  const masa = lunarMonth(sunrise, c);
  const tithiAtRise = tithis[0].index;
  const shaka = date.year - (date.month <= 4 && masa.index >= 9 ? 79 : 78);
  const sunSignAtRise = Math.floor(sunAtRise / 30);

  return {
    date,
    zone,
    vara,
    varaLord: WEEKDAY_LORD[vara],
    sunrise,
    sunset,
    nextSunrise,
    moonrise: moonrise !== null && moonrise < nextSunrise ? moonrise : null,
    moonset: moonset !== null && moonset < nextSunrise ? moonset : null,
    tithis,
    nakshatras,
    yogas: periodsBetween('yoga', sunrise, nextSunrise, c),
    karanas: periodsBetween('karana', sunrise, nextSunrise, c).map((p) => ({ ...p, karana: karanaIndex(p.index) })),
    moonSigns: periodsBetween('moonSign', sunrise, nextSunrise, c),
    sunSigns: periodsBetween('sunSign', sunrise, nextSunrise, c),
    masa,
    paksha: tithiAtRise < 15 ? 0 : 1,
    ritu: Math.floor(masa.index / 2),
    // Uttarayana from Makara Sankranti (Sun entering sidereal Capricorn) to Karka Sankranti.
    ayana: sunSignAtRise >= 9 || sunSignAtRise <= 2 ? 0 : 1,
    shaka,
    samvatsara: samvatsaraOf(shaka),
    rahuKalam: between(sunrise, sunset, RAHU_PART[vara], 8),
    yamagandam: between(sunrise, sunset, YAMA_PART[vara], 8),
    gulikaKalam: between(sunrise, sunset, GULIKA_PART[vara], 8),
    // Abhijit is the 8th day muhurta; it is not used on Wednesdays.
    abhijit: vara === 3 ? null : muhurta(8),
    brahmaMuhurta: { start: sunrise - 2 * prevNightMuhurta, end: sunrise - prevNightMuhurta },
    durmuhurtam: DURMUHURTA[vara].map(muhurta),
    varjyam: window(VARJYAM_GHATI),
    amritaKalam: window(AMRITA_GHATI),
  };
}

export interface DaySummary {
  day: number;
  vara: number;
  tithi: number; // at sunrise
  nakshatra: number; // at sunrise
  /** Sun changes sign (sankranti) during this Hindu day: the new sign, else null. */
  sankranti: number | null;
  masa: { index: number; adhika: boolean };
}

/** Light-weight per-day summary for a month calendar. */
export function monthSummary(
  year: number,
  month: number,
  place: { latitude: number; longitude: number; zone: Zone },
  opts: DailyOptions,
): DaySummary[] {
  const c: Ctx = { ayanamsa: opts.ayanamsa === 'tropical' ? 'lahiri' : opts.ayanamsa };
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const out: DaySummary[] = [];
  for (let day = 1; day <= days; day++) {
    const midnight = localMidnightJd(year, month, day, place.zone);
    const rise = nextSunEvent(midnight, place.latitude, place.longitude, 'rise', opts.sunrise) ?? midnight + 0.25;
    const next = rise + 1;
    const p = sunMoon(rise, c);
    const sunSign = Math.floor(p.sun / 30);
    const sunNext = Math.floor(sunMoon(next, c).sun / 30);
    out.push({
      day,
      vara: weekdayOf(year, month, day),
      tithi: Math.floor(norm(p.moon - p.sun) / 12),
      nakshatra: Math.floor(p.moon / NAKSHATRA_SPAN) % 27,
      sankranti: sunNext !== sunSign ? sunNext : null,
      masa: lunarMonth(rise, c),
    });
  }
  return out;
}

/** Local wall-clock date of a JD, for "ends next day" labels. */
export function localDay(jd: number, zone: Zone): number {
  const l = jdToLocal(jd, zone);
  return Date.UTC(l.year, l.month - 1, l.day) / 86400000;
}
