// Core Jyotisha reference data. Names carry English and Telugu forms; the UI
// picks one by language. Indices: signs 0 = Aries … 11 = Pisces,
// nakshatras 0 = Ashwini … 26 = Revati.

export type PlanetId = 'Su' | 'Mo' | 'Ma' | 'Me' | 'Ju' | 'Ve' | 'Sa' | 'Ra' | 'Ke';

export const PLANETS: PlanetId[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];

export interface Named {
  en: string;
  te: string;
}

export const PLANET_NAMES: Record<PlanetId, Named & { short: Named }> = {
  Su: { en: 'Sun', te: 'రవి', short: { en: 'Su', te: 'ర' } },
  Mo: { en: 'Moon', te: 'చంద్రుడు', short: { en: 'Mo', te: 'చం' } },
  Ma: { en: 'Mars', te: 'కుజుడు', short: { en: 'Ma', te: 'కు' } },
  Me: { en: 'Mercury', te: 'బుధుడు', short: { en: 'Me', te: 'బు' } },
  Ju: { en: 'Jupiter', te: 'గురువు', short: { en: 'Ju', te: 'గు' } },
  Ve: { en: 'Venus', te: 'శుక్రుడు', short: { en: 'Ve', te: 'శు' } },
  Sa: { en: 'Saturn', te: 'శని', short: { en: 'Sa', te: 'శ' } },
  Ra: { en: 'Rahu', te: 'రాహువు', short: { en: 'Ra', te: 'రా' } },
  Ke: { en: 'Ketu', te: 'కేతువు', short: { en: 'Ke', te: 'కే' } },
};

export const LAGNA_NAME: Named & { short: Named } = {
  en: 'Ascendant',
  te: 'లగ్నం',
  short: { en: 'As', te: 'ల' },
};

export const SIGNS: (Named & { sa: string })[] = [
  { en: 'Aries', sa: 'Mesha', te: 'మేషం' },
  { en: 'Taurus', sa: 'Vrishabha', te: 'వృషభం' },
  { en: 'Gemini', sa: 'Mithuna', te: 'మిథునం' },
  { en: 'Cancer', sa: 'Karka', te: 'కర్కాటకం' },
  { en: 'Leo', sa: 'Simha', te: 'సింహం' },
  { en: 'Virgo', sa: 'Kanya', te: 'కన్య' },
  { en: 'Libra', sa: 'Tula', te: 'తుల' },
  { en: 'Scorpio', sa: 'Vrischika', te: 'వృశ్చికం' },
  { en: 'Sagittarius', sa: 'Dhanu', te: 'ధనుస్సు' },
  { en: 'Capricorn', sa: 'Makara', te: 'మకరం' },
  { en: 'Aquarius', sa: 'Kumbha', te: 'కుంభం' },
  { en: 'Pisces', sa: 'Meena', te: 'మీనం' },
];

/** Lord of each sign (Parashari). */
export const SIGN_LORD: PlanetId[] = ['Ma', 'Ve', 'Me', 'Mo', 'Su', 'Me', 'Ve', 'Ma', 'Ju', 'Sa', 'Sa', 'Ju'];

export const NAKSHATRAS: Named[] = [
  { en: 'Ashwini', te: 'అశ్విని' },
  { en: 'Bharani', te: 'భరణి' },
  { en: 'Krittika', te: 'కృత్తిక' },
  { en: 'Rohini', te: 'రోహిణి' },
  { en: 'Mrigashira', te: 'మృగశిర' },
  { en: 'Ardra', te: 'ఆర్ద్ర' },
  { en: 'Punarvasu', te: 'పునర్వసు' },
  { en: 'Pushya', te: 'పుష్యమి' },
  { en: 'Ashlesha', te: 'ఆశ్లేష' },
  { en: 'Magha', te: 'మఖ' },
  { en: 'Purva Phalguni', te: 'పుబ్బ' },
  { en: 'Uttara Phalguni', te: 'ఉత్తర' },
  { en: 'Hasta', te: 'హస్త' },
  { en: 'Chitra', te: 'చిత్త' },
  { en: 'Swati', te: 'స్వాతి' },
  { en: 'Vishakha', te: 'విశాఖ' },
  { en: 'Anuradha', te: 'అనూరాధ' },
  { en: 'Jyeshtha', te: 'జ్యేష్ఠ' },
  { en: 'Mula', te: 'మూల' },
  { en: 'Purva Ashadha', te: 'పూర్వాషాఢ' },
  { en: 'Uttara Ashadha', te: 'ఉత్తరాషాఢ' },
  { en: 'Shravana', te: 'శ్రవణం' },
  { en: 'Dhanishta', te: 'ధనిష్ఠ' },
  { en: 'Shatabhisha', te: 'శతభిషం' },
  { en: 'Purva Bhadrapada', te: 'పూర్వాభాద్ర' },
  { en: 'Uttara Bhadrapada', te: 'ఉత్తరాభాద్ర' },
  { en: 'Revati', te: 'రేవతి' },
];

export const NAKSHATRA_SPAN = 360 / 27; // 13°20'
export const PADA_SPAN = NAKSHATRA_SPAN / 4; // 3°20'

/** Vimshottari order and years (BPHS Ch. 46). Ashwini starts with Ketu. */
export const VIMSHOTTARI_ORDER: PlanetId[] = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'];
export const VIMSHOTTARI_YEARS: Record<PlanetId, number> = {
  Ke: 7, Ve: 20, Su: 6, Mo: 10, Ma: 7, Ra: 18, Ju: 16, Sa: 19, Me: 17,
};
export const VIMSHOTTARI_TOTAL = 120;

export function nakshatraLord(nak: number): PlanetId {
  return VIMSHOTTARI_ORDER[nak % 9];
}

export const WEEKDAYS: Named[] = [
  { en: 'Sunday', te: 'ఆదివారం' },
  { en: 'Monday', te: 'సోమవారం' },
  { en: 'Tuesday', te: 'మంగళవారం' },
  { en: 'Wednesday', te: 'బుధవారం' },
  { en: 'Thursday', te: 'గురువారం' },
  { en: 'Friday', te: 'శుక్రవారం' },
  { en: 'Saturday', te: 'శనివారం' },
];
export const WEEKDAY_LORD: PlanetId[] = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa'];

/** Tithi names 1–15 within a paksha; index 14 is Purnima (Shukla) or Amavasya (Krishna). */
export const TITHIS: Named[] = [
  { en: 'Pratipada', te: 'పాడ్యమి' },
  { en: 'Dwitiya', te: 'విదియ' },
  { en: 'Tritiya', te: 'తదియ' },
  { en: 'Chaturthi', te: 'చవితి' },
  { en: 'Panchami', te: 'పంచమి' },
  { en: 'Shashthi', te: 'షష్ఠి' },
  { en: 'Saptami', te: 'సప్తమి' },
  { en: 'Ashtami', te: 'అష్టమి' },
  { en: 'Navami', te: 'నవమి' },
  { en: 'Dashami', te: 'దశమి' },
  { en: 'Ekadashi', te: 'ఏకాదశి' },
  { en: 'Dwadashi', te: 'ద్వాదశి' },
  { en: 'Trayodashi', te: 'త్రయోదశి' },
  { en: 'Chaturdashi', te: 'చతుర్దశి' },
  { en: 'Purnima', te: 'పౌర్ణమి' },
];
export const AMAVASYA: Named = { en: 'Amavasya', te: 'అమావాస్య' };
export const PAKSHAS: Named[] = [
  { en: 'Shukla Paksha', te: 'శుక్ల పక్షం' },
  { en: 'Krishna Paksha', te: 'కృష్ణ పక్షం' },
];

export const YOGAS: Named[] = [
  { en: 'Vishkambha', te: 'విష్కంభం' },
  { en: 'Priti', te: 'ప్రీతి' },
  { en: 'Ayushman', te: 'ఆయుష్మాన్' },
  { en: 'Saubhagya', te: 'సౌభాగ్యం' },
  { en: 'Shobhana', te: 'శోభనం' },
  { en: 'Atiganda', te: 'అతిగండం' },
  { en: 'Sukarma', te: 'సుకర్మ' },
  { en: 'Dhriti', te: 'ధృతి' },
  { en: 'Shula', te: 'శూలం' },
  { en: 'Ganda', te: 'గండం' },
  { en: 'Vriddhi', te: 'వృద్ధి' },
  { en: 'Dhruva', te: 'ధ్రువం' },
  { en: 'Vyaghata', te: 'వ్యాఘాతం' },
  { en: 'Harshana', te: 'హర్షణం' },
  { en: 'Vajra', te: 'వజ్రం' },
  { en: 'Siddhi', te: 'సిద్ధి' },
  { en: 'Vyatipata', te: 'వ్యతీపాతం' },
  { en: 'Variyan', te: 'వరీయాన్' },
  { en: 'Parigha', te: 'పరిఘం' },
  { en: 'Shiva', te: 'శివం' },
  { en: 'Siddha', te: 'సిద్ధం' },
  { en: 'Sadhya', te: 'సాధ్యం' },
  { en: 'Shubha', te: 'శుభం' },
  { en: 'Shukla', te: 'శుక్లం' },
  { en: 'Brahma', te: 'బ్రహ్మం' },
  { en: 'Indra', te: 'ఐంద్రం' },
  { en: 'Vaidhriti', te: 'వైధృతి' },
];

/** The 7 movable karanas, then the 4 fixed ones. */
export const KARANAS: Named[] = [
  { en: 'Bava', te: 'బవ' },
  { en: 'Balava', te: 'బాలవ' },
  { en: 'Kaulava', te: 'కౌలవ' },
  { en: 'Taitila', te: 'తైతిల' },
  { en: 'Garaja', te: 'గరజి' },
  { en: 'Vanija', te: 'వణిజ' },
  { en: 'Vishti', te: 'విష్టి (భద్ర)' },
  { en: 'Shakuni', te: 'శకుని' },
  { en: 'Chatushpada', te: 'చతుష్పాత్' },
  { en: 'Naga', te: 'నాగవం' },
  { en: 'Kimstughna', te: 'కింస్తుఘ్నం' },
];

// ---- Dignity tables (BPHS Ch. 3) ----

/** Exaltation sign and exact degree of deepest exaltation. */
export const EXALTATION: Partial<Record<PlanetId, { sign: number; deg: number }>> = {
  Su: { sign: 0, deg: 10 },
  Mo: { sign: 1, deg: 3 },
  Ma: { sign: 9, deg: 28 },
  Me: { sign: 5, deg: 15 },
  Ju: { sign: 3, deg: 5 },
  Ve: { sign: 11, deg: 27 },
  Sa: { sign: 6, deg: 20 },
  // Nodes: BPHS gives Taurus for Rahu and Scorpio for Ketu (other texts differ).
  Ra: { sign: 1, deg: 20 },
  Ke: { sign: 7, deg: 20 },
};

/** Moolatrikona sign and degree range [from, to). */
export const MOOLATRIKONA: Partial<Record<PlanetId, { sign: number; from: number; to: number }>> = {
  Su: { sign: 4, from: 0, to: 20 },
  Mo: { sign: 1, from: 3, to: 30 },
  Ma: { sign: 0, from: 0, to: 12 },
  Me: { sign: 5, from: 15, to: 20 },
  Ju: { sign: 8, from: 0, to: 10 },
  Ve: { sign: 6, from: 0, to: 15 },
  Sa: { sign: 10, from: 0, to: 20 },
};

type Rel = 1 | 0 | -1; // friend, neutral, enemy

/** Natural (naisargika) relationships, BPHS Ch. 3. Row = planet, column = other planet. */
export const NATURAL_RELATION: Record<'Su' | 'Mo' | 'Ma' | 'Me' | 'Ju' | 'Ve' | 'Sa', Record<'Su' | 'Mo' | 'Ma' | 'Me' | 'Ju' | 'Ve' | 'Sa', Rel>> = {
  Su: { Su: 1, Mo: 1, Ma: 1, Me: 0, Ju: 1, Ve: -1, Sa: -1 },
  Mo: { Su: 1, Mo: 1, Ma: 0, Me: 1, Ju: 0, Ve: 0, Sa: 0 },
  Ma: { Su: 1, Mo: 1, Ma: 1, Me: -1, Ju: 1, Ve: 0, Sa: 0 },
  Me: { Su: 1, Mo: -1, Ma: 0, Me: 1, Ju: 0, Ve: 1, Sa: 0 },
  Ju: { Su: 1, Mo: 1, Ma: 1, Me: -1, Ju: 1, Ve: -1, Sa: 0 },
  Ve: { Su: -1, Mo: -1, Ma: 0, Me: 1, Ju: 0, Ve: 1, Sa: 1 },
  Sa: { Su: -1, Mo: -1, Ma: -1, Me: 1, Ju: 0, Ve: 1, Sa: 1 },
};

/** Combustion orbs in degrees from the Sun (Surya Siddhanta). [direct, retrograde] */
export const COMBUSTION_ORB: Partial<Record<PlanetId, [number, number]>> = {
  Mo: [12, 12],
  Ma: [17, 17],
  Me: [14, 12],
  Ju: [11, 11],
  Ve: [10, 8],
  Sa: [15, 15],
};
