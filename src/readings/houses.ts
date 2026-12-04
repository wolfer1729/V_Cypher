// Effects of each planet in each house (from the lagna), paraphrased from two
// classical sources. These are summaries written for this app, not quotations
// from any translation. Each entry is [English, Telugu].
//
//  * Phaladeepika (Mantreswara), Ch. 8, vv. 1–33.
//  * Bhrigu Sutras (attributed to Maharishi Bhrigu), the chapter for each planet.
//    Rahu and Ketu share one set of sutras.
//
// Both texts add that the full effect comes when the planet is near the middle
// of the house (Phaladeepika 8.35) and that Rahu acts like Saturn and Ketu like
// Mars (8.34).

import type { PlanetId } from '../engine/constants';

export type Pair = [en: string, te: string];
type Twelve = [Pair, Pair, Pair, Pair, Pair, Pair, Pair, Pair, Pair, Pair, Pair, Pair];

// ---------------------------------------------------------------- Phaladeepika Ch. 8

export const PHALADEEPIKA_HOUSES: Record<PlanetId, Twelve> = {
  Su: [
    ['Thin hair, a lean, tall body and a hot, impetuous temper; brave but impatient. Prone to eye trouble (the text names eye problems for Aries, Cancer and Leo lagnas, and loss of wealth and children for Libra).', 'పలుచని జుట్టు, సన్నని పొడవైన శరీరం, వేడి ఆవేశ స్వభావం; ధైర్యం ఉన్నా అసహనం. కంటి సమస్యలకు అవకాశం (మేష, కర్కాటక, సింహ లగ్నాలకు కంటి దోషాలు, తుల లగ్నానికి ధన, సంతాన నష్టం అని గ్రంథం).'],
    ['Little learning, a bold, unabashed manner and halting speech.', 'విద్య తక్కువ, సంకోచం లేని స్వభావం, మాటలో తడబాటు.'],
    ['Strong, brave, wealthy and generous, but at odds with relatives.', 'బలం, పరాక్రమం, ధనం, దానగుణం; కానీ బంధువులతో విరోధం.'],
    ['Lacks comfort, relatives, land, friends and a settled home; may serve the government and lose ancestral property.', 'సుఖం, బంధువులు, భూమి, మిత్రులు, స్థిర గృహం లోపిస్తాయి; ప్రభుత్వ సేవ, పిత్రార్జిత ఆస్తి నష్టం కావచ్చు.'],
    ['Intelligent but short-tempered, with little happiness, wealth or children; fond of wandering in wild places.', 'బుద్ధిమంతుడు కానీ కోపస్వభావం; సుఖం, ధనం, సంతానం తక్కువ; అడవి ప్రాంతాల్లో సంచారం.'],
    ['Rises to high position and fame, with good qualities and wealth; overcomes enemies.', 'ఉన్నత పదవి, కీర్తి, సద్గుణాలు, ధనం; శత్రువులను జయిస్తాడు.'],
    ['Displeasure of authorities, a blemished body, difficulty in marriage and humiliation from others.', 'అధికారుల ఆగ్రహం, శరీర దోషం, వివాహంలో ఇబ్బందులు, ఇతరుల నుండి అవమానం.'],
    ['Loss of wealth and friends, a shorter life and weak eyesight.', 'ధనం, మిత్రుల నష్టం, ఆయుర్దాయం తక్కువ, దృష్టి బలహీనం.'],
    ['The father may suffer, but has children and relatives and reveres gods and the learned.', 'తండ్రికి కష్టం కలగవచ్చు; సంతానం, బంధువులు ఉంటారు; దేవతలను, పండితులను గౌరవిస్తాడు.'],
    ['Children, vehicles, praise, intelligence, wealth, strength and fame; a ruler-like position.', 'సంతానం, వాహనాలు, ప్రశంస, బుద్ధి, ధనం, బలం, కీర్తి; రాజ సమాన స్థితి.'],
    ['Very wealthy and long-lived, with high status and free from sorrow.', 'అధిక ధనం, దీర్ఘాయువు, ఉన్నత స్థానం, దుఃఖం లేని జీవితం.'],
    ['Strained relations with the father, weak eyesight, and lack of wealth and children.', 'తండ్రితో విభేదాలు, దృష్టి బలహీనం, ధనం, సంతానం లోపం.'],
  ],
  Mo: [
    ['If the Moon is waxing: a strong body, long life, fearless, powerful and wealthy. If waning, the reverse.', 'వృద్ధి చంద్రుడైతే: బలమైన శరీరం, దీర్ఘాయువు, నిర్భయం, శక్తి, ధనం. క్షీణ చంద్రుడైతే దీనికి విరుద్ధం.'],
    ['Wealthy, learned and sweet-spoken; enjoys pleasures, though some limb may be weak.', 'ధనం, విద్య, మధుర భాషణ; భోగప్రియుడు, కానీ ఏదో ఒక అవయవ లోపం ఉండవచ్చు.'],
    ['Has siblings; strong and passionate, but very miserly.', 'సోదరులు ఉంటారు; బలం, కామాసక్తి; కానీ మహా లోభి.'],
    ['Happy and pleasure-loving, generous, with friends and vehicles, and well known.', 'సుఖం, భోగం, దానగుణం; మిత్రులు, వాహనాలు, కీర్తి.'],
    ['Good children, keen intelligence and a gentle manner; may become a minister.', 'మంచి సంతానం, తీక్ష్ణ బుద్ధి, మృదు స్వభావం; మంత్రి కావచ్చు.'],
    ['A shorter life, dullness, stomach complaints and humiliation.', 'అల్పాయువు, మందబుద్ధి, ఉదర వ్యాధులు, అవమానం.'],
    ['Attractive, and loved by a beautiful, devoted spouse.', 'అందమైనవాడు; అందమైన, అనురాగం గల జీవిత భాగస్వామి ప్రేమ.'],
    ['Illness and a shorter life.', 'రోగాలు, అల్పాయువు.'],
    ['Prosperous, virtuous and blessed with children; undertakings succeed from the start.', 'ఐశ్వర్యం, ధర్మబుద్ధి, సంతానం; ప్రారంభించిన పనులు మొదటి నుండే ఫలిస్తాయి.'],
    ['Does good deeds and supports the virtuous.', 'సత్కార్యాలు చేస్తాడు, సజ్జనులకు సహాయకుడు.'],
    ['High-minded and long-lived, with wealth, children and servants.', 'ఉదాత్త మనస్సు, దీర్ఘాయువు, ధనం, సంతానం, సేవకులు.'],
    ['Disliked by others, unhappy, insulted and very lazy.', 'ఇతరులకు అప్రియుడు, దుఃఖం, అవమానం, అధిక సోమరితనం.'],
  ],
  Ma: [
    ['An injury or scar on the body, a shorter life, and a harsh, daring nature.', 'శరీరంపై గాయం లేదా మచ్చ, అల్పాయువు, కఠిన సాహస స్వభావం.'],
    ['An unattractive face, little learning or wealth, and dependence on bad company.', 'ముఖ వికారం, విద్య, ధనం తక్కువ, దుర్జనులపై ఆధారం.'],
    ['Good qualities, wealth, courage and happiness; hard to defeat, but few or no brothers.', 'సద్గుణాలు, ధనం, ధైర్యం, సుఖం; అజేయుడు, కానీ సోదరులు ఉండరు.'],
    ['Lacks friends, the mother’s support, land, happiness, a home and vehicles.', 'మిత్రులు, తల్లి సుఖం, భూమి, సుఖం, ఇల్లు, వాహనాలు లోపిస్తాయి.'],
    ['Unhappy, few children, many reverses, backbiting and an unsteady mind.', 'దుఃఖం, సంతానం లోపం, కష్టాలు, చాడీలు, చంచల మనస్సు.'],
    ['Passionate, wealthy and famous; victorious, with high status.', 'కామాసక్తి, ధనం, కీర్తి; విజయం, ఉన్నత స్థానం.'],
    ['Improper deeds, illness, wandering, and trouble or loss concerning the spouse.', 'అనుచిత కార్యాలు, రోగ బాధ, సంచారం, జీవిత భాగస్వామికి కష్టం లేదా నష్టం.'],
    ['A weak or blemished body, poverty, a shorter life and ill repute.', 'శరీర దోషం, దారిద్ర్యం, అల్పాయువు, అపకీర్తి.'],
    ['Close to rulers yet disliked by others; the father may suffer; given to violence.', 'రాజాశ్రయం ఉన్నా ఇతరులకు అప్రియుడు; తండ్రికి కష్టం; హింసా ప్రవృత్తి.'],
    ['Rises to high rank; stern but generous, and praised by important people.', 'ఉన్నత పదవి; కఠినుడైనా దానశీలి, పెద్దల ప్రశంస.'],
    ['Wealth and happiness, courage, freedom from sorrow and good character.', 'ధనం, సుఖం, ధైర్యం, దుఃఖం లేని జీవితం, సత్ప్రవర్తన.'],
    ['Eye trouble, harshness, trouble in marriage, and a slanderous, mean streak.', 'కంటి దోషం, కాఠిన్యం, వైవాహిక కష్టం, చాడీలు చెప్పే నీచ స్వభావం.'],
  ],
  Me: [
    ['Long-lived, sweet and clever in speech, sharp-witted and learned in many subjects.', 'దీర్ఘాయువు, మధురమైన చతురమైన మాట, తీక్ష్ణ బుద్ధి, అనేక శాస్త్రాల్లో పాండిత్యం.'],
    ['Earns wealth by his own talent; a poet and a sincere, attractive speaker who eats well.', 'స్వశక్తితో ధనార్జన; కవి, నిజాయితీ గల ఆకర్షణీయ వాక్కు, మంచి భోజనం.'],
    ['Brave, with good siblings and an average span of life, but toil and low spirits.', 'ధైర్యం, మంచి సోదరులు, మధ్యమ ఆయుష్షు; కానీ శ్రమ, నిరుత్సాహం.'],
    ['Learned and witty, happy, with friends, land, grain and wealth.', 'విద్య, హాస్యచతురత, సుఖం; మిత్రులు, భూమి, ధాన్యం, ధనం.'],
    ['Learned, happy and courageous, with many children and skill in mantras.', 'విద్య, సుఖం, ధైర్యం; అనేక సంతానం, మంత్ర విద్యలో నేర్పు.'],
    ['Quarrelsome, harsh-spoken and lazy, but subdues enemies.', 'వివాదప్రియుడు, కఠిన భాషణ, సోమరితనం; కానీ శత్రువులను అణచివేస్తాడు.'],
    ['Learned and well dressed, distinguished, with a wealthy spouse.', 'విద్య, చక్కని వేషధారణ, గొప్పతనం; ధనవంతురాలైన జీవిత భాగస్వామి.'],
    ['Famous and long-lived; supports the family; a leader or commander.', 'కీర్తి, దీర్ఘాయువు; కుటుంబ పోషకుడు; నాయకుడు లేదా సేనాధిపతి.'],
    ['Learned and wealthy, of good conduct, religious and very eloquent.', 'విద్య, ధనం, సత్ప్రవర్తన, ధర్మబుద్ధి, వాక్చాతుర్యం.'],
    ['Succeeds in whatever he undertakes; learned, strong, intelligent, happy and truthful.', 'చేపట్టిన పనుల్లో విజయం; విద్య, బలం, బుద్ధి, సుఖం, సత్యవాక్కు.'],
    ['Long-lived, truthful, very rich and happy, with servants.', 'దీర్ఘాయువు, సత్యవంతుడు, మహా ధనం, సుఖం, సేవకులు.'],
    ['Unhappy, unlearned, humiliated, harsh and inactive.', 'దుఃఖం, విద్యాహీనత, అవమానం, కాఠిన్యం, సోమరితనం.'],
  ],
  Ju: [
    ['Handsome, fortunate, long-lived, fearless and blessed with children.', 'అందం, అదృష్టం, దీర్ఘాయువు, నిర్భయం, సంతాన భాగ్యం.'],
    ['Eloquent and fond of good food, with a pleasant face, wealth and learning.', 'వాక్చాతుర్యం, మంచి భోజనప్రియత్వం, అందమైన ముఖం, ధనం, విద్య.'],
    ['Treated with disrespect and miserly, though a sibling becomes well known; inclined to wrongdoing.', 'అవమానం, లోభం; ప్రసిద్ధుడైన సోదరుడు; దుష్ప్రవృత్తి.'],
    ['Lives happily with mother, friends, family, servants and plenty.', 'తల్లి, మిత్రులు, కుటుంబం, సేవకులు, ధాన్య సమృద్ధితో సుఖ జీవనం.'],
    ['Worry through children, but intelligent and an adviser to those in power.', 'సంతానం వల్ల చింత; కానీ బుద్ధిమంతుడు, అధికారులకు సలహాదారు.'],
    ['Inactive and slighted, but defeats enemies; versed in mantras.', 'సోమరితనం, అవమానం; కానీ శత్రు జయం, మంత్ర విద్యలో నేర్పు.'],
    ['A good spouse and children; amiable and more generous than his father.', 'మంచి జీవిత భాగస్వామి, సంతానం; స్నేహశీలి, తండ్రి కంటే దానశీలి.'],
    ['Poverty and menial work; long-lived but inclined to wrongdoing.', 'దారిద్ర్యం, సేవావృత్తి; దీర్ఘాయువు, కానీ పాపప్రవృత్తి.'],
    ['A renowned minister or adviser, with wealth, children and devotion to good deeds.', 'ప్రసిద్ధ మంత్రి లేదా సలహాదారు; ధనం, సంతానం, ధర్మకార్యాసక్తి.'],
    ['Right conduct, renowned virtues, great wealth and friendship with rulers.', 'సదాచారం, సద్గుణ కీర్తి, అధిక ధనం, పాలకుల స్నేహం.'],
    ['Wealthy and fearless, with few children, long life and vehicles.', 'ధనం, నిర్భయం, తక్కువ సంతానం, దీర్ఘాయువు, వాహనాలు.'],
    ['Disliked, harsh-tongued, few children, idle, and in the service of others.', 'అప్రియుడు, కఠిన వాక్కు, సంతానం లోపం, సోమరితనం, పరసేవ.'],
  ],
  Ve: [
    ['A healthy, beautiful body, happiness and long life.', 'ఆరోగ్యం, అందమైన శరీరం, సుఖం, దీర్ఘాయువు.'],
    ['A poet, with many kinds of wealth.', 'కవి; అనేక విధాల ఐశ్వర్యం.'],
    ['Little married happiness; unhappy, poor, miserly and unpopular.', 'వైవాహిక సుఖం తక్కువ; దుఃఖం, దారిద్ర్యం, లోభం, అప్రియత్వం.'],
    ['Good vehicles, a fine home, jewels, clothes and comforts.', 'మంచి వాహనాలు, ఇల్లు, ఆభరణాలు, వస్త్రాలు, సుఖాలు.'],
    ['Great wealth; protects others, is wise and blessed with children.', 'అపార ధనం; ఇతరులకు రక్షకుడు, జ్ఞాని, సంతాన భాగ్యం.'],
    ['No enemies but little wealth; easily led astray and troubled by grief.', 'శత్రువులు ఉండరు, కానీ ధనం తక్కువ; దుష్ప్రభావాలకు లోనవడం, దుఃఖం.'],
    ['A good spouse but wandering affections; wealthy, though the marriage may suffer loss.', 'మంచి జీవిత భాగస్వామి, కానీ పరాసక్తి; ధనం ఉన్నా వివాహంలో నష్టం కలగవచ్చు.'],
    ['Long-lived, wealthy and a lord of land.', 'దీర్ఘాయువు, ధనం, భూస్వామ్యం.'],
    ['Blessed with spouse, friends and children; prospers through royal favour.', 'జీవిత భాగస్వామి, మిత్రులు, సంతానం; రాజానుగ్రహంతో ఐశ్వర్యం.'],
    ['Widely renowned, with friends; holds authority happily.', 'విస్తృత కీర్తి, మిత్రులు; సుఖంగా అధికారం.'],
    ['Rich, with many comforts, and fond of company.', 'ధనం, అనేక సుఖాలు, సాంగత్య ప్రియత్వం.'],
    ['Pleasures, wealth and splendour.', 'భోగాలు, ధనం, వైభవం.'],
  ],
  Sa: [
    ['In its own or exaltation sign: a status like a ruler or a city head. In other signs: hardship from childhood, poverty, untidiness and laziness.', 'స్వక్షేత్రం లేదా ఉచ్చలో: రాజ సమానుడు, నగర ప్రముఖుడు. ఇతర రాశుల్లో: బాల్యం నుండి కష్టాలు, దారిద్ర్యం, సోమరితనం.'],
    ['An unattractive face, little wealth and wrong courses early on; later lives abroad with vehicles and comforts.', 'ముఖ వికారం, ధనం తక్కువ, దుర్మార్గం; తరువాత విదేశ నివాసం, వాహనాలు, సుఖాలు.'],
    ['Intelligent, generous and happy in marriage, but inactive and sorrowful at times.', 'బుద్ధి, దానగుణం, వైవాహిక సుఖం; కానీ సోమరితనం, అప్పుడప్పుడు దుఃఖం.'],
    ['Unhappy, without home or vehicles, lacking the mother’s support, and sickly in early years.', 'దుఃఖం, ఇల్లు, వాహనాలు లోపం, తల్లి సుఖం లోపం, బాల్యంలో అనారోగ్యం.'],
    ['Restless and confused, without children, wealth or happiness; untrustworthy.', 'చంచల మనస్సు, భ్రాంతి; సంతానం, ధనం, సుఖం లోపం; నమ్మకద్రోహ ప్రవృత్తి.'],
    ['A hearty eater, wealthy, stubborn and self-respecting, though pressed by enemies.', 'అధిక భోజనం, ధనం, మొండితనం, ఆత్మగౌరవం; శత్రు బాధ.'],
    ['An unsuitable spouse, poverty, wandering and distress.', 'అనుకూలం కాని జీవిత భాగస్వామి, దారిద్ర్యం, సంచారం, బాధ.'],
    ['Little wealth, piles, harshness, hunger, and scorn from friends.', 'ధనం లోపం, మూలవ్యాధి, కాఠిన్యం, ఆకలి బాధ, మిత్రుల తిరస్కారం.'],
    ['Lacks fortune, wealth, children, the father’s support and religious merit.', 'భాగ్యం, ధనం, సంతానం, తండ్రి సుఖం, పుణ్యం లోపిస్తాయి.'],
    ['A ruler or minister; works the land; brave, rich and renowned.', 'రాజు లేదా మంత్రి; వ్యవసాయం; ధైర్యం, ధనం, కీర్తి.'],
    ['Long life, lasting wealth and good income; brave and healthy.', 'దీర్ఘాయువు, స్థిర ధనం, మంచి ఆదాయం; ధైర్యం, ఆరోగ్యం.'],
    ['Shameless and poor, with few children and some bodily defect; defeated by enemies.', 'నిర్లజ్జ, దారిద్ర్యం, తక్కువ సంతానం, అవయవ దోషం; శత్రువుల చేత పరాజయం.'],
  ],
  Ra: [
    ['A shorter life, but wealth and strength; ailments of the head and face.', 'అల్పాయువు, కానీ ధనం, బలం; తల, ముఖ సంబంధ వ్యాధులు.'],
    ['Double-edged speech, mouth ailments and a quick temper; gains wealth from those in power.', 'ద్వంద్వార్థ వాక్కు, ముఖ రోగాలు, కోపం; అధికారుల నుండి ధనం.'],
    ['Proud and at odds with siblings, determined, long-lived and wealthy.', 'గర్వం, సోదర విరోధం, దృఢ సంకల్పం, దీర్ఘాయువు, ధనం.'],
    ['Foolish, causes grief, has friends, a shorter life, and happiness only at times.', 'మూర్ఖత్వం, ఇతరులకు దుఃఖం, మిత్రులు, అల్పాయువు, అప్పుడప్పుడు సుఖం.'],
    ['Nasal speech, few or no children, hard-hearted, stomach ailments.', 'ముక్కుతో మాట్లాడటం, సంతానం లోపం, కఠిన హృదయం, ఉదర వ్యాధులు.'],
    ['Troubled by enemies and afflictions and by ailments of the lower body, but wealthy and long-lived.', 'శత్రు బాధ, గ్రహ పీడ, గుద రోగాలు; కానీ ధనం, దీర్ఘాయువు.'],
    ['Loses wealth through relationships; separation from the spouse; self-willed.', 'సంబంధాల వల్ల ధన నష్టం, జీవిత భాగస్వామి వియోగం, స్వేచ్ఛాచారం.'],
    ['A shorter life, impure acts, a bodily defect, wind ailments and few children.', 'అల్పాయువు, అశుచి కార్యాలు, అవయవ లోపం, వాత రోగాలు, తక్కువ సంతానం.'],
    ['Contrary in speech; a leader of clan, village or town, but of unrighteous deeds.', 'విరుద్ధ భాషణ; కుల, గ్రామ లేదా నగర నాయకుడు, కానీ అధర్మ కార్యాలు.'],
    ['Famous and fearless, few children; busy with others’ affairs and slow to do good.', 'కీర్తి, నిర్భయం, తక్కువ సంతానం; పరకార్యాసక్తి, సత్కార్యాలు తక్కువ.'],
    ['Prosperous and long-lived, few children, ear ailments.', 'ఐశ్వర్యం, దీర్ఘాయువు, తక్కువ సంతానం, చెవి వ్యాధులు.'],
    ['Secret wrongdoing, heavy spending and water-related ailments.', 'రహస్య పాపకార్యాలు, అధిక వ్యయం, జల సంబంధ వ్యాధులు.'],
  ],
  Ke: [
    ['Ungrateful, unhappy and a tale-bearer; loses position and keeps bad company.', 'కృతఘ్నత, దుఃఖం, చాడీలు; స్థానభ్రంశం, దుర్జన సాంగత్యం.'],
    ['Little learning or wealth, harsh speech, a crooked look, and dependence on others for food.', 'విద్య, ధనం లోపం, కఠిన వాక్కు, వక్ర దృష్టి, పరాన్న భోజనం.'],
    ['Long life, strength, wealth and fame; a happy marriage and good food, but loss of a sibling.', 'దీర్ఘాయువు, బలం, ధనం, కీర్తి; వైవాహిక సుఖం, మంచి భోజనం; కానీ సోదర నష్టం.'],
    ['Loses land, vehicles, the mother’s support and happiness; lives away from home on others’ support.', 'భూమి, వాహనాలు, తల్లి సుఖం, సుఖం నష్టం; స్వస్థలం విడిచి పరాధీన జీవనం.'],
    ['Loss of children, stomach ailments and a troubled mind.', 'సంతాన నష్టం, ఉదర వ్యాధులు, మనోవ్యాకులత.'],
    ['Magnanimous, with fine qualities, lasting fame, firmness and authority; defeats enemies.', 'ఉదారత, సద్గుణాలు, స్థిర కీర్తి, దృఢత్వం, అధికారం; శత్రు జయం.'],
    ['Disrespect, bad company, bowel ailments and separation from the spouse.', 'అవమానం, దుష్ట సాంగత్యం, ప్రేగు వ్యాధులు, జీవిత భాగస్వామి వియోగం.'],
    ['A shorter life, separation from dear ones, quarrels, injury from weapons and setbacks.', 'అల్పాయువు, ప్రియజన వియోగం, కలహాలు, ఆయుధ గాయం, ఆటంకాలు.'],
    ['Unrighteous ways, lacking the father’s support, misfortune and poverty.', 'అధర్మ మార్గం, తండ్రి సుఖం లోపం, దురదృష్టం, దారిద్ర్యం.'],
    ['Obstacles to good works, but energetic, bold and widely known.', 'సత్కార్యాలకు ఆటంకాలు; కానీ ఉత్సాహం, ధైర్యం, విస్తృత కీర్తి.'],
    ['Saves money, has good qualities, enjoys life and gets what he needs.', 'ధన సంచయం, సద్గుణాలు, భోగాలు, అన్ని అవసరాలు నెరవేరతాయి.'],
    ['Secret wrongdoing, wasteful spending, loss of wealth and eye ailments.', 'రహస్య పాపకార్యాలు, వృథా వ్యయం, ధన నష్టం, కంటి వ్యాధులు.'],
  ],
};

/** Phaladeepika Ch. 8 verse for a planet in a house. */
export function phaladeepikaVerse(p: PlanetId, house: number): string {
  const ranges: Record<PlanetId, [number, number][]> = {
    // [last house covered, verse]
    Su: [[12, 0]], // vv. 1–4 cover the Sun; the edition does not split houses cleanly
    Mo: [[3, 5], [7, 6], [12, 7]],
    Ma: [[4, 8], [8, 9], [12, 10]],
    Me: [[4, 11], [8, 12], [12, 13]],
    Ju: [[4, 14], [8, 15], [12, 16]],
    Ve: [[4, 17], [8, 18], [12, 19]],
    Sa: [[1, 20], [3, 21], [7, 22], [8, 23], [12, 24]],
    Ra: [[4, 25], [8, 26], [12, 27]],
    Ke: [[2, 28], [4, 29], [6, 30], [8, 31], [10, 32], [12, 33]],
  };
  const v = ranges[p].find(([last]) => house <= last)![1];
  return v === 0 ? '8.1–4' : `8.${v}`;
}

// ---------------------------------------------------------------- Bhrigu Sutras

export const BHRIGU_HOUSES: Record<Exclude<PlanetId, 'Ke'>, Twelve> = {
  Su: [
    ['Good health but a bilious constitution and eye trouble; wise and reserved, may live away from the birthplace. In Aries: name and fame. In Libra: loss of learning and eyesight unless Jupiter or Venus aspects.', 'మంచి ఆరోగ్యం, పిత్త ప్రకృతి, కంటి సమస్యలు; జ్ఞాని, మితభాషి, స్వస్థలానికి దూరంగా జీవనం. మేషంలో: కీర్తి. తులలో: గురు లేదా శుక్ర దృష్టి లేకుంటే విద్య, దృష్టి నష్టం.'],
    ['Mouth ailments, and trouble with authorities and loss of money around age 25, unless the Sun is in Aries or Leo. With a malefic: eye trouble; with a benefic aspect: wealth; with Mercury: stammering.', 'ముఖ రోగాలు; 25వ ఏట అధికారుల ఆగ్రహం, ధన నష్టం (మేష లేదా సింహంలో ఉంటే కాదు). పాపగ్రహంతో కంటి దోషం; శుభ దృష్టితో ధనం; బుధునితో మాటలో తడబాటు.'],
    ['Few or no younger siblings; brave, reputed and enjoys his wealth. With benefics the siblings prosper; a strong 3rd lord gives them long life.', 'చిన్న సోదరులు తక్కువ లేదా లేరు; ధైర్యం, కీర్తి, ధన భోగం. శుభగ్రహాలతో సోదరులకు అభివృద్ధి; తృతీయాధిపతి బలంగా ఉంటే వారికి దీర్ఘాయువు.'],
    ['Proud and hot-tempered early on; from age 32 respect, learning and high position, though not great wealth. A strong 4th lord brings fine vehicles; an afflicted one, rented homes.', 'మొదట గర్వం, కోపం; 32వ ఏట నుండి గౌరవం, విద్య, ఉన్నత పదవి, కానీ ధనం సామాన్యం. చతుర్థాధిపతి బలంగా ఉంటే మంచి వాహనాలు; పీడితమైతే అద్దె ఇళ్లు.'],
    ['Wise and brilliant but few children; the father may face trouble in the native’s 7th year. With Rahu, Ketu or Mars, worry over children unless Jupiter or Venus aspects.', 'జ్ఞానం, ప్రతిభ, కానీ తక్కువ సంతానం; 7వ ఏట తండ్రికి కష్టం. రాహు, కేతు లేదా కుజునితో సంతాన చింత (గురు లేదా శుక్ర దృష్టి ఉంటే కాదు).'],
    ['Many enemies but well off; a good reputation, some worry, and eye trouble around 20 unless a benefic aspects; interest in mantras.', 'శత్రువులు ఎక్కువ, కానీ ఆర్థికంగా బాగుంటుంది; కీర్తి, మనోచింత; శుభ దృష్టి లేకుంటే 20వ ఏట కంటి సమస్య; మంత్రాసక్తి.'],
    ['Late marriage and an unsettled married life; a long journey around 25. In Leo, one faithful marriage; with malefics, more trouble in relationships.', 'ఆలస్య వివాహం, అస్థిర వైవాహిక జీవితం; 25వ ఏట దూర ప్రయాణం. సింహంలో ఒకే నమ్మకమైన వివాహం; పాపగ్రహాలతో సంబంధాల్లో మరిన్ని సమస్యలు.'],
    ['Few children, eye trouble and modest wealth, yet famous. In Aries or Leo, long life; a benefic aspect averts a head injury in youth.', 'తక్కువ సంతానం, కంటి సమస్యలు, సామాన్య ధనం, అయినా కీర్తి. మేష లేదా సింహంలో దీర్ఘాయువు; శుభ దృష్టితో బాల్యంలో తల గాయం తప్పుతుంది.'],
    ['Devout but not very fortunate, and at odds with the father. In Aries or Leo: spouse, children, wealth and a long-lived father. Debilitated or afflicted: the father suffers.', 'దైవభక్తి, కానీ భాగ్యం తక్కువ, తండ్రితో విరోధం. మేష లేదా సింహంలో: భార్య, సంతానం, ధనం, తండ్రికి దీర్ఘాయువు. నీచలో లేదా పీడితంగా: తండ్రికి కష్టం.'],
    ['Distinction in studies by 18, and fame. In Aries or Leo: power and public works. With malefics: obstacles in career.', '18వ ఏటికి విద్యలో ప్రత్యేకత, కీర్తి. మేష లేదా సింహంలో: అధికారం, ప్రజాహిత కార్యాలు. పాపగ్రహాలతో: వృత్తి ఆటంకాలు.'],
    ['Good income (the text names farming), vehicles around 25 and wealth through tact. In Aries or Leo, immense wealth; with malefics, heavy spending.', 'మంచి ఆదాయం (వ్యవసాయం అని గ్రంథం), 25వ ఏట వాహనాలు, చాతుర్యంతో ధన వృద్ధి. మేష లేదా సింహంలో అపార ధనం; పాపగ్రహాలతో అధిక వ్యయం.'],
    ['Wasteful spending, loss of wealth, life away from the birthplace and a health crisis around 36. With strong benefics, divine grace and comforts.', 'వృథా వ్యయం, ధన నష్టం, స్వస్థలానికి దూరం, 36వ ఏట ఆరోగ్య సమస్య. బలమైన శుభగ్రహాలతో దైవానుగ్రహం, సుఖాలు.'],
  ],
  Mo: [
    ['Good-looking but restless of mind; travels around 15. In Aries, Taurus or Cancer: learned, wealthy and soft-spoken. With a benefic aspect: wise, healthy and prosperous.', 'అందం, కానీ చంచల మనస్సు; 15వ ఏట ప్రయాణాలు. మేష, వృషభ, కర్కాటకంలో: విద్య, ధనం, మృదు భాషణ. శుభ దృష్టితో జ్ఞానం, ఆరోగ్యం, ఐశ్వర్యం.'],
    ['Handsome, wealthy and content; distinction through favour from rulers around 18. A full Moon: very wealthy and learned; with a malefic, less education.', 'అందం, ధనం, సంతృప్తి; 18వ ఏట రాజానుగ్రహంతో గౌరవం. పూర్ణ చంద్రుడైతే అధిక ధనం, విద్య; పాపగ్రహంతో విద్య తక్కువ.'],
    ['Siblings and intelligence, but rheumatic trouble and setbacks with money; a penalty from authorities around 24.', 'సోదరులు, బుద్ధి; కానీ వాత రోగాలు, ధన నష్టాలు; 24వ ఏట అధికారుల శిక్ష.'],
    ['High status, vehicles, prosperity and good food; the mother may be sickly. A strong Moon gives the mother long life and brings comforts.', 'ఉన్నత స్థానం, వాహనాలు, ఐశ్వర్యం, మంచి భోజనం; తల్లికి అనారోగ్యం. బలమైన చంద్రుడు తల్లికి దీర్ఘాయువు, సుఖాలు ఇస్తాడు.'],
    ['Devout and hard-working, with cattle and comforts, and more daughters than sons. With benefics, helps others; a full Moon brings glory and pious deeds.', 'దైవభక్తి, కష్టపడే స్వభావం, పశు సంపద, సుఖాలు; కుమార్తెలు ఎక్కువ. శుభగ్రహాలతో పరోపకారం; పూర్ణ చంద్రుడు కీర్తి, పుణ్య కార్యాలు.'],
    ['Poor health and money worries; with Rahu or Ketu, enemies and stomach ailments. A waning Moon is worse; with benefics, strong health.', 'అనారోగ్యం, ధన చింత; రాహు లేదా కేతువుతో శత్రువులు, ఉదర వ్యాధులు. క్షీణ చంద్రుడు మరింత కష్టం; శుభగ్రహాలతో మంచి ఆరోగ్యం.'],
    ['Soft-spoken; marriage around 32; favour from authorities. A full or strong Moon gives one happy marriage with comforts; a waning Moon troubles the marriage.', 'మృదు భాషణ; 32వ ఏట వివాహం; అధికారుల అనుగ్రహం. పూర్ణ లేదా బలమైన చంద్రుడు ఒకే సుఖమైన వివాహం; క్షీణ చంద్రుడు వివాహ సమస్యలు.'],
    ['Few comforts from vehicles, danger near water, and distance from relatives through the spouse. In its own sign or exalted: long life; waning: a medium life.', 'వాహన సుఖం తక్కువ, జలాశయాల వద్ద ప్రమాదం, జీవిత భాగస్వామి వల్ల బంధువులకు దూరం. స్వక్షేత్రం లేదా ఉచ్చలో దీర్ఘాయువు; క్షీణ చంద్రుడైతే మధ్యమాయువు.'],
    ['Learned and charitable, builds public works; prosperous children. A full Moon: very fortunate, with a long-lived father; with malefics, misfortune.', 'విద్య, దానగుణం, ప్రజాహిత నిర్మాణాలు; ఐశ్వర్యవంతులైన సంతానం. పూర్ణ చంద్రుడు: మహా భాగ్యం, తండ్రికి దీర్ఘాయువు; పాపగ్రహాలతో దురదృష్టం.'],
    ['High learning, brilliance, fame and kindness; a strong 10th lord makes him very virtuous. With malefics, scandal and obstacles.', 'ఉన్నత విద్య, ప్రతిభ, కీర్తి, దయ; దశమాధిపతి బలంగా ఉంటే మహా సద్గుణి. పాపగ్రహాలతో అపవాదు, ఆటంకాలు.'],
    ['Learned and helpful, many sons, wealth with little effort; with Venus, land and luxury. A weak 11th lord brings expenses.', 'విద్య, పరోపకారం, అనేక పుత్రులు, సులభంగా ధనం; శుక్రునితో భూములు, విలాసాలు. ఏకాదశాధిపతి బలహీనమైతే వ్యయం.'],
    ['Wasteful spending, anger, questionable earnings and health trouble. With benefics: learned, kind and with good friends.', 'వృథా వ్యయం, కోపం, అక్రమ ఆదాయం, ఆరోగ్య సమస్యలు. శుభగ్రహాలతో: విద్య, దయ, మంచి మిత్రులు.'],
  ],
  Ma: [
    ['Scars, a stout body, strong and fearless but hot-tempered and restless. In its own sign or exalted: healthy, honoured and long-lived; with malefics: health and family troubles.', 'శరీరంపై మచ్చలు, దృఢ శరీరం, బలం, ధైర్యం; కానీ కోపం, చంచలత్వం. స్వక్షేత్రం లేదా ఉచ్చలో: ఆరోగ్యం, గౌరవం, దీర్ఘాయువు; పాపగ్రహాలతో: ఆరోగ్య, కుటుంబ సమస్యలు.'],
    ['Little education but gains wealth. With the 6th lord: eye trouble, unless a benefic aspects. In its own sign or exalted: well educated, with good eyesight.', 'విద్య తక్కువ, కానీ ధన లాభం. షష్ఠాధిపతితో కంటి సమస్యలు (శుభ దృష్టి ఉంటే కాదు). స్వక్షేత్రం లేదా ఉచ్చలో మంచి విద్య, మంచి దృష్టి.'],
    ['Few younger siblings and some friction with them, but financial gains, courage and valour. In its own sign or exalted, the siblings live long.', 'చిన్న సోదరులు తక్కువ, వారితో విభేదాలు; కానీ ధన లాభం, ధైర్యం, పరాక్రమం. స్వక్షేత్రం లేదా ఉచ్చలో సోదరులకు దీర్ఘాయువు.'],
    ['Domestic disturbance, the mother’s health suffers, little property and life away from home. In its own sign or exalted with benefics: vehicles, land and a long-lived mother.', 'గృహ కలహాలు, తల్లికి అనారోగ్యం, ఆస్తి తక్కువ, స్వస్థలానికి దూరం. స్వక్షేత్రం లేదా ఉచ్చలో శుభగ్రహాలతో వాహనాలు, భూమి, తల్లికి దీర్ఘాయువు.'],
    ['Few children and trouble with authorities; shrewd. In its own sign or exalted: many children and high positions, though with enemies.', 'తక్కువ సంతానం, అధికారులతో సమస్యలు; చతురత. స్వక్షేత్రం లేదా ఉచ్చలో: అనేక సంతానం, ఉన్నత పదవులు, కానీ శత్రువులు.'],
    ['Famous and successful, defeats enemies; marriage and vehicles around 27. With malefics, still successful but with aches and pains.', 'కీర్తి, విజయం, శత్రు జయం; 27వ ఏట వివాహం, వాహనాలు. పాపగ్రహాలతో కూడా విజయం, కానీ నొప్పులు.'],
    ['Health troubles and strain or loss in marriage in almost every sign; travel away from home. A key Kuja dosha placement.', 'ఆరోగ్య సమస్యలు; దాదాపు ఏ రాశిలో ఉన్నా వైవాహిక కష్టం లేదా నష్టం; స్వస్థలానికి దూరం. ముఖ్యమైన కుజ దోష స్థానం.'],
    ['Eye and urinary troubles, a shorter life and early hardship for the father, though a happy marriage. With benefics: good health and long life; a strong 8th lord gives a full life.', 'కంటి, మూత్ర సంబంధ వ్యాధులు, అల్పాయువు, తండ్రికి కష్టం; కానీ సుఖ దాంపత్యం. శుభగ్రహాలతో ఆరోగ్యం, దీర్ఘాయువు; అష్టమాధిపతి బలంగా ఉంటే పూర్ణాయువు.'],
    ['Early hardship for the father and limited fortune.', 'తండ్రికి త్వరగా కష్టం, భాగ్యం తక్కువ.'],
    ['Public acclaim, prosperity and earnings from 18; devoted to teachers. With benefics, success; with malefics, obstacles and wrongdoing.', 'ప్రజాదరణ, ఐశ్వర్యం, 18వ ఏట నుండి సంపాదన; గురుభక్తి. శుభగ్రహాలతో విజయం; పాపగ్రహాలతో ఆటంకాలు, దుష్కార్యాలు.'],
    ['Prosperity through skill and many activities. With the 11th lord, very high status; with two benefics, great power and prosperous siblings.', 'నైపుణ్యంతో ఐశ్వర్యం, అనేక కార్యకలాపాలు. ఏకాదశాధిపతితో ఉన్నత స్థానం; రెండు శుభగ్రహాలతో అధికారం, సోదరుల అభివృద్ధి.'],
    ['Shortage of money, and rheumatic and bilious ailments; with malefics, false pride.', 'ధన కొరత, వాత, పిత్త రోగాలు; పాపగ్రహాలతో మిథ్యా గర్వం.'],
  ],
  Me: [
    ['Educated, marries early, fond of scripture and travel; gentle and kind; pilgrimage and gains around 27. With malefics: skin or bilious ailments; with benefics: excellent health.', 'విద్య, త్వరగా వివాహం, శాస్త్ర శ్రవణం, ప్రయాణాసక్తి; మృదు స్వభావం, దయ; 27వ ఏట తీర్థయాత్ర, ధన లాభం. పాపగ్రహాలతో చర్మ లేదా పిత్త వ్యాధులు; శుభగ్రహాలతో మంచి ఆరోగ్యం.'],
    ['Children, eloquence, scholarship and wealth; academic distinction around 15. Debilitated or with malefics: poor education; with Jupiter: gifted in mathematics.', 'సంతానం, వాక్చాతుర్యం, పాండిత్యం, ధనం; 15వ ఏట విద్యలో ప్రత్యేకత. నీచలో లేదా పాపగ్రహాలతో విద్య లోపం; గురునితో గణితంలో ప్రావీణ్యం.'],
    ['Many siblings and happiness; land and a son around 15; gains wealth; principled. A weak 3rd lord brings trouble to siblings.', 'అనేక సోదరులు, సుఖం; 15వ ఏట భూమి, పుత్రుడు; ధన లాభం; నైతిక విలువలు. తృతీయాధిపతి బలహీనమైతే సోదరులకు కష్టం.'],
    ['Skilled hands, patience, happiness from parents and learning; vehicles from 16. With Rahu, Ketu or Saturn: no land or vehicles, and family friction.', 'చేతి నైపుణ్యం, సహనం, తల్లిదండ్రుల సుఖం, విద్య; 16వ ఏట నుండి వాహనాలు. రాహు, కేతు లేదా శనితో భూమి, వాహనాలు లోపం, బంధు విరోధం.'],
    ['Intelligent, wise and soft-spoken, happiness from the mother, but delay in children; a weak 5th lord may bring loss of children; interest in mantras.', 'బుద్ధి, జ్ఞానం, మృదు భాషణ, తల్లి సుఖం; కానీ సంతాన ఆలస్యం; పంచమాధిపతి బలహీనమైతే సంతాన నష్టం; మంత్రాసక్తి.'],
    ['Respected by authorities around 30; a writer and debater, but obstacles in education. With Saturn and a node: aches; in Mars’s signs: skin trouble.', '30వ ఏట అధికారుల గౌరవం; రచయిత, వాదనాపటిమ; కానీ విద్యలో ఆటంకాలు. శని, రాహు లేదా కేతువుతో నొప్పులు; కుజ రాశుల్లో చర్మ వ్యాధులు.'],
    ['Religious, broad-minded and reputed; happiness from the mother and comforts; with benefics, a good spouse. A strong 7th lord means one marriage; an afflicted one, loss of the spouse.', 'ధర్మబుద్ధి, విశాల హృదయం, కీర్తి; తల్లి సుఖం, సౌకర్యాలు; శుభగ్రహాలతో మంచి జీవిత భాగస్వామి. సప్తమాధిపతి బలంగా ఉంటే ఏక వివాహం; పీడితమైతే భాగస్వామి నష్టం.'],
    ['Long life, much land, many children and honours around 25; a strong or exalted 8th lord assures a full life.', 'దీర్ఘాయువు, అధిక భూమి, అనేక సంతానం, 25వ ఏట గౌరవం; అష్టమాధిపతి బలంగా లేదా ఉచ్చలో ఉంటే పూర్ణాయువు.'],
    ['Many children, learned in scripture, fond of music, patient, religious, wealthy and fortunate; the father lives long.', 'అనేక సంతానం, శాస్త్ర పాండిత్యం, సంగీతాసక్తి, సహనం, ధర్మబుద్ధి, ధనం, భాగ్యం; తండ్రికి దీర్ఘాయువు.'],
    ['Success through good deeds, patience, fame and deep thought. In its own sign, exalted or with Jupiter: many religious rites. With malefics: poor conduct.', 'సత్కార్యాలతో విజయం, సహనం, కీర్తి, లోతైన ఆలోచన. స్వక్షేత్రం, ఉచ్చ లేదా గురునితో: అనేక ధార్మిక కార్యాలు. పాపగ్రహాలతో దుష్ప్రవర్తన.'],
    ['Wealth from many sources and auspicious ceremonies; children after 21. With malefics, losses through misdeeds; in its own sign or exalted, wealth through virtue.', 'అనేక మార్గాల్లో ధనం, శుభ కార్యాలు; 21 తరువాత సంతానం. పాపగ్రహాలతో దుష్కార్యాల వల్ల నష్టం; స్వక్షేత్రం లేదా ఉచ్చలో ధర్మమార్గంలో ధనం.'],
    ['Learned and giving. With malefics, an unsteady mind and friction with authorities; with benefics, spending on charity.', 'విద్య, దాన గుణం. పాపగ్రహాలతో చంచల మనస్సు, అధికారులతో విరోధం; శుభగ్రహాలతో దానధర్మాలకు వ్యయం.'],
  ],
  Ju: [
    ['In its own sign: eloquent, learned in scripture, with children, happiness and long life; exalted, all of this in full, with great success around 16. Debilitated or afflicted: unsteady, few children, a medium life.', 'స్వక్షేత్రంలో: వాక్చాతుర్యం, శాస్త్ర జ్ఞానం, సంతానం, సుఖం, దీర్ఘాయువు; ఉచ్చలో ఇవి పూర్తిగా, 16వ ఏట గొప్ప యోగం. నీచలో లేదా పీడితంగా: చంచలత్వం, సంతానం తక్కువ, మధ్యమాయువు.'],
    ['Rich and intelligent; what he foretells comes true; gains around 16. In its own sign or exalted, very prosperous; with malefics, obstacles in study and coarse speech.', 'ధనం, బుద్ధి, వాక్సిద్ధి; 16వ ఏట లాభాలు. స్వక్షేత్రం లేదా ఉచ్చలో మహా ఐశ్వర్యం; పాపగ్రహాలతో విద్యా ఆటంకాలు, కఠిన వాక్కు.'],
    ['Miserly but clever and determined, with many siblings; travels around 38. A strong 3rd lord gives the siblings long life; an afflicted one, losses.', 'లోభం, కానీ చతురత, దృఢ సంకల్పం; అనేక సోదరులు; 38వ ఏట ప్రయాణాలు. తృతీయాధిపతి బలంగా ఉంటే సోదరులకు దీర్ఘాయువు; పీడితమైతే నష్టం.'],
    ['Happy, wise, of good conduct and a landowner. A strong 4th lord brings land, vehicles and a spacious house; with malefics these are lacking and the mother suffers.', 'సుఖం, జ్ఞానం, సత్ప్రవర్తన, భూస్వామ్యం. చతుర్థాధిపతి బలంగా ఉంటే భూములు, వాహనాలు, విశాల గృహం; పాపగ్రహాలతో ఇవి లోపం, తల్లికి కష్టం.'],
    ['Highly intelligent, a good speaker and generous; leadership around 18 and prosperous children. With Rahu or Ketu, worry over children unless a benefic aspects.', 'మహా బుద్ధి, వాక్చాతుర్యం, దానగుణం; 18వ ఏట నాయకత్వం; ఐశ్వర్యవంతులైన సంతానం. రాహు లేదా కేతువుతో సంతాన చింత (శుభ దృష్టి ఉంటే కాదు).'],
    ['Defeats enemies; the family grows, with grandchildren. With benefics, free from disease; with malefics, rheumatic or cold ailments.', 'శత్రు జయం, కుటుంబ వృద్ధి, మనుమలు. శుభగ్రహాలతో రోగ రహితం; పాపగ్రహాలతో వాత, శీతల వ్యాధులు.'],
    ['Highly educated, financial gains, and a learned, devoted spouse; honour around 34. In its own sign or exalted: one happy marriage and wealth through the spouse.', 'ఉన్నత విద్య, ధన లాభం, విద్యావతి, అనురాగం గల జీవిత భాగస్వామి; 34వ ఏట గౌరవం. స్వక్షేత్రం లేదా ఉచ్చలో: ఏక సుఖ వివాహం, భాగస్వామి ద్వారా ధనం.'],
    ['Weakens longevity in general; in its own sign or exalted: long life, health, learning and a saintly nature.', 'సాధారణంగా ఆయుర్దాయానికి బలహీనం; స్వక్షేత్రం లేదా ఉచ్చలో: దీర్ఘాయువు, ఆరోగ్యం, విద్య, సాత్విక స్వభావం.'],
    ['Religious and charitable, meditative, pious and wealthy; ceremonies around 35; the father lives long; protects many.', 'ధర్మ, దాన గుణాలు, ధ్యానం, పుణ్యం, ధనం; 35వ ఏట ధార్మిక కార్యాలు; తండ్రికి దీర్ఘాయువు; అనేకులకు రక్షకుడు.'],
    ['Righteous, able and widely respected; a strong 10th lord brings great religious works. With malefics: career obstacles and money trouble.', 'ధర్మబుద్ధి, సమర్థత, విస్తృత గౌరవం; దశమాధిపతి బలంగా ఉంటే గొప్ప ధార్మిక కార్యాలు. పాపగ్రహాలతో వృత్తి ఆటంకాలు, ధన సమస్యలు.'],
    ['Learned and wealthy, with large gains; vehicles around 32 and wide fame; with the Moon, effortless wealth.', 'విద్య, ధనం, అధిక లాభాలు; 32వ ఏట వాహనాలు, విస్తృత కీర్తి; చంద్రునితో అప్రయత్న ధనం.'],
    ['Modest means and few children, but studious and good at mathematics; spends on religious causes. With benefics, spiritual merit.', 'సామాన్య ఆర్థిక స్థితి, తక్కువ సంతానం; కానీ అధ్యయనాసక్తి, గణిత నైపుణ్యం; ధార్మిక వ్యయం. శుభగ్రహాలతో పుణ్యఫలం.'],
  ],
  Ve: [
    ['Long-lived, good at mathematics, loved by the spouse, fond of fine clothes and beauty, wealthy and learned. In its own sign: great success; debilitated or afflicted: deceit and phlegmatic ailments.', 'దీర్ఘాయువు, గణిత నైపుణ్యం, జీవిత భాగస్వామి ప్రేమ, అలంకార ప్రియత్వం, ధనం, విద్య. స్వక్షేత్రంలో గొప్ప యోగం; నీచలో లేదా పీడితంగా మోసం, కఫ వ్యాధులు.'],
    ['A wealthy family life, good food, attractive eyes, humble and helpful; marriage around 32. A weak 2nd lord brings eye trouble.', 'ధనం, కుటుంబ సుఖం, మంచి భోజనం, ఆకర్షణీయ కళ్లు, వినయం, పరోపకారం; 32వ ఏట వివాహం. ద్వితీయాధిపతి బలహీనమైతే కంటి సమస్యలు.'],
    ['Thrifty and tolerant, succeeds by effort; siblings at first, fewer later. A strong 3rd lord increases them; an afflicted one brings loss.', 'పొదుపు, సహనం, కృషితో విజయం; సోదరులు మొదట ఎక్కువ, తరువాత తక్కువ. తృతీయాధిపతి బలంగా ఉంటే వృద్ధి; పీడితమైతే నష్టం.'],
    ['Handsome, intelligent, happy and forgiving; vehicles around 30. A strong 4th lord gives riches; a weak one, lack of property and distress for the mother.', 'అందం, బుద్ధి, సుఖం, క్షమాగుణం; 30వ ఏట వాహనాలు. చతుర్థాధిపతి బలంగా ఉంటే సంపద; బలహీనమైతే ఆస్తి లోపం, తల్లికి బాధ.'],
    ['Wise, a minister or leader honoured by government, with spouse and children. With malefics or debilitated: dull and lacking children; with benefics: very wise, with children and vehicles.', 'జ్ఞానం, మంత్రి లేదా నాయకుడు, ప్రభుత్వ గౌరవం, భార్య, సంతానం. పాపగ్రహాలతో లేదా నీచలో మందబుద్ధి, సంతాన లోపం; శుభగ్రహాలతో మహా జ్ఞానం, సంతానం, వాహనాలు.'],
    ['Many relatives, enemies destroyed, grandchildren; but wasteful spending and some illness.', 'అనేక బంధువులు, శత్రు నాశనం, మనుమలు; కానీ వృథా వ్యయం, కొంత అనారోగ్యం.'],
    ['Wealthy and passionate, with vehicles and a family. With malefics or debilitated: loss of the spouse and remarriage. With benefics or exalted: wealth from the in-laws.', 'ధనం, కామాసక్తి, వాహనాలు, కుటుంబం. పాపగ్రహాలతో లేదా నీచలో భాగస్వామి నష్టం, పునర్వివాహం. శుభగ్రహాలతో లేదా ఉచ్చలో అత్తవారి నుండి ధనం.'],
    ['Happy, with a devoted spouse, but discontented and with less than a medium life. In a benefic’s sign, a full life; with malefics, shorter.', 'సుఖం, అనురాగం గల భాగస్వామి; కానీ అసంతృప్తి, మధ్యమం కంటే తక్కువ ఆయువు. శుభ రాశిలో పూర్ణాయువు; పాపగ్రహాలతో అల్పాయువు.'],
    ['Religious and meditative, with all comforts and children; the father lives long. With benefics or in its own or exaltation sign: great prosperity; with malefics: loss of wealth.', 'ధర్మబుద్ధి, ధ్యానం, అన్ని సుఖాలు, సంతానం; తండ్రికి దీర్ఘాయువు. శుభగ్రహాలతో లేదా స్వక్షేత్ర, ఉచ్చలో మహా ఐశ్వర్యం; పాపగ్రహాలతో ధన నష్టం.'],
    ['Full of glory. With Mercury, Jupiter and the Moon: vehicles, religious ceremonies, wide fame and great fortune. With malefics: obstacles.', 'కీర్తి వైభవం. బుధ, గురు, చంద్రులతో: వాహనాలు, ధార్మిక కార్యాలు, విస్తృత కీర్తి, మహా భాగ్యం. పాపగ్రహాలతో ఆటంకాలు.'],
    ['Learned, very wealthy, a landowner and kind. With benefics: many vehicles and honest gains; with malefics: questionable gains.', 'విద్య, మహా ధనం, భూస్వామ్యం, దయ. శుభగ్రహాలతో: అనేక వాహనాలు, ధర్మార్జన; పాపగ్రహాలతో: అక్రమ ఆదాయం.'],
    ['Money troubles; with benefics, great wealth and comforts; with malefics, overindulgence.', 'ధన కష్టాలు; శుభగ్రహాలతో అపార ధనం, సుఖాలు; పాపగ్రహాలతో అతి భోగాసక్తి.'],
  ],
  Sa: [
    ['Rheumatic and bilious ailments. Exalted (Libra): leadership and prosperity; in its own sign, a wealthy father; in the sign of the 4th or 10th lord, great fortune.', 'వాత, పిత్త వ్యాధులు. ఉచ్చలో (తుల): నాయకత్వం, ఐశ్వర్యం; స్వక్షేత్రంలో ధనవంతుడైన తండ్రి; చతుర్థ లేదా దశమాధిపతి రాశిలో మహా భాగ్యం.'],
    ['Financial strain, and possibly two marriages; with malefics, eye trouble and no land.', 'ఆర్థిక ఇబ్బందులు, రెండు వివాహాలు కావచ్చు; పాపగ్రహాలతో కంటి సమస్యలు, భూమి లోపం.'],
    ['Few younger siblings or loss of them. In its own sign or exalted, many siblings; with malefics, friction with them.', 'చిన్న సోదరులు తక్కువ లేదా నష్టం. స్వక్షేత్రం లేదా ఉచ్చలో అనేక సోదరులు; పాపగ్రహాలతో వారితో విరోధం.'],
    ['Hardship for the mother. In its own sign or exalted: a long-lived mother, vehicles and comforts; as lagna lord, every comfort.', 'తల్లికి కష్టం. స్వక్షేత్రం లేదా ఉచ్చలో: తల్లికి దీర్ఘాయువు, వాహనాలు, సుఖాలు; లగ్నాధిపతిగా ఉంటే అన్ని సుఖాలు.'],
    ['Few children (daughters more likely) and modest means; aspected by Jupiter, children through a second marriage.', 'తక్కువ సంతానం (కుమార్తెలు ఎక్కువ), సామాన్య ఆర్థిక స్థితి; గురు దృష్టితో ద్వితీయ వివాహం ద్వారా సంతానం.'],
    ['Enemies destroyed, financial and farming prosperity, little learning. With Mars, travel and moderate power; as 8th lord, health risks.', 'శత్రు నాశనం, ఆర్థిక, వ్యవసాయ ఐశ్వర్యం, విద్య తక్కువ. కుజునితో ప్రయాణాలు, మోస్తరు అధికారం; అష్టమాధిపతిగా ఆరోగ్య సమస్యలు.'],
    ['A frail spouse, bodily afflictions and sorrow; in its own sign or exalted, several relationships.', 'బలహీనమైన జీవిత భాగస్వామి, శరీర బాధలు, దుఃఖం; స్వక్షేత్రం లేదా ఉచ్చలో అనేక సంబంధాలు.'],
    ['Long life (the text says 75 years, longer in its own sign or exalted), but modest means and service to others.', 'దీర్ఘాయువు (గ్రంథం 75 సంవత్సరాలు అంటుంది; స్వక్షేత్రం లేదా ఉచ్చలో ఇంకా ఎక్కువ), కానీ సామాన్య ఆర్థిక స్థితి, పరసేవ.'],
    ['Faults, yet repairs temples and builds public works around 39. In its own sign or exalted, the father lives long; weak, the father’s life is shorter.', 'దోషాలు ఉన్నా 39వ ఏట ఆలయ జీర్ణోద్ధరణ, ప్రజా నిర్మాణాలు. స్వక్షేత్రం లేదా ఉచ్చలో తండ్రికి దీర్ఘాయువు; బలహీనమైతే తండ్రికి అల్పాయువు.'],
    ['A pilgrimage (a bath in the Ganges) around 25; thrifty. With malefics, career obstacles; with benefics, success.', '25వ ఏట గంగాస్నానం (తీర్థయాత్ర); పొదుపు. పాపగ్రహాలతో వృత్తి ఆటంకాలు; శుభగ్రహాలతో విజయం.'],
    ['Very wealthy despite obstacles, with landed property and government favour; in its own sign or exalted, learning and great fortune.', 'ఆటంకాలు ఉన్నా మహా ధనం, భూ సంపద, ప్రభుత్వ అనుగ్రహం; స్వక్షేత్రం లేదా ఉచ్చలో విద్య, మహా భాగ్యం.'],
    ['Faults and some bodily affliction. With malefics, poor eyesight and expense; with benefics, happiness and good eyesight.', 'దోషాలు, శరీర బాధ. పాపగ్రహాలతో దృష్టి లోపం, వ్యయం; శుభగ్రహాలతో సుఖం, మంచి దృష్టి.'],
  ],
  // Rahu and Ketu: one set of sutras for both.
  Ra: [
    ['Difficulty in childbirth for the spouse. In Aries, Taurus or Cancer: kind-hearted and fond of pleasures; with a malefic aspect, marks on the face.', 'జీవిత భాగస్వామికి ప్రసవ సమస్యలు. మేష, వృషభ, కర్కాటకంలో: దయ, భోగాసక్తి; పాప దృష్టితో ముఖంపై మచ్చలు.'],
    ['Poverty, illness, worry over children and a dark complexion; with a malefic, a mark on the lips.', 'దారిద్ర్యం, అనారోగ్యం, సంతాన చింత, నల్లని ఛాయ; పాపగ్రహంతో పెదవిపై మచ్చ.'],
    ['Plenty (the text names oil seeds and farm produce); with a benefic, a mark on the neck.', 'సమృద్ధి (నూనె గింజలు, పంటలు అని గ్రంథం); శుభగ్రహంతో మెడపై మచ్చ.'],
    ['Ornaments, and possibly two marriages; serves others. With a malefic, distress for the mother, averted by a benefic.', 'ఆభరణాలు, రెండు వివాహాలు కావచ్చు; పరసేవ. పాపగ్రహంతో తల్లికి బాధ, శుభగ్రహంతో తప్పుతుంది.'],
    ['Delay or loss of children (the text prescribes worship of a Naga image), wind ailments and trouble from authorities.', 'సంతాన ఆలస్యం లేదా నష్టం (నాగ ప్రతిమ పూజ పరిహారం అని గ్రంథం), వాత వ్యాధులు, అధికారుల ఆగ్రహం.'],
    ['Tolerant and very happy; with the Moon, poverty and dishonest tendencies.', 'సహనం, మహా సుఖం; చంద్రునితో దారిద్ర్యం, దుష్ప్రవృత్తి.'],
    ['Possibly two marriages and health trouble for the spouse; with a benefic, one marriage; with a malefic, glandular swellings.', 'రెండు వివాహాలు కావచ్చు, జీవిత భాగస్వామికి ఆరోగ్య సమస్యలు; శుభగ్రహంతో ఏక వివాహం; పాపగ్రహంతో గండమాల వ్యాధి.'],
    ['Sickly, with reduced longevity; better with a benefic, and best when the 8th lord is strong or exalted.', 'అనారోగ్యం, ఆయుర్దాయం తక్కువ; శుభగ్రహంతో మెరుగు; అష్టమాధిపతి బలంగా లేదా ఉచ్చలో ఉంటే ఇంకా మెరుగు.'],
    ['Few or no children, dependence on others and irreligious leanings.', 'సంతాన లోపం, పరాధీనత, ధర్మ విముఖత.'],
    ['Poor surroundings and bad company, but good places with a benefic; interest in poetry.', 'అనుకూలం కాని నివాసం, దుష్ట సాంగత్యం; శుభగ్రహంతో మంచి నివాసం; కవిత్వాసక్తి.'],
    ['Children and wealth.', 'సంతానం, ధనం.'],
    ['Few children and eye trouble; the text also foresees an unhappy afterlife.', 'తక్కువ సంతానం, కంటి సమస్యలు; పరలోకంలో అశుభం అని గ్రంథం.'],
  ],
};

/** Sutra numbers for each house, per planet chapter. Rahu and Ketu share one chapter. */
const BHRIGU_SUTRAS: Record<Exclude<PlanetId, 'Ke'>, string[]> = {
  Su: ['1–21', '22–32', '33–42', '43–50', '51–58', '59–68', '69–74', '75–82', '83–87', '88–95', '96–102', '103–110'],
  Mo: ['1–8', '9–14', '15–18', '19–24', '25–32', '33–40', '41–46', '', '47–53', '54–60', '61–69', '70–71'],
  Ma: ['1–9', '10–15', '16–25', '26–33', '34–45', '46–53', '54–65', '66–71', '72–74', '75–85', '86–89', '90–91'],
  Me: ['1–17', '18–24', '25–31', '32–37', '38–40', '41–47', '48–56', '57–63', '64–66', '67–70', '71–75', '76–81'],
  Ju: ['1–6', '7–12', '13–18', '19–23', '24–31', '32–34', '35–37', '38–43', '44–45', '46–49', '50–53', '54–58'],
  Ve: ['1–13', '14–19', '20–22', '23–28', '29–33', '34–36', '37–44', '45–48', '49–58', '59–61', '62–64', '65–68'],
  Sa: ['1–7', '8–9', '10–13', '14–21', '22–26', '27–31', '32–36', '37–40', '41–43', '44–45', '46–48', '49–53'],
  Ra: ['1–4', '5–6', '7–8', '9–10', '11–13', '14–16', '17–21', '22–23', '24', '25–28', '29–30', '31–32'],
};

export function bhriguReading(p: PlanetId, house: number): { text: Pair; sutras: string } {
  const key = p === 'Ke' ? 'Ra' : p;
  return { text: BHRIGU_HOUSES[key][house - 1], sutras: BHRIGU_SUTRAS[key][house - 1] };
}
