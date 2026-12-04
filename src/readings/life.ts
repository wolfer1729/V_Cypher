// Plain-language wording for the Life part of the Forecast section. Written for
// this app; the classical parts are paraphrased (not quoted) from Phaladeepika:
//  * LAGNA_NATURE: Ch. 9, vv. 1–12 (and 9.13: the same holds for the Moon sign),
//    keeping the character traits and leaving out the unflattering ones.
//  * CAREER_FIELDS: Ch. 5, vv. 2–8, with a modern reading of each list.
//  * HELPER: Ch. 5, v. 1.
// The rest (headlines, partner, body areas, tips) is general guidance.

import type { PlanetId } from '../engine/constants';
import type { LifeArea } from '../engine/life';
import type { Tone } from '../engine/transit';
import type { Pair } from './houses';

export const AREA_NAME: Record<LifeArea, Pair> = {
  nature: ['Nature and personal life', 'స్వభావం, వ్యక్తిగత జీవితం'],
  career: ['Career and work', 'వృత్తి, ఉద్యోగం'],
  money: ['Money and wealth', 'ధనం, సంపద'],
  marriage: ['Marriage and partner', 'వివాహం, జీవిత భాగస్వామి'],
  family: ['Children and home', 'సంతానం, ఇల్లు'],
  health: ['Health', 'ఆరోగ్యం'],
};

export const AREA_HEADLINE: Record<LifeArea, Record<Tone, Pair>> = {
  nature: {
    good: ['A strong, confident nature', 'బలమైన, ఆత్మవిశ్వాసం గల స్వభావం'],
    mixed: ['A balanced nature with ups and downs', 'హెచ్చుతగ్గులతో కూడిన సమతుల్య స్వభావం'],
    care: ['A sensitive nature that grows stronger with discipline', 'సున్నితమైన స్వభావం; క్రమశిక్షణతో బలపడుతుంది'],
  },
  career: {
    good: ['Strong career promise: work brings recognition', 'వృత్తిలో మంచి యోగం: పనికి గుర్తింపు లభిస్తుంది'],
    mixed: ['A steady career that grows with effort', 'కృషితో ఎదిగే స్థిరమైన వృత్తి'],
    care: ['Career needs patience: progress is slow but sure', 'వృత్తిలో ఓపిక అవసరం: పురోగతి నెమ్మదిగా, కానీ తప్పకుండా'],
  },
  money: {
    good: ['Good money promise: income and savings grow', 'ధన యోగం బాగుంది: ఆదాయం, పొదుపు పెరుగుతాయి'],
    mixed: ['Money comes and goes: plan and save', 'ధనం వస్తూ పోతూ ఉంటుంది: ప్రణాళికతో పొదుపు చేయండి'],
    care: ['Money needs care: avoid debts and risky deals', 'ధన విషయంలో జాగ్రత్త: అప్పులు, ప్రమాదకర వ్యవహారాలు వద్దు'],
  },
  marriage: {
    good: ['Good marriage promise: a supportive partner', 'వివాహ యోగం బాగుంది: సహకరించే జీవిత భాగస్వామి'],
    mixed: ['Marriage brings both joys and adjustments', 'వివాహ జీవితంలో సంతోషాలు, సర్దుబాట్లు రెండూ ఉంటాయి'],
    care: ['Marriage needs patience and understanding', 'వివాహ జీవితానికి ఓపిక, అవగాహన అవసరం'],
  },
  family: {
    good: ['Happiness from children and a comfortable home', 'సంతాన సుఖం, సౌకర్యవంతమైన ఇల్లు'],
    mixed: ['Children and home bring joy, with some effort', 'కొంత శ్రమతో సంతాన సుఖం, ఇంటి సుఖం'],
    care: ['Children and home matters need extra care', 'సంతానం, ఇంటి విషయాల్లో అదనపు శ్రద్ధ అవసరం'],
  },
  health: {
    good: ['Good vitality and resistance', 'మంచి శక్తి, రోగనిరోధకత'],
    mixed: ['Average health: a good routine keeps you well', 'సాధారణ ఆరోగ్యం: మంచి దినచర్య మిమ్మల్ని కాపాడుతుంది'],
    care: ['Health needs regular attention', 'ఆరోగ్యంపై క్రమం తప్పకుండా శ్రద్ధ అవసరం'],
  },
};

/** Phaladeepika 9.1–12: the nature given by each lagna (and, by 9.13, each Moon sign). */
export const LAGNA_NATURE: Pair[] = [
  [
    'Active and always on the move, quick to act and passionate; eats sparingly. Courageous, though quick-tempered at times.',
    'చురుకైనవారు, ఎప్పుడూ కదులుతూ ఉంటారు; త్వరగా స్పందిస్తారు, ఉత్సాహవంతులు; మితాహారం. ధైర్యవంతులు, కానీ అప్పుడప్పుడు కోపం.',
  ],
  [
    'Patient, forgiving and able to bear hardship; generous; drawn to land, farming and cattle. Life grows happier in the middle and later years.',
    'ఓపిక, క్షమాగుణం, కష్టాలను భరించే శక్తి; దానగుణం; భూమి, వ్యవసాయం, పశువులపై ఆసక్తి. మధ్య, చివరి వయసులో సుఖం పెరుగుతుంది.',
  ],
  [
    'Intelligent and quick to read people’s minds; many friends; fond of music and dance; enjoys the comfort of home.',
    'తెలివైనవారు, ఇతరుల మనసు త్వరగా గ్రహిస్తారు; ఎక్కువ మంది మిత్రులు; సంగీతం, నాట్యం ఇష్టం; ఇంట్లో ఉండడం ఇష్టం.',
  ],
  [
    'Intelligent and friendly, makes friends easily; tends to own houses and gather wealth; fond of water; walks fast.',
    'తెలివైనవారు, స్నేహశీలులు, సులభంగా మిత్రులను సంపాదిస్తారు; ఇళ్లు, ధనం సమకూరుతాయి; నీరు అంటే ఇష్టం; వేగంగా నడుస్తారు.',
  ],
  [
    'Proud, powerful and brave, with a firm mind; devoted to the mother; loves forests and hills; can get angry over small things.',
    'ఆత్మగౌరవం, బలం, పరాక్రమం, దృఢ మనస్సు; తల్లి పట్ల భక్తి; అడవులు, కొండలు ఇష్టం; చిన్న విషయాలకు కోపం రావచ్చు.',
  ],
  [
    'Truthful and soft-spoken, modest and quickly liked by others; learned in many subjects.',
    'సత్యవంతులు, మృదువుగా మాట్లాడతారు; వినయం, ఇతరులకు త్వరగా నచ్చుతారు; అనేక శాస్త్రాల్లో పాండిత్యం.',
  ],
  [
    'Respects God and the learned; active, tall and lean; good at trade; patient and keen to be first; loves travel; brave and fair in argument.',
    'దైవం, పండితుల పట్ల గౌరవం; చురుకు, పొడవైన సన్నని శరీరం; వ్యాపార నైపుణ్యం; ఓపిక, ముందుండాలనే తపన; ప్రయాణాలు ఇష్టం; ధైర్యం, వాదనలో నిష్పక్షపాతం.',
  ],
  [
    'Broad-chested with wide eyes; may have health troubles when young and live apart from parents or teachers; firm in action and honoured by people in power.',
    'విశాల వక్షం, విశాల నేత్రాలు; చిన్నతనంలో ఆరోగ్య సమస్యలు, తల్లిదండ్రులు లేదా గురువులకు దూరంగా ఉండడం జరగవచ్చు; పనుల్లో దృఢత్వం; అధికారుల గౌరవం.',
  ],
  [
    'Always busy with some work; eloquent, self-sacrificing and courageous; overcomes opponents; wealthy and liked by those in power; won over by kindness.',
    'ఎప్పుడూ ఏదో పనిలో నిమగ్నం; వాక్చాతుర్యం, త్యాగగుణం, ధైర్యం; ప్రత్యర్థులను జయిస్తారు; ధనవంతులు, అధికారుల అభిమానం; దయతో సులభంగా లొంగుతారు.',
  ],
  [
    'Full of vitality and open to advice, though sometimes slow to start; fond of travel and fortunate. Watch for wind (vata) complaints.',
    'శక్తివంతులు, సలహాలు వింటారు, కానీ కొన్నిసార్లు బద్ధకం; ప్రయాణాలు ఇష్టం, భాగ్యవంతులు. వాత సమస్యల పట్ల జాగ్రత్త.',
  ],
  [
    'Hardy and able to endure long journeys; fond of perfumes and flowers; finances tend to rise and fall, so saving matters.',
    'దృఢమైనవారు, దూర ప్రయాణాలను తట్టుకుంటారు; సుగంధాలు, పూలు ఇష్టం; ఆర్థిక స్థితిలో హెచ్చుతగ్గులు, కాబట్టి పొదుపు ముఖ్యం.',
  ],
  [
    'Good-looking with attractive eyes; learned and grateful; content with spouse and fortune; gains from sea products; overcomes opponents.',
    'అందమైన రూపం, ఆకర్షణీయమైన కళ్లు; పాండిత్యం, కృతజ్ఞత; జీవిత భాగస్వామి, భాగ్యంతో తృప్తి; సముద్ర ఉత్పత్తుల ద్వారా లాభం; ప్రత్యర్థులను జయిస్తారు.',
  ],
];

/** What the strongest planet gives. */
export const PLANET_GIFT: Record<PlanetId, Pair> = {
  Su: ['leadership, confidence and the respect of people in authority', 'నాయకత్వం, ఆత్మవిశ్వాసం, అధికారుల గౌరవం'],
  Mo: ['a caring heart, imagination and popularity', 'ప్రేమగల మనసు, ఊహాశక్తి, ప్రజాదరణ'],
  Ma: ['courage, energy and the drive to get things done', 'ధైర్యం, శక్తి, పనులు సాధించే పట్టుదల'],
  Me: ['a sharp mind, good speech and skill with numbers and business', 'చురుకైన బుద్ధి, మంచి మాటతీరు, లెక్కలు, వ్యాపారంలో నైపుణ్యం'],
  Ju: ['wisdom, good judgement, faith and the blessings of elders', 'జ్ఞానం, మంచి వివేకం, శ్రద్ధ, పెద్దల ఆశీర్వాదం'],
  Ve: ['charm, artistic taste, comforts and happy relationships', 'ఆకర్షణ, కళాభిరుచి, సుఖాలు, మంచి సంబంధాలు'],
  Sa: ['patience, discipline and staying power', 'ఓపిక, క్రమశిక్షణ, పట్టుదల'],
  Ra: ['ambition and an eye for new things', 'ఆశయం, కొత్త విషయాలపై ఆసక్తి'],
  Ke: ['insight and detachment', 'అంతర్దృష్టి, వైరాగ్యం'],
};

/** What to work on when a planet is the weakest. */
export const PLANET_WORK_ON: Record<PlanetId, Pair> = {
  Su: ['self-confidence, and dealings with bosses or your father', 'ఆత్మవిశ్వాసం, పై అధికారులు లేదా తండ్రితో సంబంధాలు'],
  Mo: ['peace of mind and steady moods', 'మనశ్శాంతి, మనసు నిలకడ'],
  Ma: ['patience and keeping anger in check', 'ఓపిక, కోప నియంత్రణ'],
  Me: ['careful speech and attention to detail', 'జాగ్రత్తగా మాట్లాడడం, వివరాలపై శ్రద్ధ'],
  Ju: ['trust in good guidance, and wise spending', 'మంచి మార్గదర్శనంపై నమ్మకం, వివేకంతో ఖర్చు'],
  Ve: ['relationships, and moderation in comforts', 'సంబంధాలు, సుఖాల్లో మితం'],
  Sa: ['patience with delays, and regular discipline', 'ఆలస్యాలపై ఓపిక, క్రమశిక్షణ'],
  Ra: ['avoiding shortcuts and confusion', 'అడ్డదారులు, గందరగోళం నుండి దూరం'],
  Ke: ['staying grounded', 'నిలకడగా ఉండడం'],
};

/** What a planet sitting in an area's house brings to it. */
export const OCCUPANT: Record<PlanetId, Pair> = {
  Su: ['brings authority and pride here, with some ego clashes', 'ఇక్కడ అధికారం, ఆత్మగౌరవం తెస్తుంది; కొంత అహంకార ఘర్షణ'],
  Mo: ['brings feeling and change; things here wax and wane like the Moon', 'భావోద్వేగం, మార్పు తెస్తుంది; ఇక్కడి విషయాలు చంద్రునిలా పెరుగుతూ తగ్గుతూ ఉంటాయి'],
  Ma: ['brings energy and drive, but also quarrels', 'శక్తి, పట్టుదల తెస్తుంది, కానీ గొడవలు కూడా'],
  Me: ['brings intelligence, talk and trade', 'తెలివి, సంభాషణ, వ్యాపారం తెస్తుంది'],
  Ju: ['is a big blessing: it protects this area and helps it grow', 'గొప్ప వరం: ఈ రంగాన్ని రక్షించి పెంచుతుంది'],
  Ve: ['brings comfort, beauty and pleasure', 'సుఖం, అందం, ఆనందం తెస్తుంది'],
  Sa: ['brings delays early on, but steady, lasting results', 'మొదట ఆలస్యాలు, కానీ స్థిరమైన, శాశ్వత ఫలితాలు'],
  Ra: ['brings unusual or foreign links and big ambitions, with some confusion', 'అసాధారణ లేదా విదేశీ సంబంధాలు, పెద్ద ఆశలు; కొంత గందరగోళం'],
  Ke: ['brings detachment and sudden turns', 'వైరాగ్యం, ఆకస్మిక మలుపులు'],
};

/** Phaladeepika 5.2–8: livelihood by the lord of the navamsa held by the 10th lord. */
export const CAREER_FIELDS: Record<PlanetId, { classic: Pair; modern: Pair }> = {
  Su: {
    classic: ['fruit-bearing trees, wool, medicines, metal work, mantras, and service under a ruler or a respected person', 'ఫలవృక్షాలు, ఉన్ని, ఔషధాలు, లోహ పనులు, మంత్రాలు, రాజు లేదా గౌరవనీయుల కొలువు'],
    modern: ['government service, administration and management, medicine and pharmacy, the metal trade, politics', 'ప్రభుత్వ ఉద్యోగం, పరిపాలన, నిర్వహణ, వైద్యం, ఫార్మసీ, లోహ వ్యాపారం, రాజకీయాలు'],
  },
  Mo: {
    classic: ['water products such as pearls and coral, farming and cattle, pilgrimages, service under a woman, and cloth', 'ముత్యాలు, పగడాలు వంటి జల ఉత్పత్తులు, వ్యవసాయం, పశుపోషణ, తీర్థయాత్రలు, స్త్రీల కొలువు, వస్త్రాలు'],
    modern: ['food and drinks, dairy and farming, shipping and water-related work, travel and tourism, nursing and care, textiles', 'ఆహారం, పానీయాలు, పాడి, వ్యవసాయం, నౌకా రంగం, జల సంబంధ పనులు, ప్రయాణాలు, పర్యాటకం, నర్సింగ్, సేవ, వస్త్ర రంగం'],
  },
  Ma: {
    classic: ['metals, armed service, cooking, land, gold, weapons and adventurous work', 'లోహాలు, సైనిక సేవ, వంట, భూమి, బంగారం, ఆయుధాలు, సాహస కార్యాలు'],
    modern: ['engineering and machinery, police, defence and security, property and construction, surgery, catering, sports', 'ఇంజినీరింగ్, యంత్రాలు, పోలీసు, రక్షణ, భద్రత, స్థిరాస్తి, నిర్మాణం, శస్త్రచికిత్స, క్యాటరింగ్, క్రీడలు'],
  },
  Me: {
    classic: ['writing and poetry, the scriptures, clerical work, astrology, Vedic study and priestly work', 'రచన, కవిత్వం, శాస్త్ర అధ్యయనం, గుమాస్తా పని, జ్యోతిష్యం, వేద అధ్యయనం, పౌరోహిత్యం'],
    modern: ['writing and media, accounts and office work, teaching, IT and computers, trade and commerce, consulting', 'రచన, మీడియా, అకౌంట్స్, కార్యాలయ పని, బోధన, ఐటీ, కంప్యూటర్లు, వ్యాపారం, వాణిజ్యం, సలహా సేవలు'],
  },
  Ju: {
    classic: ['temples and religious institutions, the favour of the king, the Puranas and Shastras, righteous work and religious teaching', 'దేవాలయాలు, ధార్మిక సంస్థలు, రాజానుగ్రహం, పురాణాలు, శాస్త్రాలు, ధర్మ కార్యాలు, ధార్మిక బోధన'],
    modern: ['teaching and academia, law, banking and finance, counselling and advisory work, religious or charitable work', 'బోధన, విద్యా రంగం, న్యాయ రంగం, బ్యాంకింగ్, ఆర్థిక రంగం, సలహా సేవలు, ధార్మిక లేదా సేవా సంస్థలు'],
  },
  Ve: {
    classic: ['music, dance and singing, cattle and horses, silver, scents, milk products, ornaments, fine clothes and poetry', 'సంగీతం, నాట్యం, గానం, పశువులు, గుర్రాలు, వెండి, సుగంధాలు, పాల ఉత్పత్తులు, ఆభరణాలు, పట్టు వస్త్రాలు, కవిత్వం'],
    modern: ['the arts, music, film and media, fashion and beauty, jewellery, hotels and hospitality, vehicles and luxury goods', 'కళలు, సంగీతం, సినిమా, మీడియా, ఫ్యాషన్, సౌందర్యం, ఆభరణాలు, హోటళ్లు, ఆతిథ్యం, వాహనాలు, విలాస వస్తువులు'],
  },
  Sa: {
    classic: ['roots and fruits, hard physical labour, grains, carrying loads, sculpture and woodwork', 'దుంపలు, పండ్లు, శారీరక శ్రమ, ధాన్యాలు, బరువులు మోయడం, శిల్పం, కలప పనులు'],
    modern: ['farming and food grains, manufacturing and industry, construction, woodwork and crafts, transport and logistics, managing workers', 'వ్యవసాయం, ధాన్యాలు, తయారీ, పరిశ్రమలు, నిర్మాణం, కలప, హస్తకళలు, రవాణా, లాజిస్టిక్స్, కార్మికుల నిర్వహణ'],
  },
  // The navamsa lord is always one of the seven; the nodes are here only to complete the record.
  Ra: { classic: ['', ''], modern: ['', ''] },
  Ke: { classic: ['', ''], modern: ['', ''] },
};

/** Phaladeepika 5.1: through whom wealth comes, by the planet in the 10th. */
export const HELPER: Record<PlanetId, Pair> = {
  Su: ['your father or people in authority', 'తండ్రి లేదా అధికారుల ద్వారా'],
  Mo: ['your mother or women', 'తల్లి లేదా స్త్రీల ద్వారా'],
  Ma: ['competition and rivals (you gain by winning)', 'పోటీ, ప్రత్యర్థుల ద్వారా (గెలుపుతో లాభం)'],
  Me: ['friends', 'మిత్రుల ద్వారా'],
  Ju: ['brothers or siblings', 'సోదరుల ద్వారా'],
  Ve: ['your spouse', 'జీవిత భాగస్వామి ద్వారా'],
  Sa: ['people working under you', 'మీ కింద పనిచేసే వారి ద్వారా'],
  Ra: ['', ''],
  Ke: ['', ''],
};

/** The kind of partner shown by the planet in the 7th (or the 7th lord). */
export const PARTNER: Record<PlanetId, Pair> = {
  Su: ['dignified and self-respecting, perhaps from a respected family; expect some ego clashes', 'హుందాగా, ఆత్మగౌరవంతో ఉంటారు, బహుశా గౌరవప్రదమైన కుటుంబం నుండి; కొంత అహంకార ఘర్షణ ఉండవచ్చు'],
  Mo: ['caring, emotional and good-looking', 'ప్రేమగల, భావుకత గల, అందమైన వ్యక్తి'],
  Ma: ['energetic and bold; keep arguments short', 'శక్తివంతులు, ధైర్యవంతులు; వాదనలు త్వరగా ముగించండి'],
  Me: ['young at heart, clever and talkative', 'యువ మనస్సు, తెలివి, మాటకారితనం గల వ్యక్తి'],
  Ju: ['wise, kind and religious-minded', 'జ్ఞానం, దయ, ధార్మిక భావం గల వ్యక్తి'],
  Ve: ['attractive, affectionate and artistic', 'ఆకర్షణీయమైన, ప్రేమగల, కళాభిరుచి గల వ్యక్తి'],
  Sa: ['mature, serious and loyal, possibly older', 'పరిణతి, గాంభీర్యం, విశ్వాసం గల వ్యక్తి, బహుశా వయసులో పెద్ద'],
  Ra: ['from a different background or culture', 'భిన్న నేపథ్యం లేదా సంస్కృతికి చెందిన వ్యక్తి'],
  Ke: ['spiritual, quiet or detached', 'ఆధ్యాత్మిక, నిశ్శబ్ద, వైరాగ్య స్వభావం గల వ్యక్తి'],
};

/** Body areas each planet looks after. */
export const BODY: Record<PlanetId, Pair> = {
  Su: ['heart, eyes, bones and fevers', 'గుండె, కళ్లు, ఎముకలు, జ్వరాలు'],
  Mo: ['mind and sleep, fluids, chest and colds', 'మనసు, నిద్ర, శరీర ద్రవాలు, ఛాతీ, జలుబు'],
  Ma: ['blood, injuries, burns and inflammation', 'రక్తం, గాయాలు, కాలిన గాయాలు, వాపులు'],
  Me: ['nerves, skin and speech', 'నరాలు, చర్మం, మాట'],
  Ju: ['liver, weight and sugar', 'కాలేయం, బరువు, షుగర్'],
  Ve: ['kidneys, reproductive health and hormones', 'మూత్రపిండాలు, సంతాన ఆరోగ్యం, హార్మోన్లు'],
  Sa: ['joints, teeth and long-lasting complaints', 'కీళ్లు, దంతాలు, దీర్ఘకాల సమస్యలు'],
  Ra: ['allergies, infections and hard-to-diagnose complaints', 'అలర్జీలు, ఇన్ఫెక్షన్లు, అంతుచిక్కని సమస్యలు'],
  Ke: ['sudden, short-lived complaints and the skin', 'ఆకస్మిక, స్వల్పకాల సమస్యలు, చర్మం'],
};

/** Practical tips for each area; `care` is added when the area needs care. */
export const AREA_TIPS: Record<LifeArea, { always: Pair[]; care: Pair }> = {
  nature: {
    always: [
      ['Keep a daily routine: fixed times for sleep, food, and prayer or quiet.', 'రోజువారీ క్రమం పాటించండి: నిద్ర, భోజనం, ప్రార్థన లేదా ధ్యానానికి నిర్ణీత సమయాలు.'],
      ['Use your strong points at work and with people; work patiently on the weak one.', 'మీ బలాలను పనిలో, మనుషులతో వాడుకోండి; బలహీనతపై ఓపికగా పని చేయండి.'],
    ],
    care: ['Avoid big decisions when upset; talk things over with someone you trust.', 'మనసు బాగోలేనప్పుడు పెద్ద నిర్ణయాలు వద్దు; నమ్మకమైన వారితో మాట్లాడండి.'],
  },
  career: {
    always: [
      ['Build skills in the fields shown above; they suit you best.', 'పైన చూపిన రంగాల్లో నైపుణ్యం పెంచుకోండి; అవి మీకు బాగా సరిపోతాయి.'],
      ['Make big moves (a job change, promotion or new venture) in the good periods listed.', 'పెద్ద అడుగులు (ఉద్యోగ మార్పు, పదోన్నతి, కొత్త వ్యాపారం) పైన చూపిన అనుకూల కాలాల్లో వేయండి.'],
    ],
    care: ['Don’t quit suddenly; keep a steady income while you build something new.', 'హఠాత్తుగా ఉద్యోగం వదలకండి; కొత్తది నిర్మించేటప్పుడు స్థిరమైన ఆదాయం ఉంచుకోండి.'],
  },
  money: {
    always: [
      ['Save a fixed part of every income before spending.', 'ప్రతి ఆదాయంలో కొంత భాగాన్ని ఖర్చుకు ముందే పొదుపు చేయండి.'],
      ['Time big investments and purchases for the good periods listed.', 'పెద్ద పెట్టుబడులు, కొనుగోళ్లు పైన చూపిన అనుకూల కాలాల్లో చేయండి.'],
    ],
    care: ['Avoid lending large sums, standing guarantee for others and speculation.', 'పెద్ద మొత్తాలు అప్పు ఇవ్వడం, ఇతరులకు హామీ ఉండడం, జూదం లాంటి పెట్టుబడులు వద్దు.'],
  },
  marriage: {
    always: [
      ['Match horoscopes before marriage (see the Matching section).', 'వివాహానికి ముందు జాతక పొంతన చూడండి (పొంతన విభాగం చూడండి).'],
      ['Talk openly and make time for each other; small kindnesses keep a marriage strong.', 'మనసు విప్పి మాట్లాడండి, ఒకరికొకరు సమయం ఇవ్వండి; చిన్న ప్రేమలే వివాహాన్ని బలపరుస్తాయి.'],
    ],
    care: ['Be patient in disagreements, and seek elders’ advice wisely when needed.', 'అభిప్రాయ భేదాల్లో ఓపికగా ఉండండి; అవసరమైతే పెద్దల సలహా తీసుకోండి.'],
  },
  family: {
    always: [
      ['Spend regular time with children; encourage their studies and talents.', 'పిల్లలతో క్రమం తప్పకుండా సమయం గడపండి; వారి చదువు, ప్రతిభను ప్రోత్సహించండి.'],
      ['Plan property or vehicle purchases in the good periods listed.', 'ఆస్తి, వాహన కొనుగోళ్లు పైన చూపిన అనుకూల కాలాల్లో ప్లాన్ చేయండి.'],
    ],
    care: ['Check property papers carefully, and look after your mother’s health.', 'ఆస్తి పత్రాలు జాగ్రత్తగా పరిశీలించండి; తల్లి ఆరోగ్యం చూసుకోండి.'],
  },
  health: {
    always: [
      ['Keep a regular routine of sleep, simple food, and exercise or yoga.', 'నిద్ర, సాధారణ భోజనం, వ్యాయామం లేదా యోగా క్రమం తప్పకుండా పాటించండి.'],
      ['Get yearly check-ups, especially for the body areas named above.', 'ప్రతి ఏడాది ఆరోగ్య పరీక్షలు చేయించుకోండి, ముఖ్యంగా పైన చెప్పిన భాగాలకు.'],
    ],
    care: ['See a doctor early rather than waiting.', 'ఆలస్యం చేయకుండా డాక్టర్‌ను సంప్రదించండి.'],
  },
};

/** Children (5th house) and home (4th house) by the house's tone. */
export const CHILDREN_LINE: Record<Tone, Pair> = {
  good: ['Good promise of children, and joy from them.', 'మంచి సంతాన యోగం, వారి వల్ల సంతోషం.'],
  mixed: ['Children bring joy along with some worries.', 'సంతానం వల్ల సంతోషంతో పాటు కొన్ని ఆందోళనలు.'],
  care: ['Children may come later or need extra care; Jupiter worship is traditional.', 'సంతానం ఆలస్యం కావచ్చు లేదా అదనపు శ్రద్ధ అవసరం; గురు ఆరాధన సంప్రదాయం.'],
};
export const HOME_LINE: Record<Tone, Pair> = {
  good: ['A comfortable home, property and vehicles, and a good bond with your mother.', 'సౌకర్యవంతమైన ఇల్లు, ఆస్తి, వాహనాలు; తల్లితో మంచి అనుబంధం.'],
  mixed: ['Home and property come with effort.', 'కృషితో ఇల్లు, ఆస్తి సమకూరుతాయి.'],
  care: ['Property and home life need care; check papers well.', 'ఆస్తి, ఇంటి విషయాల్లో జాగ్రత్త; పత్రాలు బాగా పరిశీలించండి.'],
};

/** What each house stands for, worded to follow "tied to …" or "comes through …". */
export const LIFE_TOPICS: Pair[] = [
  ['your own effort and personality', 'మీ స్వయం కృషి, వ్యక్తిత్వం'],
  ['family, savings and speech', 'కుటుంబం, పొదుపు, మాట'],
  ['courage, siblings, communication and short trips', 'ధైర్యం, సోదరులు, సమాచారం, చిన్న ప్రయాణాలు'],
  ['home, mother, property and vehicles', 'ఇల్లు, తల్లి, ఆస్తి, వాహనాలు'],
  ['children, studies and creativity', 'సంతానం, చదువు, సృజనాత్మకత'],
  ['service, competition and loans', 'సేవ, పోటీ, అప్పులు'],
  ['marriage, partners and business dealings', 'వివాహం, భాగస్వాములు, వ్యాపార లావాదేవీలు'],
  ['sudden events, inheritance and hidden matters', 'ఆకస్మిక సంఘటనలు, వారసత్వం, రహస్య విషయాలు'],
  ['luck, father, teachers and long journeys', 'భాగ్యం, తండ్రి, గురువులు, దూర ప్రయాణాలు'],
  ['career and reputation', 'వృత్తి, పేరు ప్రతిష్ఠ'],
  ['income, gains and friends', 'ఆదాయం, లాభాలు, మిత్రులు'],
  ['expenses, foreign lands and spiritual life', 'ఖర్చులు, విదేశాలు, ఆధ్యాత్మిక జీవితం'],
];
