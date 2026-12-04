// Names, rules and results of the yogas in src/engine/yogas.ts, paraphrased
// from Phaladeepika (Mantreswara) Ch. 6–7. Each entry: name, the rule in one
// line, the result, and the verse.

import type { YogaId } from '../engine/yogas';
import type { Pair } from './houses';

export interface YogaText {
  name: Pair;
  rule: Pair;
  result: Pair;
  ref: string;
  /** Hard yogas are shown with a warning colour. */
  hard?: boolean;
}

export const YOGA_TEXTS: Record<YogaId, YogaText> = {
  ruchaka: {
    name: ['Ruchaka yoga', 'రుచక యోగం'],
    rule: ['Mars in its own sign or exaltation, in a kendra.', 'కుజుడు స్వక్షేత్రం లేదా ఉచ్చలో, కేంద్రంలో.'],
    result: ['Wealth through daring deeds; valiant and powerful, defeats rivals and can be proud; famous for merit, leads others and succeeds.', 'సాహసంతో ధనం; పరాక్రమం, బలం, శత్రు జయం, కొంత గర్వం; ప్రతిభతో కీర్తి, నాయకత్వం, అన్ని పనుల్లో విజయం.'],
    ref: '6.1–2',
  },
  bhadra: {
    name: ['Bhadra yoga', 'భద్ర యోగం'],
    rule: ['Mercury in its own sign or exaltation, in a kendra.', 'బుధుడు స్వక్షేత్రం లేదా ఉచ్చలో, కేంద్రంలో.'],
    result: ['Long life, intelligence and purity; praised by the learned, very prosperous and eloquent.', 'దీర్ఘాయువు, బుద్ధి, శుచిత్వం; పండితుల ప్రశంస, మహా ఐశ్వర్యం, వాక్చాతుర్యం.'],
    ref: '6.1–2',
  },
  hamsa: {
    name: ['Hamsa yoga', 'హంస యోగం'],
    rule: ['Jupiter in its own sign or exaltation, in a kendra.', 'గురువు స్వక్షేత్రం లేదా ఉచ్చలో, కేంద్రంలో.'],
    result: ['High standing and the respect of good people; auspicious marks on hands and feet, a handsome body, fine food and a virtuous life.', 'ఉన్నత స్థానం, సజ్జనుల గౌరవం; చేతులు, పాదాలపై శుభ రేఖలు, అందమైన శరీరం, మంచి భోజనం, ధర్మ జీవనం.'],
    ref: '6.1, 6.3',
  },
  malavya: {
    name: ['Malavya yoga', 'మాలవ్య యోగం'],
    rule: ['Venus in its own sign or exaltation, in a kendra.', 'శుక్రుడు స్వక్షేత్రం లేదా ఉచ్చలో, కేంద్రంలో.'],
    result: ['Strong limbs and a resolute mind; wealth, spouse, children and good fortune; fine food, pleasures and vehicles; famous and learned.', 'బలమైన అవయవాలు, దృఢ మనస్సు; ధనం, జీవిత భాగస్వామి, సంతానం, భాగ్యం; మంచి భోజనం, భోగాలు, వాహనాలు; కీర్తి, విద్య.'],
    ref: '6.1, 6.3',
  },
  sasa: {
    name: ['Sasa yoga', 'శశ యోగం'],
    rule: ['Saturn in its own sign or exaltation, in a kendra.', 'శని స్వక్షేత్రం లేదా ఉచ్చలో, కేంద్రంలో.'],
    result: ['Widely acclaimed, with good servants and strength; heads a village or town, though the text warns of a crafty streak.', 'విస్తృత ప్రశంస, మంచి సేవకులు, బలం; గ్రామ లేదా నగర నాయకత్వం; కానీ కొంత కుటిల స్వభావం అని గ్రంథం.'],
    ref: '6.1, 6.4',
  },
  sunapha: {
    name: ['Sunapha yoga', 'సునఫా యోగం'],
    rule: ['A planet other than the Sun in the 2nd from the Moon.', 'చంద్రుని నుండి 2వ స్థానంలో రవి కాక ఇతర గ్రహం.'],
    result: ['Self-earned wealth and a ruler-like position; respected for intellect and riches.', 'స్వార్జిత ధనం, రాజ సమాన స్థితి; బుద్ధి, ఐశ్వర్యాలకు గౌరవం.'],
    ref: '6.5–6',
  },
  anapha: {
    name: ['Anapha yoga', 'అనఫా యోగం'],
    rule: ['A planet other than the Sun in the 12th from the Moon.', 'చంద్రుని నుండి 12వ స్థానంలో రవి కాక ఇతర గ్రహం.'],
    result: ['Powerful and healthy, sweet-natured and famous; well dressed, contented and comfortable.', 'బలం, ఆరోగ్యం, మధుర స్వభావం, కీర్తి; చక్కని వేషధారణ, సంతృప్తి, సుఖాలు.'],
    ref: '6.5–6',
  },
  durudhara: {
    name: ['Durudhara yoga', 'దురుధర యోగం'],
    rule: ['Planets other than the Sun on both sides of the Moon (2nd and 12th).', 'చంద్రునికి రెండు వైపులా (2, 12 స్థానాల్లో) రవి కాక ఇతర గ్రహాలు.'],
    result: ['The comforts of a ruler, abundant wealth and vehicles; generous, with loyal helpers.', 'రాజ సుఖాలు, అపార ధనం, వాహనాలు; దానగుణం, నమ్మకమైన సహాయకులు.'],
    ref: '6.5, 6.7',
  },
  kemadruma: {
    name: ['Kemadruma yoga', 'కేమద్రుమ యోగం'],
    rule: ['No planet (other than the Sun and nodes) in the 2nd or 12th from the Moon. Cancelled when a planet is in a kendra from the lagna or the Moon, or the Moon is in a kendra (Hora Sara, quoted in the notes).', 'చంద్రుని నుండి 2, 12 స్థానాల్లో (రవి, రాహు, కేతువులు కాక) గ్రహం లేదు. లగ్నం లేదా చంద్రుని నుండి కేంద్రంలో గ్రహం ఉన్నా, చంద్రుడే కేంద్రంలో ఉన్నా భంగం (హోరా సార, వ్యాఖ్యలో).'],
    result: ['Even with a privileged birth, a life of obscurity, hardship and want.', 'ఉన్నత కుటుంబంలో పుట్టినా గుర్తింపు లేకపోవడం, కష్టాలు, దారిద్ర్యం.'],
    ref: '6.5, 6.7',
    hard: true,
  },
  shubhaKartari: {
    name: ['Shubha Kartari yoga', 'శుభ కర్తరీ యోగం'],
    rule: ['Benefics in both the 2nd and the 12th from the lagna.', 'లగ్నం నుండి 2, 12 రెండు స్థానాల్లో శుభగ్రహాలు.'],
    result: ['Long life, fearlessness, health and freedom from enemies.', 'దీర్ఘాయువు, నిర్భయం, ఆరోగ్యం, శత్రు రహితం.'],
    ref: '6.11',
  },
  papaKartari: {
    name: ['Papa Kartari yoga', 'పాప కర్తరీ యోగం'],
    rule: ['Malefics in both the 2nd and the 12th from the lagna.', 'లగ్నం నుండి 2, 12 రెండు స్థానాల్లో పాపగ్రహాలు.'],
    result: ['Hardship, with trouble concerning family, health and longevity.', 'కష్టాలు; కుటుంబం, ఆరోగ్యం, ఆయుర్దాయం విషయంలో సమస్యలు.'],
    ref: '6.11',
    hard: true,
  },
  amala: {
    name: ['Amala yoga', 'అమల యోగం'],
    rule: ['A benefic in the 10th from the lagna or the Moon.', 'లగ్నం లేదా చంద్రుని నుండి 10వ స్థానంలో శుభగ్రహం.'],
    result: ['Virtuous and religious, happy and fortunate; honoured, amiable and cheerful.', 'సద్గుణం, ధర్మబుద్ధి, సుఖం, భాగ్యం; గౌరవం, స్నేహశీలత, ప్రసన్న ముఖం.'],
    ref: '6.12',
  },
  mahabhagya: {
    name: ['Mahabhagya yoga', 'మహాభాగ్య యోగం'],
    rule: ['A man born by day with the lagna, Sun and Moon in odd signs, or a woman born by night with all three in even signs.', 'పగలు పుట్టిన పురుషునికి లగ్నం, రవి, చంద్రుడు బేసి రాశుల్లో; లేదా రాత్రి పుట్టిన స్త్రీకి ముగ్గురూ సరి రాశుల్లో.'],
    result: ['Very popular and generous, highly reputed, of spotless character and long-lived; for a woman, great good fortune and grace.', 'అధిక ప్రజాదరణ, దానగుణం, గొప్ప కీర్తి, నిర్మల చరిత్ర, దీర్ఘాయువు; స్త్రీకి మహా సౌభాగ్యం, మంచి నడవడి.'],
    ref: '6.14–15',
  },
  gajaKesari: {
    name: ['Gaja Kesari yoga', 'గజకేసరి యోగం'],
    rule: ['The Moon in a kendra (1st, 4th, 7th or 10th) from Jupiter.', 'గురువు నుండి కేంద్రంలో (1, 4, 7, 10) చంద్రుడు.'],
    result: ['Overcomes rivals like a lion, speaks with wisdom in gatherings, long life, high reputation and success by own effort.', 'సింహంలా శత్రువులను జయిస్తాడు, సభల్లో జ్ఞానంతో మాట్లాడతాడు; దీర్ఘాయువు, గొప్ప కీర్తి, స్వశక్తితో విజయం.'],
    ref: '6.16',
  },
  sakata: {
    name: ['Sakata yoga', 'శకట యోగం'],
    rule: ['The Moon in the 6th, 8th or 12th from Jupiter. Cancelled if the Moon is in a kendra from the lagna.', 'గురువు నుండి 6, 8, 12 స్థానాల్లో చంద్రుడు. చంద్రుడు లగ్నం నుండి కేంద్రంలో ఉంటే భంగం.'],
    result: ['Fortune rises and falls like a cart wheel; an ordinary life.', 'బండి చక్రంలా భాగ్యం ఎక్కుతూ దిగుతూ ఉంటుంది; సామాన్య జీవితం.'],
    ref: '6.17',
    hard: true,
  },
  vasumati: {
    name: ['Vasumati yoga', 'వసుమతి యోగం'],
    rule: ['All benefics in upachaya houses (3, 6, 10, 11) from the lagna or the Moon.', 'అన్ని శుభగ్రహాలు లగ్నం లేదా చంద్రుని నుండి ఉపచయ స్థానాల్లో (3, 6, 10, 11).'],
    result: ['Very wealthy, and lives settled in his own home.', 'మహా ధనం; స్వగృహంలో స్థిర నివాసం.'],
    ref: '6.19–20',
  },
  adhi: {
    name: ['Adhi yoga', 'అధి యోగం'],
    rule: ['The benefics in the 6th, 7th and 8th from the Moon or the lagna.', 'చంద్రుడు లేదా లగ్నం నుండి 6, 7, 8 స్థానాల్లో శుభగ్రహాలు.'],
    result: ['A leader of people, always wealthy, supports many relatives and overcomes enemies.', 'ప్రజా నాయకుడు, ఎల్లప్పుడూ ధనం, అనేక బంధువుల పోషణ, శత్రు జయం.'],
    ref: '6.42–43',
  },
  rajaYoga: {
    name: ['Raja yoga (9th and 10th lords)', 'రాజ యోగం (9, 10 అధిపతులు)'],
    rule: ['The lords of the 9th and 10th together, or in each other’s house, away from the 6th, 8th and 12th.', '9, 10 స్థానాధిపతులు కలిసి లేదా పరస్పర స్థానాల్లో, 6, 8, 12 కాక.'],
    result: ['Status equal to a ruler; honoured, celebrated and given gifts by the eminent.', 'రాజ సమాన హోదా; గౌరవం, సన్మానాలు, ప్రముఖుల నుండి కానుకలు.'],
    ref: '6.37–38',
  },
  mahaParivartana: {
    name: ['Maha Parivartana yoga', 'మహా పరివర్తన యోగం'],
    rule: ['Two lords in each other’s signs, neither in the 3rd, 6th, 8th or 12th.', 'ఇద్దరు అధిపతులు పరస్పర రాశుల్లో; 3, 6, 8, 12 స్థానాలు కాక.'],
    result: ['The grace of Lakshmi: fine clothes and ornaments, honour from those in power, high position, children, wealth and vehicles.', 'లక్ష్మీ కటాక్షం: మంచి వస్త్రాలు, ఆభరణాలు, అధికారుల గౌరవం, ఉన్నత పదవి, సంతానం, ధనం, వాహనాలు.'],
    ref: '6.32, 6.34',
  },
  khalaParivartana: {
    name: ['Khala Parivartana yoga', 'ఖల పరివర్తన యోగం'],
    rule: ['An exchange of signs involving the 3rd house.', '3వ స్థానాధిపతితో రాశి పరివర్తన.'],
    result: ['Speech and fortune both swing: at times sweet and prosperous, at times harsh and in want.', 'మాట, భాగ్యం రెండూ మారుతుంటాయి: కొన్నిసార్లు మధురం, ఐశ్వర్యం; కొన్నిసార్లు కఠినం, లేమి.'],
    ref: '6.32–33',
  },
  dainyaParivartana: {
    name: ['Dainya Parivartana yoga', 'దైన్య పరివర్తన యోగం'],
    rule: ['An exchange of signs involving the 6th, 8th or 12th house.', '6, 8 లేదా 12వ స్థానాధిపతితో రాశి పరివర్తన.'],
    result: ['Trouble from rivals, harsh speech, an unsteady mind and obstacles in undertakings.', 'శత్రు బాధ, కఠిన వాక్కు, చంచల మనస్సు, పనుల్లో ఆటంకాలు.'],
    ref: '6.32–33',
    hard: true,
  },
  harsha: {
    name: ['Harsha yoga', 'హర్ష యోగం'],
    rule: ['The lord of the 6th in the 6th, 8th or 12th.', 'షష్ఠాధిపతి 6, 8 లేదా 12వ స్థానంలో.'],
    result: ['Happiness, good fortune and a strong body; conquers enemies, avoids wrongdoing, and is wealthy and famous, with friends and children.', 'సుఖం, భాగ్యం, దృఢ శరీరం; శత్రు జయం, పాప భీతి; ధనం, కీర్తి, మిత్రులు, సంతానం.'],
    ref: '6.57, 6.63',
  },
  sarala: {
    name: ['Sarala yoga', 'సరళ యోగం'],
    rule: ['The lord of the 8th in the 6th, 8th or 12th.', 'అష్టమాధిపతి 6, 8 లేదా 12వ స్థానంలో.'],
    result: ['Long life, resolve and fearlessness; prosperous and learned, with children and wealth; succeeds and defeats rivals.', 'దీర్ఘాయువు, దృఢ నిశ్చయం, నిర్భయం; ఐశ్వర్యం, విద్య, సంతానం, ధనం; విజయం, శత్రు జయం.'],
    ref: '6.57, 6.65',
  },
  vimala: {
    name: ['Vimala yoga', 'విమల యోగం'],
    rule: ['The lord of the 12th in the 6th, 8th or 12th.', 'ద్వాదశాధిపతి 6, 8 లేదా 12వ స్థానంలో.'],
    result: ['Thrifty and good at saving, well behaved, happy and independent; respected for good qualities.', 'పొదుపు, ధన సంచయ నైపుణ్యం, సత్ప్రవర్తన, సుఖం, స్వతంత్రత; సద్గుణాలకు గౌరవం.'],
    ref: '6.57, 6.69',
  },
  neechabhanga: {
    name: ['Neecha Bhanga Raja yoga', 'నీచ భంగ రాజ యోగం'],
    rule: ['A debilitated planet whose sign lord, or the lord of its exaltation sign, is in a kendra from the lagna or the Moon.', 'నీచలో ఉన్న గ్రహం; ఆ రాశి అధిపతి లేదా దాని ఉచ్చ రాశి అధిపతి లగ్నం లేదా చంద్రుని నుండి కేంద్రంలో.'],
    result: ['The weakness of the debilitated planet is cancelled; rises to a high and just position.', 'నీచ దోషం తొలగిపోతుంది; ఉన్నత, న్యాయమైన స్థానానికి ఎదుగుదల.'],
    ref: '7.26',
  },
};
