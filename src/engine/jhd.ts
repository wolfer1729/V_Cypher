// Reader for Jagannatha Hora birth-data files (.jhd).
//
// Layout (one value per line, CRLF):
//   1 month   2 day   3 year
//   4 time            H.MMSS (e.g. 10.4530 = 10:45:30)
//   5 time zone       H.MM, negative = east of Greenwich
//   6 longitude       DDD.MMSS, negative = east
//   7 latitude        DD.MMSS, positive = north
//   8 altitude (m)
//   9 time zone       decimal hours, negative = east (newer files only)
//  10 time zone incl. DST, decimal hours
//  11–12 flags   13 place   14 country   …
//
// Older files (before ~2003) stop being meaningful after line 8, so the
// decimal zone on line 9 is used only when the place name on line 13 exists.

import type { BirthInput } from './chart';

/** Decode a sexagesimal "H.MMSS" / "D.MMSS" number to decimal units. */
export function sexagesimal(value: number): number {
  const sign = value < 0 ? -1 : 1;
  const v = Math.abs(value);
  const whole = Math.trunc(v);
  const rest = (v - whole) * 100 + 1e-7; // guard against 0.4499999…
  const minutes = Math.floor(rest);
  const seconds = Math.max(0, (rest - minutes) * 100 - 1e-5);
  return sign * (whole + minutes / 60 + seconds / 3600);
}

export function parseJhd(text: string, name: string): BirthInput | null {
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const num = (i: number) => Number(lines[i]);
  const [month, day, year] = [num(0), num(1), num(2)];
  if (![month, day, year].every(Number.isInteger) || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const timeRaw = num(3);
  const lonRaw = num(5);
  const latRaw = num(6);
  if (![timeRaw, lonRaw, latRaw].every(Number.isFinite)) return null;

  const hours = sexagesimal(timeRaw);
  const totalSec = Math.round(hours * 3600);
  const hour = Math.floor(totalSec / 3600);
  const minute = Math.floor((totalSec % 3600) / 60);
  const second = totalSec % 60;
  if (hour > 23) return null;

  const hasPlace = lines.length > 13 && lines[12] !== '' && !Number.isFinite(Number(lines[12]));
  const zoneHours = hasPlace && Number.isFinite(num(8)) ? -num(8) : -sexagesimal(num(4));
  const longitude = -sexagesimal(lonRaw);
  const latitude = sexagesimal(latRaw);
  const place = hasPlace ? [lines[12], lines[13]].filter((s) => s && s !== 'Unknown').join(', ') : '';

  return {
    name,
    gender: 'other',
    local: { year, month, day, hour, minute, second },
    place: {
      name: place || `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`,
      latitude,
      longitude,
      zone: { kind: 'offset', minutes: Math.round(zoneHours * 60 * 1000) / 1000 },
    },
  };
}
