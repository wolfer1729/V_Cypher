// Thin wrapper over Swiss Ephemeris (WebAssembly, built-in Moshier ephemeris,
// fully offline). All longitudes returned here are sidereal unless named
// "tropical".

import {
  SwissEphemeris,
  Planet,
  LunarPoint,
  SiderealMode,
  CalculationFlag,
  RiseTransitFlag,
} from '@swisseph/browser';
import type { PlanetId } from './constants';

export type AyanamsaId = 'lahiri' | 'raman' | 'kp' | 'yukteshwar' | 'jnbhasin' | 'tropical';
export type NodeType = 'true' | 'mean';
/** How sunrise is defined: standard astronomical, or the traditional Hindu centre-of-disc without refraction. */
export type SunriseMode = 'upper-limb' | 'disc-centre';

const AYANAMSA_MODE: Record<Exclude<AyanamsaId, 'tropical'>, number> = {
  lahiri: SiderealMode.Lahiri,
  raman: SiderealMode.Raman,
  kp: SiderealMode.Krishnamurti,
  yukteshwar: SiderealMode.Yukteshwar,
  jnbhasin: SiderealMode.JNBhasin,
};

const BODY: Record<Exclude<PlanetId, 'Ra' | 'Ke'>, number> = {
  Su: Planet.Sun,
  Mo: Planet.Moon,
  Ma: Planet.Mars,
  Me: Planet.Mercury,
  Ju: Planet.Jupiter,
  Ve: Planet.Venus,
  Sa: Planet.Saturn,
};

// Swiss Ephemeris rise/set bit flags (swephexp.h).
const BIT_DISC_CENTER = 256;
const BIT_NO_REFRACTION = 512;
const BIT_GEOCTR_NO_ECL_LAT = 128;

let swe: SwissEphemeris | null = null;
let initPromise: Promise<SwissEphemeris> | null = null;
let currentAyanamsa: AyanamsaId | null = null;

/** Load the WebAssembly module once. `wasmUrl` is only needed outside a bundler (tests). */
export function initEphemeris(wasmUrl?: string): Promise<SwissEphemeris> {
  if (swe) return Promise.resolve(swe);
  if (!initPromise) {
    initPromise = (async () => {
      const s = new SwissEphemeris();
      await s.init(wasmUrl);
      swe = s;
      return s;
    })();
  }
  return initPromise;
}

function get(): SwissEphemeris {
  if (!swe) throw new Error('Ephemeris not initialised: call initEphemeris() first');
  return swe;
}

function useAyanamsa(a: AyanamsaId) {
  if (a === 'tropical' || a === currentAyanamsa) return;
  get().setSiderealMode(AYANAMSA_MODE[a]);
  currentAyanamsa = a;
}

const BASE = CalculationFlag.MoshierEphemeris | CalculationFlag.Speed;

function flags(a: AyanamsaId) {
  return a === 'tropical' ? BASE : BASE | CalculationFlag.Sidereal;
}

export interface BodyPosition {
  longitude: number; // degrees 0–360
  latitude: number;
  speed: number; // degrees/day, negative = retrograde
}

export function julianDayUT(year: number, month: number, day: number, hourUT: number): number {
  return get().julianDay(year, month, day, hourUT);
}

/** True ayanamsa (with nutation) at a moment: the value actually subtracted from tropical longitudes. */
export function ayanamsa(jdUT: number, a: AyanamsaId): number {
  if (a === 'tropical') return 0;
  useAyanamsa(a);
  return get().getAyanamsaExUt(jdUT, CalculationFlag.MoshierEphemeris);
}

export function bodyPosition(jdUT: number, p: PlanetId, a: AyanamsaId, node: NodeType): BodyPosition {
  useAyanamsa(a);
  const s = get();
  if (p === 'Ra' || p === 'Ke') {
    const r = s.calculatePosition(jdUT, node === 'true' ? LunarPoint.TrueNode : LunarPoint.MeanNode, flags(a));
    const lon = p === 'Ra' ? r.longitude : norm(r.longitude + 180);
    return { longitude: lon, latitude: 0, speed: r.longitudeSpeed };
  }
  const r = s.calculatePosition(jdUT, BODY[p], flags(a));
  return { longitude: norm(r.longitude), latitude: r.latitude, speed: r.longitudeSpeed };
}

/** Sidereal ascendant (lagna) longitude for a place. */
export function ascendant(jdUT: number, lat: number, lon: number, a: AyanamsaId): number {
  const h = get().calculateHouses(jdUT, lat, lon);
  return norm(h.ascendant - ayanamsa(jdUT, a));
}

/** Sidereal midheaven (MC) longitude. */
export function midheaven(jdUT: number, lat: number, lon: number, a: AyanamsaId): number {
  const h = get().calculateHouses(jdUT, lat, lon);
  return norm(h.mc - ayanamsa(jdUT, a));
}

function riseFlags(mode: SunriseMode) {
  return mode === 'disc-centre' ? BIT_DISC_CENTER | BIT_NO_REFRACTION | BIT_GEOCTR_NO_ECL_LAT : 0;
}

/** Next sunrise (or sunset) after `jdUT`, as a UT Julian day, or null in polar day/night. */
export function nextSunEvent(
  jdUT: number,
  lat: number,
  lon: number,
  kind: 'rise' | 'set',
  mode: SunriseMode,
  altitude = 0,
): number | null {
  const ev = (kind === 'rise' ? RiseTransitFlag.Rise : RiseTransitFlag.Set) | riseFlags(mode);
  try {
    const r = get().calculateRiseTransitSet(jdUT, Planet.Sun, ev, lon, lat, altitude);
    return Number.isFinite(r.time) && r.time > 0 ? r.time : null;
  } catch {
    return null;
  }
}

/**
 * Next moonrise or moonset after `jdUT`. Panchangams time the Moon by the
 * centre of its disc without refraction (matches Drik Panchang to the minute).
 */
export function nextMoonEvent(jdUT: number, lat: number, lon: number, kind: 'rise' | 'set', altitude = 0): number | null {
  const ev = (kind === 'rise' ? RiseTransitFlag.Rise : RiseTransitFlag.Set) | BIT_DISC_CENTER | BIT_NO_REFRACTION;
  try {
    const r = get().calculateRiseTransitSet(jdUT, Planet.Moon, ev, lon, lat, altitude);
    return Number.isFinite(r.time) && r.time > 0 ? r.time : null;
  } catch {
    return null;
  }
}

export function norm(deg: number): number {
  const x = deg % 360;
  return x < 0 ? x + 360 : x;
}
