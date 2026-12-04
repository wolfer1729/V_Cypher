// Plain-language wording for the Forecast section. Transit results are
// paraphrased from Phaladeepika Ch. 26 (vv. 9–24), softened where the text
// speaks of death; remedies from BPHS Ch. 84 and the remedy verses of the
// antardasha chapters; practical tips are general guidance written for this app.

import type { PlanetId } from '../engine/constants';
import type { SaturnPhase } from '../engine/transit';
import type { Pair } from './houses';

type Twelve = [Pair, Pair, Pair, Pair, Pair, Pair, Pair, Pair, Pair, Pair, Pair, Pair];

/** What each planet's transit mostly touches, in everyday words. */
export const PLANET_AREA: Record<PlanetId, Pair> = {
  Su: ['Work, status and health', 'పని, హోదా, ఆరోగ్యం'],
  Mo: ['Mood and the day’s affairs', 'మనస్సు, రోజువారీ పనులు'],
  Ma: ['Energy, property and disputes', 'శక్తి, ఆస్తి, వివాదాలు'],
  Me: ['Business, money and communication', 'వ్యాపారం, ధనం, మాటలు'],
  Ju: ['Growth, family and luck', 'అభివృద్ధి, కుటుంబం, భాగ్యం'],
  Ve: ['Comforts, money and relationships', 'సుఖాలు, ధనం, సంబంధాలు'],
  Sa: ['Long-term work, health and duties', 'దీర్ఘకాల పని, ఆరోగ్యం, బాధ్యతలు'],
  Ra: ['Unexpected events', 'అనుకోని సంఘటనలు'],
  Ke: ['Inner life and detachment', 'ఆధ్యాత్మికత, వైరాగ్యం'],
};

/** Phaladeepika 26.9–24: each planet's transit through the 12 houses from the natal Moon. */
export const TRANSIT_TEXT: Record<Exclude<PlanetId, 'Ke'>, Twelve> = {
  Su: [
    ['Tiring travel and low energy; watch your health and temper.', 'అలసట కలిగించే ప్రయాణాలు, శక్తి తక్కువ; ఆరోగ్యం, కోపం జాగ్రత్త.'],
    ['Money may go out, and someone may mislead you; check before you trust.', 'ధనం ఖర్చు కావచ్చు, ఎవరైనా మోసగించవచ్చు; నమ్మే ముందు పరిశీలించండి.'],
    ['A new position or gains, good health, and rivals back off.', 'కొత్త పదవి లేదా లాభం, మంచి ఆరోగ్యం, ప్రత్యర్థులు వెనక్కి తగ్గుతారు.'],
    ['Health has ups and downs, and there is less peace at home.', 'ఆరోగ్యంలో హెచ్చుతగ్గులు, ఇంట్లో ప్రశాంతత తక్కువ.'],
    ['Worry and stress; your health and good name need care.', 'చింత, ఒత్తిడి; ఆరోగ్యం, మంచి పేరు జాగ్రత్త.'],
    ['Health improves, rivals lose ground and worries lift.', 'ఆరోగ్యం మెరుగవుతుంది, ప్రత్యర్థులు ఓడిపోతారు, చింతలు తొలగుతాయి.'],
    ['Tiring trips and stomach trouble; avoid arguments.', 'అలసట ప్రయాణాలు, ఉదర సమస్యలు; వాదనలు వద్దు.'],
    ['Stress, heat-related illness and friction with bosses or officials.', 'ఒత్తిడి, వేడి సంబంధ అనారోగ్యం, అధికారులతో విభేదాలు.'],
    ['Low spirits and distance from close ones; avoid risks.', 'నిరుత్సాహం, ఆత్మీయులకు దూరం; సాహసాలు వద్దు.'],
    ['Success in an important task at work.', 'పనిలో ఒక ముఖ్యమైన కార్యంలో విజయం.'],
    ['A promotion or new role, honour, money and good health.', 'పదోన్నతి లేదా కొత్త బాధ్యత, గౌరవం, ధనం, ఆరోగ్యం.'],
    ['Expenses, small quarrels with friends and minor fevers.', 'ఖర్చులు, మిత్రులతో చిన్న గొడవలు, స్వల్ప జ్వరాలు.'],
  ],
  Mo: [
    ['A fortunate day; things start well.', 'అదృష్టకరమైన రోజు; పనులు బాగా మొదలవుతాయి.'],
    ['Money goes out; avoid lending or big purchases.', 'ధనం ఖర్చవుతుంది; అప్పు ఇవ్వడం, పెద్ద కొనుగోళ్లు వద్దు.'],
    ['Success in what you try.', 'ప్రయత్నించిన పనుల్లో విజయం.'],
    ['Some fear or unease; keep plans simple.', 'కొంత భయం లేదా ఆందోళన; ప్రణాళికలు సరళంగా ఉంచండి.'],
    ['Low mood; put off important decisions if you can.', 'మనస్సు బాగుండదు; వీలైతే ముఖ్య నిర్ణయాలు వాయిదా వేయండి.'],
    ['Good health, and problems ease.', 'మంచి ఆరోగ్యం, సమస్యలు తగ్గుతాయి.'],
    ['A happy day, good for company and partners.', 'సంతోషకరమైన రోజు; భాగస్వాములు, స్నేహితులతో మంచిది.'],
    ['A troublesome day (Chandrashtama): postpone big decisions, travel and new starts.', 'ఇబ్బందికరమైన రోజు (చంద్రాష్టమం): పెద్ద నిర్ణయాలు, ప్రయాణాలు, కొత్త పనులు వాయిదా వేయండి.'],
    ['Health may be off; rest well.', 'ఆరోగ్యం కొంత తగ్గవచ్చు; బాగా విశ్రాంతి తీసుకోండి.'],
    ['Wishes are fulfilled; good for work.', 'కోరికలు నెరవేరతాయి; పనికి మంచిది.'],
    ['A joyful day with gains.', 'లాభాలతో ఆనందకరమైన రోజు.'],
    ['Expenses; keep spending in check.', 'ఖర్చులు; వ్యయం అదుపులో ఉంచండి.'],
  ],
  Ma: [
    ['Low mood, distance from relatives, and heat or blood complaints.', 'నిరుత్సాహం, బంధువులకు దూరం, వేడి లేదా రక్త సంబంధ సమస్యలు.'],
    ['Heated words and money loss; guard your speech.', 'కోపపు మాటలు, ధన నష్టం; మాట జాగ్రత్త.'],
    ['Success in your efforts, gains of valuables and happiness.', 'ప్రయత్నాల్లో విజయం, విలువైన వస్తువుల లాభం, సంతోషం.'],
    ['Setbacks at work, stomach trouble and worry through relatives.', 'పనిలో వెనుకడుగు, ఉదర సమస్యలు, బంధువుల వల్ల చింత.'],
    ['Fevers, restless desires, worry about children and family quarrels.', 'జ్వరాలు, అనవసర కోరికలు, పిల్లల గురించి చింత, కుటుంబ గొడవలు.'],
    ['Disputes end, health is good, and you win and gain.', 'వివాదాలు ముగుస్తాయి, ఆరోగ్యం బాగుంటుంది, విజయం, లాభం.'],
    ['Misunderstandings with your spouse; eye or stomach complaints.', 'జీవిత భాగస్వామితో అపార్థాలు; కంటి లేదా ఉదర సమస్యలు.'],
    ['Fever, weakness, and loss of money or respect; avoid risks.', 'జ్వరం, బలహీనత, ధనం లేదా గౌరవ నష్టం; సాహసాలు వద్దు.'],
    ['Money worries and fatigue.', 'ధన చింత, అలసట.'],
    ['Efforts may stall and you may feel worn out; act carefully.', 'ప్రయత్నాలు ఆగిపోవచ్చు, అలసట; జాగ్రత్తగా నడుచుకోండి.'],
    ['Money gains, good health and gains in land or property.', 'ధన లాభం, మంచి ఆరోగ్యం, భూమి లేదా ఆస్తి లాభం.'],
    ['Expenses and heat-related illness.', 'ఖర్చులు, వేడి సంబంధ అనారోగ్యం.'],
  ],
  Me: [
    ['Money slips away.', 'ధనం చేజారుతుంది.'],
    ['Money comes in.', 'ధనం వస్తుంది.'],
    ['Trouble from rivals; be careful.', 'ప్రత్యర్థుల నుండి ఇబ్బంది; జాగ్రత్త.'],
    ['Wealth grows.', 'ధనం పెరుగుతుంది.'],
    ['Arguments with spouse or children.', 'జీవిత భాగస్వామి, పిల్లలతో వాదనలు.'],
    ['Success.', 'విజయం.'],
    ['Misunderstandings.', 'అపార్థాలు.'],
    ['Gains, and good news in the family.', 'లాభం, కుటుంబంలో శుభవార్త.'],
    ['Plans get blocked.', 'పనులకు ఆటంకాలు.'],
    ['Happiness all round.', 'అన్నివైపులా సంతోషం.'],
    ['Prosperity grows.', 'ఐశ్వర్యం పెరుగుతుంది.'],
    ['Risk of embarrassment; think before you speak.', 'అవమాన భయం; మాట్లాడే ముందు ఆలోచించండి.'],
  ],
  Ju: [
    ['A move away from home, heavy spending and irritability.', 'ఇంటికి దూరంగా వెళ్లడం, అధిక ఖర్చు, చిరాకు.'],
    ['Money, happiness at home and influence over others.', 'ధనం, గృహ సుఖం, ఇతరులపై ప్రభావం.'],
    ['Setbacks at work, distance from friends, business obstacles and minor illness.', 'ఉద్యోగంలో వెనుకడుగు, మిత్రులకు దూరం, వ్యాపార ఆటంకాలు, స్వల్ప అనారోగ్యం.'],
    ['Worries through relatives and loss of face.', 'బంధువుల వల్ల చింత, అవమానం.'],
    ['Children or good news about them, good company and favour from those in power.', 'సంతానం లేదా వారి గురించి శుభవార్త, సత్సాంగత్యం, అధికారుల అనుగ్రహం.'],
    ['Trouble from rivals and relatives; health needs care.', 'శత్రువులు, బంధువుల నుండి ఇబ్బంది; ఆరోగ్యం జాగ్రత్త.'],
    ['Travel for good causes and a happy married life; good for marriage and children.', 'శుభ కార్యాల కోసం ప్రయాణం, వైవాహిక సుఖం; వివాహం, సంతానానికి అనుకూలం.'],
    ['Tiring travel, bad luck and money loss.', 'అలసట ప్రయాణాలు, దురదృష్టం, ధన నష్టం.'],
    ['Prosperity all round.', 'అన్నివైపులా అభివృద్ధి.'],
    ['Risk to position and property; worry about children.', 'పదవి, ఆస్తికి ప్రమాదం; పిల్లల గురించి చింత.'],
    ['A new position, honour and good news about children.', 'కొత్త పదవి, గౌరవం, సంతాన శుభవార్త.'],
    ['Worry and fear about property.', 'ఆస్తి గురించి చింత, భయం.'],
  ],
  Ve: [
    ['All kinds of comforts and enjoyment.', 'అన్ని రకాల సుఖ భోగాలు.'],
    ['Money gains.', 'ధన లాభం.'],
    ['Prosperity.', 'అభివృద్ధి.'],
    ['More happiness and more friends.', 'సుఖం, మిత్రులు పెరుగుతారు.'],
    ['Good news about children.', 'సంతాన శుభవార్త.'],
    ['Risk of accidents or setbacks; be careful.', 'ప్రమాదాలు లేదా ఆటంకాల భయం; జాగ్రత్త.'],
    ['Trouble for your spouse; take care in relationships.', 'జీవిత భాగస్వామికి ఇబ్బంది; సంబంధాల్లో జాగ్రత్త.'],
    ['Money gains.', 'ధన లాభం.'],
    ['Happiness.', 'సంతోషం.'],
    ['Quarrels.', 'గొడవలు.'],
    ['Safety and security.', 'భద్రత, రక్షణ.'],
    ['Money gains.', 'ధన లాభం.'],
  ],
  Sa: [
    ['Health troubles and sad family events.', 'ఆరోగ్య సమస్యలు, కుటుంబంలో దుఃఖ సంఘటనలు.'],
    ['Money loss and worries about children.', 'ధన నష్టం, పిల్లల గురించి చింత.'],
    ['A new job or position, money and helpers.', 'కొత్త ఉద్యోగం లేదా పదవి, ధనం, సహాయకులు.'],
    ['Strain with spouse and relatives, and money loss.', 'జీవిత భాగస్వామి, బంధువులతో ఇబ్బంది, ధన నష్టం.'],
    ['Money shrinks, worry about children and confusion.', 'ధనం తగ్గుతుంది, సంతాన చింత, మనో గందరగోళం.'],
    ['Happiness all round.', 'అన్నివైపులా సంతోషం.'],
    ['Your spouse may suffer; risks during travel.', 'జీవిత భాగస్వామికి కష్టం; ప్రయాణాల్లో ప్రమాదాలు.'],
    ['Losses involving children, friends and money; health needs care.', 'పిల్లలు, మిత్రులు, ధన విషయాల్లో నష్టాలు; ఆరోగ్యం జాగ్రత్త.'],
    ['Money loss, obstacles to good works and worry about elders.', 'ధన నష్టం, సత్కార్యాలకు ఆటంకాలు, పెద్దల గురించి చింత.'],
    ['Loss of honour, poor choices and illness; take care at work.', 'గౌరవ నష్టం, తప్పుడు నిర్ణయాలు, అనారోగ్యం; పనిలో జాగ్రత్త.'],
    ['Happiness, money and special honour.', 'సంతోషం, ధనం, విశేష గౌరవం.'],
    ['Business without profit, losses through rivals, and family health worries.', 'లాభం లేని వ్యాపారం, శత్రువుల వల్ల నష్టం, కుటుంబ ఆరోగ్య చింత.'],
  ],
  // The text gives Rahu only and notes that Ketu is read the same way.
  Ra: [
    ['Health needs care.', 'ఆరోగ్యం జాగ్రత్త.'],
    ['Money loss.', 'ధన నష్టం.'],
    ['Happiness.', 'సంతోషం.'],
    ['Sorrow.', 'దుఃఖం.'],
    ['Financial loss.', 'ఆర్థిక నష్టం.'],
    ['Happiness.', 'సంతోషం.'],
    ['Losses.', 'నష్టాలు.'],
    ['Serious risks: avoid danger and look after your health.', 'తీవ్ర ప్రమాదాలు: సాహసాలు మానండి, ఆరోగ్యం చూసుకోండి.'],
    ['Losses.', 'నష్టాలు.'],
    ['Gains.', 'లాభాలు.'],
    ['Happiness.', 'సంతోషం.'],
    ['Expenses.', 'ఖర్చులు.'],
  ],
};

export function transitText(p: PlanetId, house: number): Pair {
  return TRANSIT_TEXT[p === 'Ke' ? 'Ra' : p][house - 1];
}

/** Verse in Phaladeepika Ch. 26 for each planet's house results. */
export const TRANSIT_REF: Record<PlanetId, string> = {
  Su: '26.9–11',
  Mo: '26.12',
  Ma: '26.13–16',
  Me: '26.17',
  Ju: '26.18–20',
  Ve: '26.21',
  Sa: '26.22–23',
  Ra: '26.24',
  Ke: '26.24',
};

/** Tara bala: the day's star counted from the birth star. */
export const TARA_TEXT: Pair[] = [
  ['Your birth star day: a mixed day, take it easy.', 'జన్మ తార: మిశ్రమ ఫలం; తేలికగా తీసుకోండి.'],
  ['Sampat (wealth): good for money matters.', 'సంపత్ తార: ధన విషయాలకు మంచిది.'],
  ['Vipat (obstacles): avoid new starts.', 'విపత్ తార: ఆటంకాలు; కొత్త పనులు వద్దు.'],
  ['Kshema (well-being): a safe day.', 'క్షేమ తార: క్షేమం; సురక్షితమైన రోజు.'],
  ['Pratyak (opposition): expect resistance.', 'ప్రత్యక్ తార: వ్యతిరేకత; అడ్డంకులు ఎదురవుతాయి.'],
  ['Sadhana (achievement): good for effort.', 'సాధన తార: ప్రయత్నాలకు మంచిది.'],
  ['Naidhana: the hardest star of the nine; be careful.', 'నైధన తార: తొమ్మిదింటిలో అత్యంత ప్రతికూలం; జాగ్రత్త.'],
  ['Mitra (friend): helpful people around you.', 'మిత్ర తార: సహాయం చేసే మనుషులు.'],
  ['Parama Mitra (best friend): a good day.', 'పరమ మిత్ర తార: చాలా అనుకూలమైన రోజు.'],
];

export const SATURN_PHASE_TEXT: Record<Exclude<SaturnPhase, null>, { name: Pair; text: Pair }> = {
  sadeSati1: {
    name: ['Sade Sati, first phase', 'ఏలినాటి శని, మొదటి దశ'],
    text: ['Saturn is 12th from your Moon: more expenses and effort; patience pays.', 'చంద్రుని నుండి 12లో శని: ఖర్చులు, శ్రమ ఎక్కువ; ఓపికతో ఫలితం.'],
  },
  sadeSati2: {
    name: ['Sade Sati, peak phase', 'ఏలినాటి శని, మధ్య దశ'],
    text: ['Saturn is over your Moon: pressure and tiredness; look after health and avoid big risks.', 'చంద్రునిపై శని: ఒత్తిడి, అలసట; ఆరోగ్యం జాగ్రత్త, పెద్ద సాహసాలు వద్దు.'],
  },
  sadeSati3: {
    name: ['Sade Sati, last phase', 'ఏలినాటి శని, చివరి దశ'],
    text: ['Saturn is 2nd from your Moon: money and family matters need care; things slowly improve.', 'చంద్రుని నుండి 2లో శని: ధనం, కుటుంబ విషయాల్లో జాగ్రత్త; క్రమంగా మెరుగుపడుతుంది.'],
  },
  ardhashtama: {
    name: ['Ardhashtama Shani', 'అర్ధాష్టమ శని'],
    text: ['Saturn is 4th from your Moon: home, mother and peace of mind need care.', 'చంద్రుని నుండి 4లో శని: ఇల్లు, తల్లి, మనశ్శాంతి విషయంలో జాగ్రత్త.'],
  },
  ashtama: {
    name: ['Ashtama Shani', 'అష్టమ శని'],
    text: ['Saturn is 8th from your Moon, its hardest transit: go slow, avoid risks and look after your health.', 'చంద్రుని నుండి 8లో శని, అత్యంత కష్టమైన సంచారం: నిదానంగా వెళ్లండి, సాహసాలు వద్దు, ఆరోగ్యం చూసుకోండి.'],
  },
};

/** What each house is about, for dasha themes. */
export const HOUSE_TOPICS: Pair[] = [
  ['health and personal life', 'ఆరోగ్యం, వ్యక్తిగత జీవితం'],
  ['money, family and speech', 'ధనం, కుటుంబం, మాట'],
  ['courage, siblings and short trips', 'ధైర్యం, సోదరులు, చిన్న ప్రయాణాలు'],
  ['home, mother, property and vehicles', 'ఇల్లు, తల్లి, ఆస్తి, వాహనాలు'],
  ['children, studies and creativity', 'సంతానం, చదువు, సృజనాత్మకత'],
  ['health issues, loans, rivals and service', 'అనారోగ్యం, అప్పులు, ప్రత్యర్థులు, సేవ'],
  ['marriage and partnerships', 'వివాహం, భాగస్వామ్యాలు'],
  ['sudden changes and hidden matters', 'ఆకస్మిక మార్పులు, రహస్య విషయాలు'],
  ['luck, father, faith and long journeys', 'భాగ్యం, తండ్రి, ధర్మం, దూర ప్రయాణాలు'],
  ['career and reputation', 'వృత్తి, పేరు ప్రతిష్ఠ'],
  ['income and gains', 'ఆదాయం, లాభాలు'],
  ['expenses, foreign lands and rest', 'ఖర్చులు, విదేశాలు, విశ్రాంతి'],
];

// ---------------------------------------------------------------- what to do

/** Practical tips when a planet is helping you, and when it is troubling you. */
export const TIPS: Record<PlanetId, { good: Pair; care: Pair }> = {
  Su: {
    good: ['Approach seniors, apply for promotions and take the lead.', 'పెద్దలను సంప్రదించండి, పదోన్నతికి ప్రయత్నించండి, నాయకత్వం తీసుకోండి.'],
    care: ['Look after your health and avoid clashes with bosses; keep your word.', 'ఆరోగ్యం చూసుకోండి, పై అధికారులతో గొడవలు వద్దు; ఇచ్చిన మాట నిలబెట్టుకోండి.'],
  },
  Mo: {
    good: ['Meet people, start small tasks and enjoy family time.', 'మనుషులను కలవండి, చిన్న పనులు మొదలుపెట్టండి, కుటుంబంతో గడపండి.'],
    care: ['Rest well and avoid hasty, emotional decisions.', 'బాగా విశ్రాంతి తీసుకోండి, ఆవేశంలో నిర్ణయాలు వద్దు.'],
  },
  Ma: {
    good: ['Good for property work, sport and bold steps.', 'ఆస్తి పనులు, క్రీడలు, ధైర్యమైన అడుగులకు మంచిది.'],
    care: ['Avoid arguments, rash driving and risky ventures; exercise to let off steam.', 'వాదనలు, వేగంగా వాహనం నడపడం, సాహస పనులు వద్దు; వ్యాయామం చేయండి.'],
  },
  Me: {
    good: ['Good for business, studies, writing and deals.', 'వ్యాపారం, చదువు, రాతలు, ఒప్పందాలకు మంచిది.'],
    care: ['Read contracts carefully; think before you speak or sign.', 'ఒప్పందాలు జాగ్రత్తగా చదవండి; మాట్లాడే ముందు, సంతకం చేసే ముందు ఆలోచించండి.'],
  },
  Ju: {
    good: ['Good for family events, studies, marriage talks and investments.', 'శుభకార్యాలు, చదువు, వివాహ ప్రయత్నాలు, పెట్టుబడులకు మంచిది.'],
    care: ['Avoid big investments without advice; respect teachers and elders.', 'సలహా లేకుండా పెద్ద పెట్టుబడులు వద్దు; గురువులను, పెద్దలను గౌరవించండి.'],
  },
  Ve: {
    good: ['Good for relationships, purchases, art and celebrations.', 'సంబంధాలు, కొనుగోళ్లు, కళలు, వేడుకలకు మంచిది.'],
    care: ['Be patient with your partner and avoid overspending on luxuries.', 'జీవిత భాగస్వామితో ఓపికగా ఉండండి, విలాసాలపై అధిక ఖర్చు వద్దు.'],
  },
  Sa: {
    good: ['Good for long-term projects, property and steady jobs.', 'దీర్ఘకాల ప్రాజెక్టులు, ఆస్తి, స్థిరమైన ఉద్యోగానికి మంచిది.'],
    care: ['Work steadily, keep routines, get health check-ups and avoid shortcuts.', 'నిదానంగా పని చేయండి, క్రమశిక్షణ పాటించండి, ఆరోగ్య పరీక్షలు చేయించుకోండి, అడ్డదారులు వద్దు.'],
  },
  Ra: {
    good: ['Good for travel, technology and dealings abroad.', 'ప్రయాణాలు, సాంకేతికత, విదేశీ వ్యవహారాలకు మంచిది.'],
    care: ['Avoid risky deals, speculation and new bad habits; double-check what you hear.', 'ప్రమాదకర ఒప్పందాలు, జూదం వంటివి, చెడు అలవాట్లు వద్దు; విన్నది నిర్ధారించుకోండి.'],
  },
  Ke: {
    good: ['Good for prayer, meditation and research.', 'ప్రార్థన, ధ్యానం, పరిశోధనకు మంచిది.'],
    care: ['Stay grounded and avoid sudden changes; spend time in prayer or meditation.', 'స్థిరంగా ఉండండి, ఆకస్మిక మార్పులు వద్దు; ప్రార్థన, ధ్యానంలో సమయం గడపండి.'],
  },
};

/** Traditional remedies (pariharam) for a troubling planet. */
export const REMEDIES: Record<PlanetId, { text: Pair; mantra: Pair; day: Pair; ref: string }> = {
  Su: {
    text: ['Worship the Sun (Aditya Hridayam); offer water to the rising Sun; honour your father and elders.', 'సూర్య ఆరాధన (ఆదిత్య హృదయం); ఉదయించే సూర్యునికి అర్ఘ్యం; తండ్రిని, పెద్దలను గౌరవించండి.'],
    mantra: ['Om Suryaya Namaha', 'ఓం సూర్యాయ నమః'],
    day: ['Sunday', 'ఆదివారం'],
    ref: 'BPHS 84; Surya antardasha remedies',
  },
  Mo: {
    text: ['Pray to Goddess Durga or Lakshmi; give rice or milk to the needy; care for your mother.', 'దుర్గ లేదా లక్ష్మీ దేవి ప్రార్థన; అవసరమైన వారికి బియ్యం లేదా పాలు దానం; తల్లిని చూసుకోండి.'],
    mantra: ['Om Chandraya Namaha', 'ఓం చంద్రాయ నమః'],
    day: ['Monday', 'సోమవారం'],
    ref: 'BPHS 84; Chandra antardasha remedies',
  },
  Ma: {
    text: ['Rudra japa or Hanuman / Subrahmanya worship; give red lentils; keep your temper.', 'రుద్ర జపం లేదా హనుమాన్ / సుబ్రహ్మణ్య ఆరాధన; ఎర్ర కందిపప్పు దానం; కోపం అదుపులో ఉంచండి.'],
    mantra: ['Om Angarakaya Namaha', 'ఓం అంగారకాయ నమః'],
    day: ['Tuesday', 'మంగళవారం'],
    ref: 'BPHS 84; Mangal antardasha remedies',
  },
  Me: {
    text: ['Recite the Vishnu Sahasranama; give green gram; help students.', 'విష్ణు సహస్రనామ పారాయణం; పెసలు దానం; విద్యార్థులకు సహాయం.'],
    mantra: ['Om Budhaya Namaha', 'ఓం బుధాయ నమః'],
    day: ['Wednesday', 'బుధవారం'],
    ref: 'BPHS 84; Budh antardasha remedies',
  },
  Ju: {
    text: ['Recite the Shiva Sahasranama or pray to your family deity; give turmeric or chana dal; respect teachers.', 'శివ సహస్రనామం లేదా ఇష్టదేవతా ప్రార్థన; పసుపు లేదా శనగపప్పు దానం; గురువులను గౌరవించండి.'],
    mantra: ['Om Gurave Namaha', 'ఓం గురవే నమః'],
    day: ['Thursday', 'గురువారం'],
    ref: 'BPHS 84; Guru antardasha remedies',
  },
  Ve: {
    text: ['Worship Goddess Lakshmi or Durga; give white rice or curd; respect women and your spouse.', 'లక్ష్మీ లేదా దుర్గా ఆరాధన; తెల్ల బియ్యం లేదా పెరుగు దానం; స్త్రీలను, జీవిత భాగస్వామిని గౌరవించండి.'],
    mantra: ['Om Shukraya Namaha', 'ఓం శుక్రాయ నమః'],
    day: ['Friday', 'శుక్రవారం'],
    ref: 'BPHS 84; Shukra antardasha remedies',
  },
  Sa: {
    text: ['Mrityunjaya japa or Hanuman worship; light a sesame-oil lamp; give black sesame or blankets; help the elderly and workers.', 'మృత్యుంజయ జపం లేదా హనుమాన్ ఆరాధన; నువ్వుల నూనె దీపం; నల్ల నువ్వులు లేదా కంబళ్లు దానం; వృద్ధులకు, శ్రామికులకు సహాయం.'],
    mantra: ['Om Shanaishcharaya Namaha', 'ఓం శనైశ్చరాయ నమః'],
    day: ['Saturday', 'శనివారం'],
    ref: 'BPHS 84; Shani antardasha remedies',
  },
  Ra: {
    text: ['Worship Goddess Durga (Naga puja is also traditional); feed the needy; stay away from intoxicants.', 'దుర్గా దేవి ఆరాధన (నాగ పూజ కూడా సంప్రదాయం); అన్నార్తులకు అన్నదానం; మత్తు పదార్థాలకు దూరం.'],
    mantra: ['Om Rahave Namaha', 'ఓం రాహవే నమః'],
    day: ['Saturday', 'శనివారం'],
    ref: 'BPHS 84; Rahu antardasha remedies',
  },
  Ke: {
    text: ['Worship Lord Ganesha or Goddess Durga; Mrityunjaya japa; give to temples or the poor.', 'గణపతి లేదా దుర్గా దేవి ఆరాధన; మృత్యుంజయ జపం; దేవాలయాలకు, పేదలకు దానం.'],
    mantra: ['Om Ketave Namaha', 'ఓం కేతవే నమః'],
    day: ['Tuesday', 'మంగళవారం'],
    ref: 'BPHS 84; Ketu antardasha remedies',
  },
};

/** Day-level practical tips. */
export const DAY_TIPS = {
  good: ['A good day to start important work, meet people and make plans.', 'ముఖ్యమైన పనులు మొదలుపెట్టడానికి, మనుషులను కలవడానికి, ప్రణాళికలకు మంచి రోజు.'] as Pair,
  mixed: ['An ordinary day: carry on with routine work; start big things on a better day.', 'సాధారణ రోజు: రోజువారీ పనులు కొనసాగించండి; పెద్ద పనులు మంచి రోజున మొదలుపెట్టండి.'] as Pair,
  care: ['Go slow today: avoid new starts, big purchases and arguments; a short prayer helps settle the mind.', 'ఈ రోజు నిదానంగా ఉండండి: కొత్త పనులు, పెద్ద కొనుగోళ్లు, వాదనలు వద్దు; కాసేపు ప్రార్థన మనసును శాంతపరుస్తుంది.'] as Pair,
};
