// On-device persistence. Everything lives in this browser's localStorage only;
// nothing is sent anywhere. Every access is guarded because storage can be
// unavailable (private windows, blocked site data).

import { useEffect, useState } from 'preact/hooks';
import type { BirthInput, Place, Settings } from './engine/chart';
import { DEFAULT_SETTINGS } from './engine/chart';
import type { Lang } from './i18n';

export type ChartStyle = 'south' | 'north';

export interface Prefs {
  lang: Lang;
  style: ChartStyle;
  settings: Settings;
  /** Place used for the daily Panchangam. */
  panchangPlace: Place;
}

export const DEFAULT_PANCHANG_PLACE: Place = {
  name: 'Hyderabad, Telangana, India',
  latitude: 17.384,
  longitude: 78.456,
  zone: { kind: 'iana', name: 'Asia/Kolkata' },
};

export interface SavedChart {
  id: string;
  input: BirthInput;
  savedAt: number;
}

const PREFS_KEY = 'vedic-cypher.prefs.v1';
const CHARTS_KEY = 'vedic-cypher.charts.v1';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: keep working in memory */
  }
}

const DEFAULT_PREFS: Prefs = { lang: 'en', style: 'south', settings: DEFAULT_SETTINGS, panchangPlace: DEFAULT_PANCHANG_PLACE };

export function usePersistent<T>(key: string, fallback: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => read(key, fallback));
  useEffect(() => write(key, value), [key, value]);
  return [value, setValue];
}

export function usePrefs() {
  const [prefs, setPrefs] = usePersistent<Prefs>(PREFS_KEY, DEFAULT_PREFS);
  // Fill in settings added in later versions.
  const merged: Prefs = { ...DEFAULT_PREFS, ...prefs, settings: { ...DEFAULT_SETTINGS, ...prefs.settings } };
  return [merged, setPrefs] as const;
}

export function useSavedCharts() {
  return usePersistent<SavedChart[]>(CHARTS_KEY, []);
}

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/** Validate charts read from an imported file. */
export function parseImport(text: string): SavedChart[] | null {
  try {
    const data = JSON.parse(text);
    const list = Array.isArray(data) ? data : data?.charts;
    if (!Array.isArray(list)) return null;
    const ok = list.filter(
      (c) =>
        c &&
        typeof c.id === 'string' &&
        c.input?.local?.year &&
        typeof c.input?.place?.latitude === 'number' &&
        typeof c.input?.place?.longitude === 'number' &&
        c.input?.place?.zone?.kind,
    );
    return ok.length ? ok : null;
  } catch {
    return null;
  }
}
