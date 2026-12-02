// Local civil time ⇄ UT. Time zones use the IANA database built into every
// modern browser (Intl), which includes historical changes such as India's
// pre-1947 local times and the 1942–45 war time. A fixed offset can be used
// instead when the birth record states one explicitly.

export interface LocalDateTime {
  year: number;
  month: number; // 1–12
  day: number;
  hour: number;
  minute: number;
  second: number;
}

/** Either an IANA zone name ("Asia/Kolkata") or a fixed offset in minutes east of UTC. */
export type Zone = { kind: 'iana'; name: string } | { kind: 'offset'; minutes: number };

const fmtCache = new Map<string, Intl.DateTimeFormat>();

function formatter(zone: string): Intl.DateTimeFormat {
  let f = fmtCache.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      era: 'short',
    });
    fmtCache.set(zone, f);
  }
  return f;
}

/** Offset (minutes east of UTC) of an IANA zone at a UTC instant (ms). */
export function zoneOffsetAt(zone: string, utcMs: number): number {
  const parts = formatter(zone).formatToParts(new Date(utcMs));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  let year = get('year');
  if (parts.find((p) => p.type === 'era')?.value.startsWith('B')) year = 1 - year;
  const asUTC = Date.UTC(year, get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  // Intl drops milliseconds; compare against the instant truncated to the second.
  return Math.round((asUTC - Math.floor(utcMs / 1000) * 1000) / 60000 * 1000) / 1000;
}

function wallAsUTCms(t: LocalDateTime): number {
  const d = new Date(0);
  d.setUTCFullYear(t.year, t.month - 1, t.day);
  d.setUTCHours(t.hour, t.minute, t.second, 0);
  return d.getTime();
}

/** UTC offset in minutes that applies to a local wall-clock time in a zone. */
export function offsetForLocal(t: LocalDateTime, zone: Zone): number {
  if (zone.kind === 'offset') return zone.minutes;
  const wall = wallAsUTCms(t);
  // Two-pass fixed point: guess with the offset at the wall time, then refine.
  let off = zoneOffsetAt(zone.name, wall);
  off = zoneOffsetAt(zone.name, wall - off * 60000);
  return off;
}

/** Convert a local wall-clock time to a UTC instant (ms since epoch). */
export function localToUtcMs(t: LocalDateTime, zone: Zone): number {
  return wallAsUTCms(t) - offsetForLocal(t, zone) * 60000;
}

export const JD_UNIX_EPOCH = 2440587.5;

export function utcMsToJd(ms: number): number {
  return ms / 86400000 + JD_UNIX_EPOCH;
}

export function jdToUtcMs(jd: number): number {
  return (jd - JD_UNIX_EPOCH) * 86400000;
}

/** Wall-clock time in a zone for a UT Julian day. */
export function jdToLocal(jd: number, zone: Zone): LocalDateTime & { offsetMinutes: number } {
  const ms = jdToUtcMs(jd);
  const off = zone.kind === 'offset' ? zone.minutes : zoneOffsetAt(zone.name, ms);
  const d = new Date(Math.round(ms + off * 60000));
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
    offsetMinutes: off,
  };
}

/** JD (UT) of local midnight starting the given civil date. */
export function localMidnightJd(year: number, month: number, day: number, zone: Zone): number {
  return utcMsToJd(localToUtcMs({ year, month, day, hour: 0, minute: 0, second: 0 }, zone));
}

/** Day of week for a civil date, 0 = Sunday. */
export function weekdayOf(year: number, month: number, day: number): number {
  const d = new Date(0);
  d.setUTCFullYear(year, month - 1, day);
  return d.getUTCDay();
}

export function formatOffset(minutes: number): string {
  const sign = minutes < 0 ? '-' : '+';
  const m = Math.abs(minutes);
  const h = Math.floor(m / 60);
  const mm = Math.floor(m % 60);
  const ss = Math.round((m * 60) % 60);
  return `UTC${sign}${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}${ss ? ':' + String(ss).padStart(2, '0') : ''}`;
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}
