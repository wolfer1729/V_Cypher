// General effects of each planet's mahadasha, paraphrased from Phaladeepika
// Ch. 19. Some verses apply only when the planet is well or badly placed; the
// UI marks which one fits the chart.

import type { PlanetId } from '../engine/constants';
import type { Pair } from './houses';

/** When a verse applies. 'strong' = well placed, 'weak' = badly placed. */
export type DashaWhen = 'always' | 'strong' | 'weak' | 'rahuGood' | 'rahuSign';

export interface DashaText {
  when: DashaWhen;
  text: Pair;
  ref: string;
}

export const DASHA_TEXTS: Record<PlanetId, DashaText[]> = {
  Su: [
    { when: 'strong', ref: '19.6', text: ['Gains through bold effort, travel and contests; fame, success in ventures, firmness, devotion to duty and happiness.', 'సాహసం, ప్రయాణాలు, పోటీల ద్వారా లాభం; కీర్తి, పనుల్లో విజయం, దృఢత్వం, కర్తవ్య నిష్ఠ, సుఖం.'] },
    { when: 'weak', ref: '19.5', text: ['Quarrels and the displeasure of authorities, illness among relatives, wandering and anxiety; risk of loss by fire; strain on spouse and children.', 'కలహాలు, అధికారుల ఆగ్రహం, బంధువులకు అనారోగ్యం, సంచారం, ఆందోళన; అగ్ని వల్ల నష్ట భయం; భార్యా పిల్లలకు కష్టం.'] },
    { when: 'always', ref: '19.18', text: ['Gains through authority or contest, but eye, stomach or dental complaints, strain on the family and separation from elders.', 'అధికారం లేదా పోటీ ద్వారా లాభం; కానీ కంటి, ఉదర, దంత సమస్యలు, కుటుంబానికి కష్టం, పెద్దల నుండి వియోగం.'] },
  ],
  Mo: [
    { when: 'strong', ref: '19.7–8', text: ['Peace of mind, success, wealth, good food, family happiness, clothes, ornaments and land, in full when the Moon is strong (waxing).', 'మనశ్శాంతి, విజయం, ధనం, మంచి భోజనం, కుటుంబ సుఖం, వస్త్రాలు, ఆభరణాలు, భూమి; చంద్రుడు బలంగా (వృద్ధిలో) ఉంటే పూర్తిగా.'] },
    { when: 'always', ref: '19.19', text: ['Gains through prayer and the favour of elders and those in power; family, wealth, land and comforts, with some friction and rheumatic complaints.', 'ప్రార్థన, పెద్దలు, అధికారుల అనుగ్రహంతో లాభం; కుటుంబం, ధనం, భూమి, సుఖాలు; కొంత విరోధం, వాత సమస్యలు.'] },
  ],
  Ma: [
    { when: 'always', ref: '19.9', text: ['Gains through bold or forceful means, but bilious ailments and fevers, and quarrels with family and elders.', 'సాహస లేదా బలవంతపు మార్గాల్లో లాభం; కానీ పిత్త వ్యాధులు, జ్వరాలు, కుటుంబం, పెద్దలతో కలహాలు.'] },
    { when: 'always', ref: '19.20', text: ['Efforts in land, litigation and government; acquires land and cattle, but friction with children and siblings, heat-related illness and losses.', 'భూమి, వ్యాజ్యాలు, ప్రభుత్వ వ్యవహారాల్లో ప్రయత్నం; భూమి, పశువుల లాభం; కానీ సంతానం, సోదరులతో విరోధం, ఉష్ణ వ్యాధులు, నష్టాలు.'] },
  ],
  Me: [
    { when: 'always', ref: '19.10', text: ['Friends and happiness, praise from the learned, fame, eloquence and helping others; joy to family and friends.', 'మిత్రులు, సుఖం, పండితుల ప్రశంస, కీర్తి, వాక్చాతుర్యం, పరోపకారం; కుటుంబం, మిత్రులకు ఆనందం.'] },
    { when: 'always', ref: '19.24', text: ['Learning or teaching, gains of land and wealth, the company of eminent people and devotion; minor wind, bile or phlegm complaints.', 'విద్యార్జన లేదా బోధన, భూమి, ధన లాభం, ప్రముఖుల సాంగత్యం, దైవభక్తి; వాత, పిత్త, కఫ సమస్యలు స్వల్పంగా.'] },
  ],
  Ju: [
    { when: 'always', ref: '19.11', text: ['Religious pursuits, children or joy through them, honour, praise, vehicles, fulfilled ambitions and harmony at home.', 'ధార్మిక కార్యాలు, సంతానం లేదా సంతాన సుఖం, గౌరవం, ప్రశంస, వాహనాలు, కోరికలు నెరవేరడం, గృహ సామరస్యం.'] },
    { when: 'always', ref: '19.22', text: ['New possessions, respect and dignity, children, wealth and friends, admired speech; some separation from elders and ear or phlegm trouble.', 'కొత్త వస్తువులు, గౌరవం, సంతానం, ధనం, మిత్రులు, వాక్కుకు ప్రశంస; పెద్దల నుండి కొంత వియోగం, చెవి లేదా కఫ సమస్యలు.'] },
  ],
  Ve: [
    { when: 'always', ref: '19.12', text: ['Comforts and pleasures, good vehicles, jewels, honours, journeys, intellectual pursuits and celebrations at home.', 'సుఖ భోగాలు, మంచి వాహనాలు, ఆభరణాలు, సన్మానాలు, ప్రయాణాలు, విద్యా కార్యాలు, ఇంట్లో శుభకార్యాలు.'] },
    { when: 'always', ref: '19.26', text: ['Gains of jewels, clothes, wealth and trade; but separation from elders and some loss of peace of mind.', 'ఆభరణాలు, వస్త్రాలు, ధనం, వ్యాపార లాభం; కానీ పెద్దల నుండి వియోగం, కొంత మనశ్శాంతి లోపం.'] },
  ],
  Sa: [
    { when: 'always', ref: '19.13', text: ['Illness in the family (rheumatism, gout), losses in farming, gossip, servants leaving and loss of wealth.', 'కుటుంబంలో అనారోగ్యం (వాతం, కీళ్ల నొప్పులు), వ్యవసాయ నష్టం, నిందలు, సేవకులు వదిలిపోవడం, ధన నష్టం.'] },
    { when: 'always', ref: '19.23', text: ['Gains through unrest or upheaval, help from servants and elders, cattle; but strain on the family and wind, phlegm or piles.', 'అశాంతి లేదా కల్లోలాల ద్వారా లాభం, సేవకులు, పెద్దల సహాయం, పశువులు; కానీ కుటుంబానికి కష్టం, వాత, కఫ, మూలవ్యాధి.'] },
  ],
  Ra: [
    { when: 'always', ref: '19.14', text: ['Dangers from authorities, theft, poison, fire or weapons; worry about children, loss of reputation and setbacks.', 'అధికారులు, దొంగలు, విషం, అగ్ని, ఆయుధాల నుండి ప్రమాదం; సంతాన చింత, అపకీర్తి, ఆటంకాలు.'] },
    { when: 'rahuGood', ref: '19.15', text: ['Splendour, success in ventures, a happy home, lasting wealth and wide fame.', 'వైభవం, పనుల్లో విజయం, సుఖ గృహం, స్థిర ధనం, విస్తృత కీర్తి.'] },
    { when: 'rahuSign', ref: '19.16', text: ['Honour, land, vehicles and servants, though they may not last beyond the dasha.', 'గౌరవం, భూమి, వాహనాలు, సేవకులు; కానీ దశ ముగిశాక నిలవకపోవచ్చు.'] },
  ],
  Ke: [
    { when: 'always', ref: '19.25', text: ['Sorrow and confusion through relationships, trouble from the powerful, loss of wealth, a possible move away from home, and dental or leg ailments.', 'సంబంధాల వల్ల దుఃఖం, గందరగోళం, బలవంతుల నుండి ఇబ్బంది, ధన నష్టం, స్వస్థలం విడిచి వెళ్లే అవకాశం, దంత లేదా కాళ్ల సమస్యలు.'] },
  ],
};

export type Placement = 'strong' | 'weak' | 'mixed';

const STRONG_DIGNITY = ['exalted', 'moolatrikona', 'own', 'great-friend', 'friend'];
const WEAK_DIGNITY = ['debilitated', 'enemy', 'great-enemy'];
const DUSTHANA = [6, 8, 12];
const KENDRA_TRIKONA = [1, 4, 5, 7, 9, 10];
const BENEFICS: PlanetId[] = ['Ju', 'Ve', 'Me'];

interface Placed {
  id: PlanetId;
  sign: number;
  house: number;
  dignity: string;
}

/** Well placed: good dignity and not in a dusthana. Badly placed: poor dignity or in a dusthana. */
export function placementOf(p: Placed): Placement {
  if (WEAK_DIGNITY.includes(p.dignity) || DUSTHANA.includes(p.house)) return 'weak';
  if (STRONG_DIGNITY.includes(p.dignity)) return 'strong';
  return 'mixed';
}

/** Does a verse's condition hold for this planet in this chart? */
export function dashaFits(when: DashaWhen, p: Placed, all: Placed[]): boolean {
  switch (when) {
    case 'always':
      return true;
    case 'strong':
    case 'weak':
      return placementOf(p) === when;
    case 'rahuGood':
      return KENDRA_TRIKONA.includes(p.house) || all.some((o) => BENEFICS.includes(o.id) && o.sign === p.sign);
    case 'rahuSign':
      return [5, 7, 11].includes(p.sign);
  }
}
