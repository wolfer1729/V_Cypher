// Vimshottari dasha (BPHS Ch. 46–47): 120-year cycle, starting from the lord
// of the Moon's birth nakshatra, with the unexpired portion as the balance.

import {
  NAKSHATRA_SPAN,
  VIMSHOTTARI_ORDER,
  VIMSHOTTARI_TOTAL,
  VIMSHOTTARI_YEARS,
  type PlanetId,
} from './constants';

/** Length of a dasha year in days. */
export type DashaYear = 365.25 | 365.2425 | 365.256363 | 360;

export interface DashaPeriod {
  lord: PlanetId;
  /** Lords from mahadasha down to this level, e.g. ['Ju','Sa'] for Jupiter–Saturn. */
  path: PlanetId[];
  start: number; // JD UT
  end: number; // JD UT
  level: number; // 1 maha, 2 antar, 3 pratyantar, 4 sookshma, 5 prana
}

export interface DashaBalance {
  lord: PlanetId;
  /** Fraction of the birth nakshatra already traversed by the Moon. */
  elapsedFraction: number;
  balanceYears: number;
}

export function dashaBalance(moonLongitude: number): DashaBalance {
  const nak = Math.floor(moonLongitude / NAKSHATRA_SPAN) % 27;
  const elapsedFraction = (moonLongitude - nak * NAKSHATRA_SPAN) / NAKSHATRA_SPAN;
  const lord = VIMSHOTTARI_ORDER[nak % 9];
  return { lord, elapsedFraction, balanceYears: (1 - elapsedFraction) * VIMSHOTTARI_YEARS[lord] };
}

function sequenceFrom(lord: PlanetId): PlanetId[] {
  const i = VIMSHOTTARI_ORDER.indexOf(lord);
  return [...VIMSHOTTARI_ORDER.slice(i), ...VIMSHOTTARI_ORDER.slice(0, i)];
}

/** Split a period into its 9 sub-periods (proportional, starting from its own lord). */
export function subPeriods(parent: DashaPeriod): DashaPeriod[] {
  const span = parent.end - parent.start;
  let t = parent.start;
  return sequenceFrom(parent.lord).map((lord) => {
    const len = (span * VIMSHOTTARI_YEARS[lord]) / VIMSHOTTARI_TOTAL;
    const p: DashaPeriod = { lord, path: [...parent.path, lord], start: t, end: t + len, level: parent.level + 1 };
    t += len;
    return p;
  });
}

/**
 * Mahadashas covering `cycles` × 120 years from the start of the birth mahadasha
 * (which begins before birth by the elapsed portion).
 */
export function mahadashas(birthJd: number, moonLongitude: number, yearDays: DashaYear, cycles = 1): DashaPeriod[] {
  const bal = dashaBalance(moonLongitude);
  const firstLen = VIMSHOTTARI_YEARS[bal.lord] * yearDays;
  let t = birthJd - bal.elapsedFraction * firstLen;
  const out: DashaPeriod[] = [];
  const seq = sequenceFrom(bal.lord);
  for (let c = 0; c < cycles; c++) {
    for (const lord of seq) {
      const len = VIMSHOTTARI_YEARS[lord] * yearDays;
      out.push({ lord, path: [lord], start: t, end: t + len, level: 1 });
      t += len;
    }
  }
  return out;
}

/** The chain of running periods (maha → … → `depth`) at a moment. */
export function runningPeriods(mahas: DashaPeriod[], jd: number, depth = 5): DashaPeriod[] {
  const chain: DashaPeriod[] = [];
  let list = mahas;
  for (let level = 1; level <= depth; level++) {
    const cur = list.find((p) => jd >= p.start && jd < p.end);
    if (!cur) break;
    chain.push(cur);
    list = subPeriods(cur);
  }
  return chain;
}
