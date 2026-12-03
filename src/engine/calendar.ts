// Telugu (amanta, Shalivahana Shaka) calendar names and reference tables for
// the daily Panchangam.

import type { Named } from './constants';

/** Lunar months, Chaitra = 0. Amanta: a month runs new moon to new moon. */
export const MASAS: Named[] = [
  { en: 'Chaitra', te: 'చైత్రం' },
  { en: 'Vaishakha', te: 'వైశాఖం' },
  { en: 'Jyeshtha', te: 'జ్యేష్ఠం' },
  { en: 'Ashadha', te: 'ఆషాఢం' },
  { en: 'Shravana', te: 'శ్రావణం' },
  { en: 'Bhadrapada', te: 'భాద్రపదం' },
  { en: 'Ashvayuja', te: 'ఆశ్వయుజం' },
  { en: 'Kartika', te: 'కార్తీకం' },
  { en: 'Margashira', te: 'మార్గశిరం' },
  { en: 'Pushya', te: 'పుష్యం' },
  { en: 'Magha', te: 'మాఘం' },
  { en: 'Phalguna', te: 'ఫాల్గుణం' },
];

export const ADHIKA: Named = { en: 'Adhika', te: 'అధిక' };

/** Two lunar months per season, starting with Vasanta (Chaitra–Vaishakha). */
export const RITUS: Named[] = [
  { en: 'Vasanta', te: 'వసంత' },
  { en: 'Grishma', te: 'గ్రీష్మ' },
  { en: 'Varsha', te: 'వర్ష' },
  { en: 'Sharad', te: 'శరద్' },
  { en: 'Hemanta', te: 'హేమంత' },
  { en: 'Shishira', te: 'శిశిర' },
];

export const AYANAS: Named[] = [
  { en: 'Uttarayana', te: 'ఉత్తరాయణం' },
  { en: 'Dakshinayana', te: 'దక్షిణాయనం' },
];

/** The 60-year Jovian cycle as used for the Telugu new year (Ugadi). Prabhava = 0. */
export const SAMVATSARAS: Named[] = [
  ['Prabhava', 'ప్రభవ'], ['Vibhava', 'విభవ'], ['Shukla', 'శుక్ల'], ['Pramoduta', 'ప్రమోదూత'], ['Prajotpatti', 'ప్రజోత్పత్తి'],
  ['Angirasa', 'ఆంగీరస'], ['Shrimukha', 'శ్రీముఖ'], ['Bhava', 'భావ'], ['Yuva', 'యువ'], ['Dhatu', 'ధాత'],
  ['Ishvara', 'ఈశ్వర'], ['Bahudhanya', 'బహుధాన్య'], ['Pramathi', 'ప్రమాది'], ['Vikrama', 'విక్రమ'], ['Vrisha', 'వృష'],
  ['Chitrabhanu', 'చిత్రభాను'], ['Svabhanu', 'స్వభాను'], ['Tarana', 'తారణ'], ['Parthiva', 'పార్థివ'], ['Vyaya', 'వ్యయ'],
  ['Sarvajit', 'సర్వజిత్'], ['Sarvadhari', 'సర్వధారి'], ['Virodhi', 'విరోధి'], ['Vikriti', 'వికృతి'], ['Khara', 'ఖర'],
  ['Nandana', 'నందన'], ['Vijaya', 'విజయ'], ['Jaya', 'జయ'], ['Manmatha', 'మన్మథ'], ['Durmukhi', 'దుర్ముఖి'],
  ['Hevilambi', 'హేవిళంబి'], ['Vilambi', 'విళంబి'], ['Vikari', 'వికారి'], ['Sharvari', 'శార్వరి'], ['Plava', 'ప్లవ'],
  ['Shubhakrut', 'శుభకృత్'], ['Shobhakrut', 'శోభకృత్'], ['Krodhi', 'క్రోధి'], ['Vishvavasu', 'విశ్వావసు'], ['Parabhava', 'పరాభవ'],
  ['Plavanga', 'ప్లవంగ'], ['Kilaka', 'కీలక'], ['Saumya', 'సౌమ్య'], ['Sadharana', 'సాధారణ'], ['Virodhikrut', 'విరోధికృత్'],
  ['Paridhavi', 'పరీధావి'], ['Pramadicha', 'ప్రమాదీచ'], ['Ananda', 'ఆనంద'], ['Rakshasa', 'రాక్షస'], ['Nala', 'నల'],
  ['Pingala', 'పింగళ'], ['Kalayukti', 'కాళయుక్తి'], ['Siddharthi', 'సిద్ధార్థి'], ['Raudri', 'రౌద్రి'], ['Durmati', 'దుర్మతి'],
  ['Dundubhi', 'దుందుభి'], ['Rudhirodgari', 'రుధిరోద్గారి'], ['Raktakshi', 'రక్తాక్షి'], ['Krodhana', 'క్రోధన'], ['Akshaya', 'అక్షయ'],
].map(([en, te]) => ({ en, te }));

/** Samvatsara index for a Shalivahana Shaka year (Shaka 1946 = Krodhi, Ugadi 2024). */
export function samvatsaraOf(shaka: number): number {
  return (((shaka + 11) % 60) + 60) % 60;
}

/**
 * Varjyam (Thyajyam / Visha ghatis): the window starts this many ghatis into
 * the nakshatra (out of 60) and lasts 4 ghatis, both scaled to the
 * nakshatra's real length. Values as tabulated by Drik Panchang (Muhurta texts).
 */
export const VARJYAM_GHATI = [
  50, 24, 30, 40, 14, 21, 30, 20, 32, 30, 20, 18, 21, 20, 14, 14, 10, 14, 56, 24, 20, 10, 10, 18, 16, 24, 30,
];

/** Amrita ghatis: start (out of 60) of the 4-ghati Amrita Kalam in each nakshatra. */
export const AMRITA_GHATI = [
  42, 48, 54, 52, 38, 35, 54, 44, 56, 54, 44, 42, 45, 44, 38, 38, 34, 38, 44, 48, 44, 34, 34, 42, 40, 48, 54,
];

/** Rahu Kalam, Yamagandam, Gulika Kalam: which eighth of the daytime (1–8), by weekday (Sunday first). */
export const RAHU_PART = [8, 2, 7, 5, 6, 4, 3];
export const YAMA_PART = [5, 4, 3, 2, 1, 7, 6];
export const GULIKA_PART = [7, 6, 5, 4, 3, 2, 1];

/**
 * Durmuhurtam by weekday: muhurta numbers 1–15 of the day, or 16–30 for the
 * night (16 = first muhurta after sunset).
 */
export const DURMUHURTA = [[14], [9, 12], [4, 22], [8], [6, 12], [4, 9], [1, 2]];
