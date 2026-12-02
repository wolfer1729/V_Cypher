import { describe, expect, it } from 'vitest';
import { parseJhd, sexagesimal } from '../jhd';

describe('Jagannatha Hora .jhd files', () => {
  it('decodes H.MMSS values, including float noise', () => {
    expect(sexagesimal(10.449999999999999)).toBeCloseTo(10.75, 9);
    expect(sexagesimal(6.33)).toBeCloseTo(6.55, 9);
    expect(sexagesimal(-78.28)).toBeCloseTo(-78 - 28 / 60, 9);
    expect(sexagesimal(10.453)).toBeCloseTo(10 + 45 / 60 + 30 / 3600, 9);
  });

  it('reads a modern file (decimal zone on line 9, place on line 13)', () => {
    const text = ['8', '15', '1947', '0.000167', '-5.300000', '-77.130000', '28.400000', '0.000000', '-5.500000', '-5.500000', '0', '105', 'Delhi', 'India'].join('\r\n');
    const b = parseJhd(text, 'India')!;
    expect(b.local).toEqual({ year: 1947, month: 8, day: 15, hour: 0, minute: 0, second: 2 });
    expect(b.place.zone).toEqual({ kind: 'offset', minutes: 330 });
    expect(b.place.longitude).toBeCloseTo(77 + 13 / 60, 9);
    expect(b.place.latitude).toBeCloseTo(28 + 40 / 60, 9);
    expect(b.place.name).toBe('Delhi, India');
  });

  it('reads an old file (zone from line 5 as H.MM)', () => {
    const text = ['1', '12', '1863', '6.3300', '-5.54', '-88.30', '22.40', '0.439521', '269.439396'].join('\r\n');
    const b = parseJhd(text, 'Vivekananda')!;
    expect(b.local.hour).toBe(6);
    expect(b.local.minute).toBe(33);
    expect(b.place.zone).toEqual({ kind: 'offset', minutes: 354 });
  });

  it('rejects garbage', () => {
    expect(parseJhd('hello\nworld', 'x')).toBeNull();
  });
});

describe('Independence of India chart (JH example file)', () => {
  it('Taurus lagna at about 7°46′, Moon in Cancer (Pushya)', async () => {
    const { computeChart } = await import('../chart');
    const text = ['8', '15', '1947', '0.000167', '-5.300000', '-77.130000', '28.400000', '0.000000', '-5.500000', '-5.500000', '0', '105', 'Delhi', 'India'].join('\r\n');
    const c = computeChart(parseJhd(text, 'India')!);
    expect(c.lagna.sign).toBe(1);
    expect(c.lagna.degInSign).toBeCloseTo(7.78, 1);
    const moon = c.planets.find((p) => p.id === 'Mo')!;
    expect(moon.sign).toBe(3);
    expect(moon.nakshatra).toBe(7);
  });
});
