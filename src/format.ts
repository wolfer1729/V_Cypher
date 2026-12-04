import { jdToLocal, pad2, type Zone } from './engine/time';

/** 16°53′24″ */
export function dms(deg: number, withSeconds = true): string {
  const totalSec = Math.round(deg * 3600);
  const d = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return withSeconds ? `${d}°${pad2(m)}′${pad2(s)}″` : `${d}°${pad2(m)}′`;
}

/** DD-MM-YYYY */
export function fmtDate(y: number, m: number, d: number): string {
  return `${pad2(d)}-${pad2(m)}-${y}`;
}

export function fmtTime(h: number, m: number, s?: number): string {
  return s === undefined ? `${pad2(h)}:${pad2(m)}` : `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

export function fmtJdDate(jd: number, zone: Zone): string {
  const l = jdToLocal(jd, zone);
  return fmtDate(l.year, l.month, l.day);
}

/** Clock time in a zone; without seconds it rounds to the nearest minute, as almanacs do. */
export function fmtJdTime(jd: number | null, zone: Zone, seconds = false): string {
  if (jd === null) return '—';
  if (seconds) {
    const l = jdToLocal(jd, zone);
    return fmtTime(l.hour, l.minute, l.second);
  }
  const l = jdToLocal(jd + 30 / 86400, zone);
  return fmtTime(l.hour, l.minute);
}

export function fmtJdDateTime(jd: number, zone: Zone): string {
  return `${fmtJdDate(jd, zone)} ${fmtJdTime(jd, zone)}`;
}

/** Years as "4y 7m 12d" using 12 months of yearDays/12. */
export function fmtYears(years: number, yearDays: number, u: { years: string; months: string; days: string }): string {
  const totalDays = years * yearDays;
  const y = Math.floor(years);
  const remDays = totalDays - y * yearDays;
  const monthDays = yearDays / 12;
  const m = Math.floor(remDays / monthDays);
  const d = Math.floor(remDays - m * monthDays);
  return `${y}${u.years} ${m}${u.months} ${d}${u.days}`;
}

export function fmtCoord(value: number, pos: string, neg: string): string {
  return `${dms(Math.abs(value), false)} ${value >= 0 ? pos : neg}`;
}

/** "7th house" / "7వ స్థానం". */
export function fmtHouse(n: number, lang: 'en' | 'te', word: string): string {
  if (lang === 'te') return `${n}${word}`;
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${suffix} ${word}`;
}
