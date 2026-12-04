// Yoga detection. Definitions follow Phaladeepika (Mantreswara) Ch. 6–7; the
// verse is cited on each rule. Houses are whole-sign houses from the lagna
// (or from the Moon where the text says so).

import { EXALTATION, SIGN_LORD, type PlanetId } from './constants';
import type { Chart } from './chart';

export type YogaId =
  | 'ruchaka'
  | 'bhadra'
  | 'hamsa'
  | 'malavya'
  | 'sasa'
  | 'sunapha'
  | 'anapha'
  | 'durudhara'
  | 'kemadruma'
  | 'shubhaKartari'
  | 'papaKartari'
  | 'amala'
  | 'mahabhagya'
  | 'gajaKesari'
  | 'sakata'
  | 'vasumati'
  | 'adhi'
  | 'rajaYoga'
  | 'mahaParivartana'
  | 'khalaParivartana'
  | 'dainyaParivartana'
  | 'harsha'
  | 'sarala'
  | 'vimala'
  | 'neechabhanga';

export interface Yoga {
  id: YogaId;
  /** Planets that form the yoga. */
  planets: PlanetId[];
  /** True when a classical exception cancels the yoga (shown, but marked). */
  cancelled?: boolean;
}

type Graha = 'Ma' | 'Me' | 'Ju' | 'Ve' | 'Sa';
const OWN: Record<Graha, number[]> = { Ma: [0, 7], Me: [2, 5], Ju: [8, 11], Ve: [1, 6], Sa: [9, 10] };
const MAHAPURUSHA: [Graha, YogaId][] = [
  ['Ma', 'ruchaka'],
  ['Me', 'bhadra'],
  ['Ju', 'hamsa'],
  ['Ve', 'malavya'],
  ['Sa', 'sasa'],
];
const BENEFICS: PlanetId[] = ['Ju', 'Ve', 'Me'];
const MALEFICS: PlanetId[] = ['Su', 'Ma', 'Sa', 'Ra', 'Ke'];
/** Planets that form or break the lunar yogas (the Sun and the nodes do not count). */
const TARA_GRAHAS: PlanetId[] = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'];
const SEVEN: PlanetId[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];
const KENDRA = [1, 4, 7, 10];
const DUSTHANA = [6, 8, 12];

/** House of sign `s` counted from sign `from` (1–12). */
const houseFrom = (from: number, s: number) => ((s - from + 12) % 12) + 1;

export function findYogas(chart: Chart): Yoga[] {
  const sign = Object.fromEntries(chart.planets.map((p) => [p.id, p.sign])) as Record<PlanetId, number>;
  const lagna = chart.lagna.sign;
  const moon = sign.Mo;
  const house = (p: PlanetId) => houseFrom(lagna, sign[p]);
  const fromMoon = (p: PlanetId) => houseFrom(moon, sign[p]);
  const lordOf = (h: number) => SIGN_LORD[(lagna + h - 1) % 12];
  const inHouse = (h: number, from = lagna) => chart.planets.filter((p) => houseFrom(from, p.sign) === h).map((p) => p.id);
  const out: Yoga[] = [];

  // 6.1 Pancha Mahapurusha: Mars, Mercury, Jupiter, Venus or Saturn in its own or exaltation sign in a kendra.
  for (const [p, id] of MAHAPURUSHA) {
    const s = sign[p];
    if (KENDRA.includes(house(p)) && (OWN[p].includes(s) || EXALTATION[p]?.sign === s)) out.push({ id, planets: [p] });
  }

  // 6.5 Sunapha (2nd from the Moon), Anapha (12th), Durudhara (both); Kemadruma when neither.
  const second = TARA_GRAHAS.filter((p) => fromMoon(p) === 2);
  const twelfth = TARA_GRAHAS.filter((p) => fromMoon(p) === 12);
  if (second.length && twelfth.length) out.push({ id: 'durudhara', planets: [...second, ...twelfth] });
  else if (second.length) out.push({ id: 'sunapha', planets: second });
  else if (twelfth.length) out.push({ id: 'anapha', planets: twelfth });
  else {
    // Cancelled (Hora Sara, quoted in the Phaladeepika notes) when a planet is in a kendra from the
    // lagna or the Moon, or the Moon itself is in a kendra from the lagna.
    const cancelled =
      KENDRA.includes(house('Mo')) || TARA_GRAHAS.some((p) => KENDRA.includes(house(p)) || KENDRA.includes(fromMoon(p)));
    out.push({ id: 'kemadruma', planets: ['Mo'], cancelled });
  }

  // 6.11 notes: Shubha / Papa Kartari — benefics (or malefics) in both the 2nd and the 12th from the lagna.
  const h2 = inHouse(2).filter((p) => p !== 'Mo');
  const h12 = inHouse(12).filter((p) => p !== 'Mo');
  if (h2.length && h12.length) {
    const all = [...h2, ...h12];
    if (all.every((p) => BENEFICS.includes(p))) out.push({ id: 'shubhaKartari', planets: all });
    else if (all.every((p) => MALEFICS.includes(p))) out.push({ id: 'papaKartari', planets: all });
  }

  // 6.12 notes: Amala — a benefic in the 10th from the lagna or the Moon.
  const amala = BENEFICS.filter((p) => house(p) === 10 || fromMoon(p) === 10);
  if (amala.length) out.push({ id: 'amala', planets: amala });

  // 6.14 Mahabhagya — man born by day with lagna, Sun and Moon in odd signs; woman by night with all three in even signs.
  const odd = (s: number) => s % 2 === 0; // Aries (0) is the first, odd sign
  const g = chart.input.gender;
  const trio = [lagna, sign.Su, moon];
  if (
    (g === 'male' && chart.sunDay.isDay && trio.every(odd)) ||
    (g === 'female' && !chart.sunDay.isDay && trio.every((s) => !odd(s)))
  )
    out.push({ id: 'mahabhagya', planets: ['Su', 'Mo'] });

  // 6.16 notes: (Gaja) Kesari — the Moon in a kendra from Jupiter.
  const moonFromJupiter = houseFrom(sign.Ju, moon);
  if (KENDRA.includes(moonFromJupiter)) out.push({ id: 'gajaKesari', planets: ['Ju', 'Mo'] });

  // 6.17 notes: Sakata — the Moon 6th, 8th or 12th from Jupiter; cancelled if the Moon is in a kendra from the lagna.
  if (DUSTHANA.includes(moonFromJupiter)) out.push({ id: 'sakata', planets: ['Ju', 'Mo'], cancelled: KENDRA.includes(house('Mo')) });

  // 6.19 Vasumati — all benefics in upachaya houses (3, 6, 10, 11) from the lagna or the Moon.
  const upachaya = [3, 6, 10, 11];
  if (BENEFICS.every((p) => upachaya.includes(house(p))) || BENEFICS.every((p) => upachaya.includes(fromMoon(p))))
    out.push({ id: 'vasumati', planets: BENEFICS });

  // 6.42 Adhi — the benefics in the 6th, 7th and 8th from the lagna or the Moon.
  const adhi = [6, 7, 8];
  if (BENEFICS.every((p) => adhi.includes(fromMoon(p))) || BENEFICS.every((p) => adhi.includes(house(p))))
    out.push({ id: 'adhi', planets: BENEFICS });

  // 6.37 Raja yoga — lords of the 9th and 10th together (or exchanged) in a house other than the 6th, 8th or 12th.
  const l9 = lordOf(9);
  const l10 = lordOf(10);
  const together = l9 === l10 || sign[l9] === sign[l10];
  const exchanged = l9 !== l10 && house(l9) === 10 && house(l10) === 9;
  if ((together && !DUSTHANA.includes(house(l9))) || exchanged) out.push({ id: 'rajaYoga', planets: l9 === l10 ? [l9] : [l9, l10] });

  // 6.32–34 Parivartana — two lords in each other's signs. Maha, Khala (3rd house) or Dainya (6th, 8th or 12th).
  for (let i = 0; i < SEVEN.length; i++)
    for (let j = i + 1; j < SEVEN.length; j++) {
      const a = SEVEN[i];
      const b = SEVEN[j];
      if (SIGN_LORD[sign[a]] === b && SIGN_LORD[sign[b]] === a) {
        const hs = [house(a), house(b)];
        const id: YogaId = hs.some((h) => DUSTHANA.includes(h)) ? 'dainyaParivartana' : hs.includes(3) ? 'khalaParivartana' : 'mahaParivartana';
        out.push({ id, planets: [a, b] });
      }
    }

  // 6.57–69 Harsha, Sarala, Vimala — the lord of the 6th, 8th or 12th placed in the 6th, 8th or 12th.
  const viparita: [number, YogaId][] = [
    [6, 'harsha'],
    [8, 'sarala'],
    [12, 'vimala'],
  ];
  for (const [h, id] of viparita) {
    const l = lordOf(h);
    if (DUSTHANA.includes(house(l))) out.push({ id, planets: [l] });
  }

  // 7.26 Neechabhanga — a debilitated planet whose sign lord, or the lord of its exaltation sign,
  // is in a kendra from the lagna or the Moon.
  for (const p of SEVEN) {
    const ex = EXALTATION[p];
    if (!ex || sign[p] !== (ex.sign + 6) % 12) continue;
    const rescuers = [SIGN_LORD[sign[p]], SIGN_LORD[ex.sign]];
    if (rescuers.some((r) => KENDRA.includes(house(r)) || KENDRA.includes(fromMoon(r)))) out.push({ id: 'neechabhanga', planets: [p] });
  }

  return out;
}
