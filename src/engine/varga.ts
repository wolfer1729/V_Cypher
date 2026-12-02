// Divisional charts (Shodasha Varga), following BPHS Ch. 6–7 as implemented by
// standard software (Jagannatha Hora's Parashara defaults).
// Each function maps a sidereal longitude to a sign index 0–11.

import { norm } from './ephemeris';

export type VargaId =
  | 'D1' | 'D2' | 'D3' | 'D4' | 'D7' | 'D9' | 'D10' | 'D12'
  | 'D16' | 'D20' | 'D24' | 'D27' | 'D30' | 'D40' | 'D45' | 'D60';

export const VARGAS: { id: VargaId; n: number; en: string; te: string; topic: { en: string; te: string } }[] = [
  { id: 'D1', n: 1, en: 'Rasi', te: 'రాశి', topic: { en: 'Body, overall life', te: 'శరీరం, జీవితం' } },
  { id: 'D2', n: 2, en: 'Hora', te: 'హోర', topic: { en: 'Wealth', te: 'ధనం' } },
  { id: 'D3', n: 3, en: 'Drekkana', te: 'ద్రేక్కాణం', topic: { en: 'Siblings', te: 'సోదరులు' } },
  { id: 'D4', n: 4, en: 'Chaturthamsa', te: 'చతుర్థాంశ', topic: { en: 'Property, fortune', te: 'ఆస్తి, భాగ్యం' } },
  { id: 'D7', n: 7, en: 'Saptamsa', te: 'సప్తాంశ', topic: { en: 'Children', te: 'సంతానం' } },
  { id: 'D9', n: 9, en: 'Navamsa', te: 'నవాంశ', topic: { en: 'Spouse, dharma', te: 'జీవిత భాగస్వామి, ధర్మం' } },
  { id: 'D10', n: 10, en: 'Dasamsa', te: 'దశాంశ', topic: { en: 'Career', te: 'వృత్తి' } },
  { id: 'D12', n: 12, en: 'Dwadasamsa', te: 'ద్వాదశాంశ', topic: { en: 'Parents', te: 'తల్లిదండ్రులు' } },
  { id: 'D16', n: 16, en: 'Shodasamsa', te: 'షోడశాంశ', topic: { en: 'Vehicles, comforts', te: 'వాహనాలు, సుఖాలు' } },
  { id: 'D20', n: 20, en: 'Vimsamsa', te: 'వింశాంశ', topic: { en: 'Spiritual progress', te: 'ఆధ్యాత్మికం' } },
  { id: 'D24', n: 24, en: 'Chaturvimsamsa', te: 'చతుర్వింశాంశ', topic: { en: 'Education', te: 'విద్య' } },
  { id: 'D27', n: 27, en: 'Bhamsa', te: 'భాంశ', topic: { en: 'Strengths, weaknesses', te: 'బలాబలాలు' } },
  { id: 'D30', n: 30, en: 'Trimsamsa', te: 'త్రింశాంశ', topic: { en: 'Misfortunes', te: 'అరిష్టాలు' } },
  { id: 'D40', n: 40, en: 'Khavedamsa', te: 'ఖవేదాంశ', topic: { en: 'Maternal legacy', te: 'మాతృ వంశం' } },
  { id: 'D45', n: 45, en: 'Akshavedamsa', te: 'అక్షవేదాంశ', topic: { en: 'Paternal legacy, character', te: 'పితృ వంశం, శీలం' } },
  { id: 'D60', n: 60, en: 'Shashtiamsa', te: 'షష్ట్యంశ', topic: { en: 'Past karma, everything', te: 'పూర్వ కర్మ' } },
];

const isOdd = (sign: number) => sign % 2 === 0; // Aries (0) is odd
const modality = (sign: number) => sign % 3; // 0 movable, 1 fixed, 2 dual
const element = (sign: number) => sign % 4; // 0 fire, 1 earth, 2 air, 3 water

/** Sign index of a longitude in the given divisional chart. */
export function vargaSign(longitude: number, varga: VargaId): number {
  const lon = norm(longitude);
  const sign = Math.floor(lon / 30);
  const deg = lon - sign * 30;
  const part = (n: number) => Math.min(Math.floor(deg / (30 / n)), n - 1);

  switch (varga) {
    case 'D1':
      return sign;
    case 'D2': {
      // Parashara hora: odd signs Sun (Leo) then Moon (Cancer); even signs reversed.
      const first = deg < 15;
      return isOdd(sign) === first ? 4 : 3;
    }
    case 'D3':
      return (sign + part(3) * 4) % 12; // same, 5th, 9th
    case 'D4':
      return (sign + part(4) * 3) % 12; // same, 4th, 7th, 10th
    case 'D7':
      return (sign + (isOdd(sign) ? 0 : 6) + part(7)) % 12;
    case 'D9': {
      // Movable from itself, fixed from 9th, dual from 5th (equivalently fire→Aries, earth→Capricorn, air→Libra, water→Cancer).
      const start = [0, 8, 4][modality(sign)];
      return (sign + start + part(9)) % 12;
    }
    case 'D10':
      return (sign + (isOdd(sign) ? 0 : 8) + part(10)) % 12;
    case 'D12':
      return (sign + part(12)) % 12;
    case 'D16':
      return ([0, 4, 8][modality(sign)] + part(16)) % 12; // Aries, Leo, Sagittarius
    case 'D20':
      return ([0, 8, 4][modality(sign)] + part(20)) % 12; // Aries, Sagittarius, Leo
    case 'D24':
      return ((isOdd(sign) ? 4 : 3) + part(24)) % 12; // Leo / Cancer
    case 'D27':
      return ([0, 3, 6, 9][element(sign)] + part(27)) % 12; // Aries, Cancer, Libra, Capricorn
    case 'D30':
      return trimsamsa(sign, deg);
    case 'D40':
      return ((isOdd(sign) ? 0 : 6) + part(40)) % 12; // Aries / Libra
    case 'D45':
      return ([0, 4, 8][modality(sign)] + part(45)) % 12; // Aries, Leo, Sagittarius
    case 'D60':
      return (sign + part(60)) % 12;
  }
}

/** Trimsamsa: unequal parts ruled by Mars, Saturn, Jupiter, Mercury, Venus. */
function trimsamsa(sign: number, deg: number): number {
  if (isOdd(sign)) {
    if (deg < 5) return 0; // Mars → Aries
    if (deg < 10) return 10; // Saturn → Aquarius
    if (deg < 18) return 8; // Jupiter → Sagittarius
    if (deg < 25) return 2; // Mercury → Gemini
    return 6; // Venus → Libra
  }
  if (deg < 5) return 1; // Venus → Taurus
  if (deg < 12) return 5; // Mercury → Virgo
  if (deg < 20) return 11; // Jupiter → Pisces
  if (deg < 25) return 9; // Saturn → Capricorn
  return 7; // Mars → Scorpio
}
