// The five limbs (pancha-anga) of time at a moment: tithi, vara, nakshatra,
// yoga, karana. Vara (weekday) runs from sunrise to sunrise, not midnight.

import { NAKSHATRA_SPAN, PADA_SPAN, WEEKDAY_LORD, type PlanetId } from './constants';
import { bodyPosition, nextSunEvent, norm, type AyanamsaId, type SunriseMode } from './ephemeris';
import { jdToLocal, localMidnightJd, weekdayOf, type Zone } from './time';

export interface PanchangaAt {
  /** 0–29: 0–14 Shukla Pratipada…Purnima, 15–29 Krishna Pratipada…Amavasya. */
  tithi: number;
  tithiElapsed: number; // fraction 0–1
  paksha: 0 | 1;
  nakshatra: number; // 0–26 (Moon)
  nakshatraElapsed: number;
  pada: number; // 1–4
  yoga: number; // 0–26
  yogaElapsed: number;
  /** 0–10 index into KARANAS. */
  karana: number;
  /** 0–59 half-tithi number, for reference. */
  karanaNumber: number;
}

export function panchangaFromLongitudes(sunLon: number, moonLon: number): PanchangaAt {
  const diff = norm(moonLon - sunLon);
  const tithiF = diff / 12;
  const tithi = Math.floor(tithiF);
  const nakF = moonLon / NAKSHATRA_SPAN;
  const nakshatra = Math.floor(nakF) % 27;
  const yogaF = norm(sunLon + moonLon) / NAKSHATRA_SPAN;
  const karanaNumber = Math.floor(diff / 6);
  return {
    tithi,
    tithiElapsed: tithiF - tithi,
    paksha: tithi < 15 ? 0 : 1,
    nakshatra,
    nakshatraElapsed: nakF - Math.floor(nakF),
    pada: (Math.floor(moonLon / PADA_SPAN) % 4) + 1,
    yoga: Math.floor(yogaF) % 27,
    yogaElapsed: yogaF - Math.floor(yogaF),
    karana: karanaIndex(karanaNumber),
    karanaNumber,
  };
}

/** Half-tithi 0 is Kimstughna; 1–56 cycle the 7 movable karanas; 57–59 are Shakuni, Chatushpada, Naga. */
export function karanaIndex(n: number): number {
  if (n === 0) return 10;
  if (n >= 57) return 7 + (n - 57);
  return (n - 1) % 7;
}

export function panchangaAt(jdUT: number, ayanamsa: AyanamsaId): PanchangaAt {
  const a = ayanamsa === 'tropical' ? 'lahiri' : ayanamsa; // nakshatras and yogas are always sidereal
  const sun = bodyPosition(jdUT, 'Su', a, 'true').longitude;
  const moon = bodyPosition(jdUT, 'Mo', a, 'true').longitude;
  return panchangaFromLongitudes(sun, moon);
}

export interface SunDay {
  /** Hindu weekday (sunrise to sunrise), 0 = Sunday. */
  vara: number;
  varaLord: PlanetId;
  sunrise: number | null; // JD UT of the sunrise that began this Hindu day
  sunset: number | null;
  nextSunrise: number | null;
  /** True when the moment falls between sunrise and sunset. */
  isDay: boolean;
}

/** The Hindu day (sunrise-to-sunrise) containing a moment at a place. */
export function sunDayAt(jdUT: number, lat: number, lon: number, zone: Zone, mode: SunriseMode): SunDay {
  const local = jdToLocal(jdUT, zone);
  const midnight = localMidnightJd(local.year, local.month, local.day, zone);
  let sunrise = nextSunEvent(midnight, lat, lon, 'rise', mode);
  let weekday = weekdayOf(local.year, local.month, local.day);
  if (sunrise !== null && jdUT < sunrise) {
    // Before today's sunrise: still the previous Hindu day.
    weekday = (weekday + 6) % 7;
    sunrise = nextSunEvent(midnight - 1, lat, lon, 'rise', mode);
  }
  const base = sunrise ?? midnight;
  const sunset = nextSunEvent(base, lat, lon, 'set', mode);
  const nextSunrise = nextSunEvent(base + 0.01, lat, lon, 'rise', mode);
  return {
    vara: weekday,
    varaLord: WEEKDAY_LORD[weekday],
    sunrise,
    sunset,
    nextSunrise,
    isDay: sunset !== null ? jdUT < sunset : true,
  };
}
