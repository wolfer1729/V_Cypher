// Aadayam, Vyayam, Rajapujyam and Avamanam: the yearly numbers Telugu
// almanacs print for each rasi (Moon sign). Traditional almanac arithmetic,
// using the Ashtottari dasha years of the rasi lord and of the year's Raja
// (the lord of the weekday on which Ugadi falls):
//
//   Aadayam  = remainder of ((lord years + Raja years) × 3 + 5) ÷ 15
//   Vyayam   = remainder of (quotient of the above × 3 + 5) ÷ 15
//   Rajapujyam = remainder of ((rasi number + Raja years) × 3 + 5) ÷ 7   (0 → 7, quotient − 1)
//   Avamanam = remainder of (quotient of the above × 3 + 5) ÷ 7           (0 → 7)
//
// Checked against the published tables for Krodhi (2024), Viswavasu (2025)
// and Plavanga (2027).

import { SIGN_LORD, WEEKDAY_LORD, type PlanetId } from './constants';
import { samvatsaraOf } from './calendar';
import { lunarMonth, periodAt } from './daily';
import { nextSunEvent, type AyanamsaId, type SunriseMode } from './ephemeris';
import { jdToLocal, localMidnightJd, weekdayOf, type Zone } from './time';

/** Ashtottari dasha years (the nodes do not rule a rasi, so are not needed). */
const ASHTOTTARI: Partial<Record<PlanetId, number>> = { Su: 6, Mo: 15, Ma: 8, Me: 17, Ju: 19, Ve: 21, Sa: 10 };

export interface AadayaVyaya {
  aadayam: number;
  vyayam: number;
  rajapujyam: number;
  avamanam: number;
}

export function aadayaVyaya(rasi: number, raja: PlanetId): AadayaVyaya {
  const r = ASHTOTTARI[raja]!;
  const a = (ASHTOTTARI[SIGN_LORD[rasi]]! + r) * 3 + 5;
  const q1 = Math.floor(a / 15);
  const aadayam = a % 15;
  const vyayam = (q1 * 3 + 5) % 15;
  const b = (rasi + 1 + r) * 3 + 5;
  let q2 = Math.floor(b / 7);
  let rajapujyam = b % 7;
  if (rajapujyam === 0) {
    rajapujyam = 7;
    q2 -= 1;
  }
  const avamanam = (q2 * 3 + 5) % 7 || 7;
  return { aadayam, vyayam, rajapujyam, avamanam };
}

export interface TeluguYear {
  /** Gregorian year in which this Telugu year begins. */
  startYear: number;
  samvatsara: number;
  /** Ugadi (Chaitra Shukla Pratipada) as a local date, and its sunrise. */
  ugadi: { year: number; month: number; day: number };
  ugadiSunrise: number;
  /** Lord of Ugadi's weekday. */
  raja: PlanetId;
}

interface Where {
  latitude: number;
  longitude: number;
  zone: Zone;
}

function sunriseOn(d: { year: number; month: number; day: number }, p: Where, mode: SunriseMode): number {
  const mid = localMidnightJd(d.year, d.month, d.day, p.zone);
  return nextSunEvent(mid, p.latitude, p.longitude, 'rise', mode) ?? mid + 0.25;
}

/** Ugadi of a Gregorian year: the day whose sunrise falls in Chaitra Shukla Pratipada. */
export function ugadiOf(year: number, place: Where, ayanamsa: AyanamsaId, mode: SunriseMode): TeluguYear {
  const c = { ayanamsa: (ayanamsa === 'tropical' ? 'lahiri' : ayanamsa) as Exclude<AyanamsaId, 'tropical'> };
  // Walk new moons from mid-February until one starts Chaitra (Sun in Pisces at the new moon).
  let jd = localMidnightJd(year, 2, 10, place.zone);
  let pratipada = periodAt('tithi', jd, c);
  for (let i = 0; i < 4; i++) {
    // Move to the next new moon (start of tithi 0).
    while (pratipada.index !== 0) pratipada = periodAt('tithi', pratipada.end + 1e-4, c);
    if (lunarMonth(pratipada.start + 0.5, c).index === 0) break;
    pratipada = periodAt('tithi', pratipada.end + 1e-4, c);
  }
  const startLocal = jdToLocal(pratipada.start, place.zone);
  let day = { year: startLocal.year, month: startLocal.month, day: startLocal.day };
  let rise = sunriseOn(day, place, mode);
  if (rise < pratipada.start) {
    const next = jdToLocal(rise + 1, place.zone);
    const nextDay = { year: next.year, month: next.month, day: next.day };
    const nextRise = sunriseOn(nextDay, place, mode);
    // Pratipada at the next sunrise → that day; otherwise (kshaya) the day it began.
    if (nextRise < pratipada.end) {
      day = nextDay;
      rise = nextRise;
    }
  }
  const vara = weekdayOf(day.year, day.month, day.day);
  return { startYear: year, samvatsara: samvatsaraOf(year - 78), ugadi: day, ugadiSunrise: rise, raja: WEEKDAY_LORD[vara] };
}

/** The Telugu year containing a moment. */
export function teluguYearAt(jd: number, place: Where, ayanamsa: AyanamsaId, mode: SunriseMode): TeluguYear {
  const y = jdToLocal(jd, place.zone).year;
  const u = ugadiOf(y, place, ayanamsa, mode);
  return jd >= u.ugadiSunrise ? u : ugadiOf(y - 1, place, ayanamsa, mode);
}
