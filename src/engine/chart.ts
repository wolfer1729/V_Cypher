// Birth chart (Jathakam) computation: positions, houses, dignities,
// nakshatras, birth panchanga and Vimshottari dasha.

import { NAKSHATRA_SPAN, PADA_SPAN, PLANETS, SIGN_LORD, nakshatraLord, type PlanetId } from './constants';
import {
  ascendant,
  ayanamsa as ayanamsaValue,
  bodyPosition,
  midheaven,
  norm,
  type AyanamsaId,
  type NodeType,
  type SunriseMode,
} from './ephemeris';
import { dignityOf, isCombust, type Dignity } from './dignity';
import { dashaBalance, mahadashas, type DashaBalance, type DashaPeriod, type DashaYear } from './dasha';
import { panchangaFromLongitudes, sunDayAt, type PanchangaAt, type SunDay } from './panchanga';
import { localToUtcMs, offsetForLocal, utcMsToJd, type LocalDateTime, type Zone } from './time';
import { vargaSign, type VargaId } from './varga';

export interface Place {
  name: string;
  latitude: number; // north positive
  longitude: number; // east positive
  zone: Zone;
}

export interface BirthInput {
  name: string;
  gender: 'male' | 'female' | 'other';
  local: LocalDateTime;
  place: Place;
}

export interface Settings {
  ayanamsa: AyanamsaId;
  node: NodeType;
  dashaYear: DashaYear;
  sunrise: SunriseMode;
}

export const DEFAULT_SETTINGS: Settings = {
  ayanamsa: 'lahiri',
  node: 'true',
  dashaYear: 365.25,
  sunrise: 'upper-limb',
};

export interface PointInfo {
  longitude: number;
  sign: number;
  degInSign: number;
  nakshatra: number;
  pada: number;
  nakshatraLord: PlanetId;
}

export interface PlanetInfo extends PointInfo {
  id: PlanetId;
  speed: number;
  retrograde: boolean;
  combust: boolean;
  dignity: Dignity;
  /** Whole-sign house from the lagna, 1–12. */
  house: number;
}

export interface Chart {
  input: BirthInput;
  settings: Settings;
  jd: number; // UT
  utcOffsetMinutes: number;
  ayanamsa: number;
  lagna: PointInfo;
  midheaven: number;
  planets: PlanetInfo[];
  panchanga: PanchangaAt;
  sunDay: SunDay;
  dashaBalance: DashaBalance;
  dashas: DashaPeriod[];
}

export function pointInfo(longitude: number): PointInfo {
  const lon = norm(longitude);
  const sign = Math.floor(lon / 30);
  const nak = Math.floor(lon / NAKSHATRA_SPAN) % 27;
  return {
    longitude: lon,
    sign,
    degInSign: lon - sign * 30,
    nakshatra: nak,
    pada: (Math.floor(lon / PADA_SPAN) % 4) + 1,
    nakshatraLord: nakshatraLord(nak),
  };
}

export function computeChart(input: BirthInput, settings: Settings = DEFAULT_SETTINGS): Chart {
  const { local, place } = input;
  const utcOffsetMinutes = offsetForLocal(local, place.zone);
  const jd = utcMsToJd(localToUtcMs(local, place.zone));
  const a = settings.ayanamsa;

  const lagnaLon = ascendant(jd, place.latitude, place.longitude, a);
  const lagna = pointInfo(lagnaLon);

  const raw = PLANETS.map((id) => ({ id, ...bodyPosition(jd, id, a, settings.node) }));
  const signs = Object.fromEntries(raw.map((r) => [r.id, Math.floor(r.longitude / 30)])) as Record<PlanetId, number>;
  const sunLon = raw[0].longitude;

  const planets: PlanetInfo[] = raw.map((r) => {
    const info = pointInfo(r.longitude);
    const isNode = r.id === 'Ra' || r.id === 'Ke';
    const retrograde = isNode ? true : r.speed < 0;
    return {
      ...info,
      id: r.id,
      speed: r.speed,
      retrograde,
      combust: r.id !== 'Su' && isCombust(r.id, r.longitude, sunLon, retrograde),
      dignity: dignityOf(r.id, r.longitude, signs),
      house: ((info.sign - lagna.sign + 12) % 12) + 1,
    };
  });

  const moonLon = raw[1].longitude;
  // Panchanga limbs use sidereal Sun/Moon; with a tropical setting fall back to Lahiri for nakshatras.
  const pSun = a === 'tropical' ? bodyPosition(jd, 'Su', 'lahiri', settings.node).longitude : sunLon;
  const pMoon = a === 'tropical' ? bodyPosition(jd, 'Mo', 'lahiri', settings.node).longitude : moonLon;

  return {
    input,
    settings,
    jd,
    utcOffsetMinutes,
    ayanamsa: ayanamsaValue(jd, a),
    lagna,
    midheaven: midheaven(jd, place.latitude, place.longitude, a),
    planets,
    panchanga: panchangaFromLongitudes(pSun, pMoon),
    sunDay: sunDayAt(jd, place.latitude, place.longitude, place.zone, settings.sunrise),
    dashaBalance: dashaBalance(pMoon),
    dashas: mahadashas(jd, pMoon, settings.dashaYear),
  };
}

export interface VargaChart {
  varga: VargaId;
  lagnaSign: number;
  /** Sign of each planet in this varga. */
  signs: Record<PlanetId, number>;
}

export function vargaChart(chart: Chart, varga: VargaId): VargaChart {
  const signs = Object.fromEntries(chart.planets.map((p) => [p.id, vargaSign(p.longitude, varga)])) as Record<PlanetId, number>;
  return { varga, lagnaSign: vargaSign(chart.lagna.longitude, varga), signs };
}

/** Planets grouped by sign (0–11), in the standard order. */
export function planetsBySign(v: VargaChart): PlanetId[][] {
  const out: PlanetId[][] = Array.from({ length: 12 }, () => []);
  for (const p of PLANETS) out[v.signs[p]].push(p);
  return out;
}

export function lordOfHouse(lagnaSign: number, house: number): PlanetId {
  return SIGN_LORD[(lagnaSign + house - 1) % 12];
}
