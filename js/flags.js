// Results copy: the "flagged for" headline, the 18 domain write-ups, the pattern
// paragraphs and the compare lines. Pure functions of the result code, no DOM.
// House rules: jokes are about being a person, never about a condition; "your answers
// lean toward", never "you have"; nothing here is a diagnosis.
import { DOMAINS } from './items.js';

const SPICY = 3;
const isSpicy = (s) => s >= SPICY;
const name = (i) => DOMAINS[i].name;

export function listWords(words) {
  if (words.length <= 1) return words.join('');
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

/* ---------- 1. "Your form was flagged for..." ---------- */

// One spicy domain. [step 3, step 4] for each of NA, DET, ANT, DIS, COM, PSY.
const SINGLE = [
  [
    ['Running a 24-hour disaster forecast', 'A slow reply is a weather event. You feel things at full volume, which is tiring, and it is also why you notice everything.'],
    ['Feelings at concert volume, all day', 'Every mood arrives with its own sound system. The upside: nobody ever has to guess how you feel. The downside: neither do you, ever.'],
  ],
  [
    ['Treating a cancelled plan as a gift', 'A free evening alone is a good evening, and people sometimes can’t tell what you’re feeling. Your group chat has noticed. Your sofa approves.'],
    ['Lighthouse-keeper levels of self-sufficiency', 'A month alone sounds restful, and the hard part would be the stairs. Friends love you. They would like to see you in person at some point this year.'],
  ],
  [
    ['Knowing exactly which compliment gets results', 'Rules feel optional when you’re the most capable person in the room, and you usually suspect you are. Charming in a heist film. Check who is paying for the getaway car.'],
    ['Main-character energy with a getaway car', 'Rules were written for other people, and you know which buttons to press to prove it. Fun at a party. Terrifying at a board game.'],
  ],
  [
    ['Delegating everything to Future You', 'Future You has filed a complaint. You make fast calls and fun choices, and your to-do list is mostly a museum.'],
    ['A 1 a.m. purchase history', 'If it sounds risky and fun, the fun part wins, every time, often after midnight. You are the friend who says yes. You are also the friend with the mystery parcel.'],
  ],
  [
    ['Load-bearing opinions about how to fold a towel', 'You’d rather redo it yourself than watch it done wrong, and “good enough” feels like a personal insult. Things you touch get finished properly. So does everyone’s patience.'],
    ['A laminated system for the dishwasher', 'There is a right way, it is your way, and it is documented. Last-minute changes land like a fire drill. Your group projects are solo projects with witnesses.'],
  ],
  [
    ['Ideas that take the scenic route', 'Your thinking goes the long way round, and your ideas get called “out there”. Sometimes the long way gets there first. You also own at least one lucky object.'],
    ['A lucky jumper and a theory about soup', 'Your taste is entirely your own, you have a ritual for big days, and your ideas come from somewhere nobody else has visited. Faith, culture and an eccentric streak all push this one up, so don’t read much into it.'],
  ],
];

// Two spicy domains: all 15 pairs, keyed "i-j" with i < j.
const PAIRS = {
  '0-1': ['Worrying about the party you already cancelled', 'You pulled out to avoid the stress, and now the not-going is the stress. Our assessor has filed this under “relatable”.'],
  '0-2': ['Thin skin, sharp elbows', 'Things land hard on you, and you hit back with style. Arguments with you are short, memorable and rarely your fault, according to you.'],
  '0-3': ['Acting on every feeling the moment it arrives', 'The feeling shows up, and before it has finished unpacking you have already replied, booked or quit. Exciting to watch. Exhausting to be.'],
  '0-4': ['Losing sleep over an email that was 90% right', 'The standards are high and the worry about missing them is higher. Everything you do is done properly, and then checked at 2 a.m.'],
  '0-5': ['Knocking on wood, then worrying you knocked wrong', 'Half superstition, half worry, all sincere. You have a lucky pen for big days, and a backup lucky pen in case the first one is having an off day.'],
  '1-2': ['Not needing anyone, and letting them know it', 'Self-sufficient and quietly sure you’d do it better alone. People find you mysterious. You find people optional.'],
  '1-3': ['Cancelling plans, then booking a solo trip', 'You don’t want to go out with eight friends. You do want to fly somewhere on a whim, alone, on Tuesday.'],
  '1-4': ['A spotless home that nobody is invited to see', 'Everything is in its right place, including you, alone, on the sofa. Visitors would only put the mugs back wrong.'],
  '1-5': ['Living in your own head, which has excellent decor', 'Rich inner world, small guest list. Your best ideas happen alone, and a few of them are gloriously odd.'],
  '2-3': ['Treating rules and the cleanup as other people’s jobs', 'You know how to get what you want and you get it now. Thrilling company. Ask who is driving the getaway car before you get in.'],
  '2-4': ['Being right, in writing, with a spreadsheet to prove it', 'There is a correct way, you know it, and you would like it noted in the minutes. Group projects with you are efficient and slightly frightening.'],
  '2-5': ['Being certain you’re the main character of the group chat', 'You set the topic, you named the in-jokes, and you are fairly sure the chat would go quiet without you. Big self-belief plus unusual ideas: nobody in that chat has ever once been bored.'],
  '3-4': ['Impulse-buying a label maker, then labelling everything twice', 'Half of you wants it done now, the other half wants it done perfectly. The result: bursts of chaos, then very tidy chaos.'],
  '3-5': ['Following the vibes, wherever they lead, immediately', 'If the vibe says go, you go, with an unusual plan and no map. Life with you is never boring, and the stories afterwards are excellent.'],
  '4-5': ['A colour-coded system for your lucky socks', 'Unusual taste, filed properly. Your rituals have rituals, and your notes on them are more organised than most people’s tax returns.'],
};

const MULTI = {
  3: (s) => ['A three-flavour combo platter', `Spicy on ${listWords(s.map(name))}. Most forms get flagged for one thing. Yours needed a second page.`],
  4: (s) => ['Needing a bigger form', `Spicy on ${listWords(s.map(name))}. Our assessor ran out of margin and started writing on the desk.`],
  5: (s, calm) => ['Spicy on five of six, with one domain holding the fort', `Only ${listWords(calm.map(name))} stayed out of the red. It is doing a lot of work and would like a holiday.`],
  6: () => ['Six spicy domains out of six', 'Every domain on the form came back spicy. Either you are a lot in every direction, or you agreed with nearly everything. Try it again slowly and see if it holds.'],
};

// No spicy domains, at least one at step 0.
const LOW = [
  ['Being unbothered to a degree science would like to study', 'Slow replies, rude drivers, the dentist: none of it lands. Your friends either envy you or quietly suspect you of being a houseplant.'],
  ['Being genuinely delighted to see people', 'People charge your battery. You stay for the cake, you text back, and your face says exactly what you feel. Introverts find you a lot, in a nice way.'],
  ['Being suspiciously nice', 'You apologise to furniture you bump into. You would make a terrible con artist and a wonderful flatmate.'],
  ['Reading the terms and conditions', 'You finish what you start and pay bills before they are due. Spontaneity is something you put in the calendar.'],
  ['Never once re-stacking someone else’s dishwasher', 'Plans change, you shrug. Your friends with spicy Compulsivity find you fascinating and slightly upsetting.'],
  ['Having taste an algorithm could predict', 'Coincidences are coincidences and 11:11 is just a time. Your feet are on the ground and the ground is comfortable.'],
];
const MULTI_LOW = (lows, level = 0) => (level >= 3
  ? ['Calm traits on a busy dial', `Barely a pinch of ${listWords(lows.map(name))}. The trait answers came back quiet; the dial is the part of this form doing the talking.`]
  : ['Unusual levels of calm in several departments', `Barely a pinch of ${listWords(lows.map(name))}. Our assessor checked twice and then took your pulse, just to be sure.`]);

// "Also noted" when a spicy form also has a step-0 domain.
const ALSO = [
  'Also noted: zero Negative Affectivity. Unbothered on a cellular level.',
  'Also noted: rock-bottom Detachment. You actually like people.',
  'Also noted: barely any Antagonism. Suspiciously nice.',
  'Also noted: hardly any Disinhibition. You read the small print.',
  'Also noted: almost no Compulsivity. “Good enough” is genuinely good enough.',
  'Also noted: hardly any Psychoticism. 11:11 is just a time to you.',
];

// Every domain in the middle, nothing spicy, nothing at zero.
const SEASONED_ONLY = [
  ['A worry habit that knows its place', 'Your spiciest domain is Negative Affectivity, and even that is merely seasoned. You worry about the right things at roughly the right size. Suspiciously sensible.'],
  ['Leaving parties at a sensible hour', 'Your spiciest domain is Detachment, and only just. You like people and you like your sofa, in roughly equal measure.'],
  ['A healthy amount of “my way is better”', 'Your spiciest domain is Antagonism, at a polite simmer. You can round the truth up for a better deal, and then feel a bit bad about it.'],
  ['Finishing most things. Most.', 'Your spiciest domain is Disinhibition, mildly. There is a small “deal with it later” pile, and it is under control. Mostly.'],
  ['Strong opinions on towel folding, kept mostly private', 'Your spiciest domain is Compulsivity, seasoned rather than spicy. You notice when it is done wrong. You don’t always say. Always notice, though.'],
  ['Half believing in the vibes', 'Your spiciest domain is Psychoticism, at a gentle simmer. You knock on wood and then explain why it doesn’t work.'],
];
const ALL_ONE = {
  zero: ['Being suspiciously fine in every department', 'Nothing high, nothing at zero, nothing to underline. Our assessor has seen this before. It usually means you answered like it was a job interview. Take it again at 1 a.m. and report back.'],
  other: ['Suspicious levels of reasonable', 'Every domain sits at a calm, sensible pinch. That is either genuine balance or a very good poker face. Our assessor is not sure which and has asked for a second opinion.'],
};
const ALL_TWO = ['Being the house blend', 'All six domains came back exactly seasoned. Not too much of anything, a bit of everything. You are the dinner-party guest who gets on with both sides.'];
const MANY_SEASONED = (mids) => ['Being moderately a lot, very evenly', `Seasoned on ${listWords(mids.map(name))}, and nothing over the line. Balanced, in a way that suggests careful management behind the scenes.`];

/**
 * The flag for a result. Returns { id, line, note, also }.
 * id is stable per variant so tests and docs can count them.
 */
export function flagFor({ level, steps }) {
  const idx = [0, 1, 2, 3, 4, 5];
  const spicy = idx.filter((i) => isSpicy(steps[i]));
  const lows = idx.filter((i) => steps[i] === 0);
  const mids = idx.filter((i) => steps[i] === 2);
  const out = (id, [line, note], also = null) => ({ id, line, note, also });
  const also = lows.length && spicy.length ? ALSO[lows[0]] : null;

  if (spicy.length === 1) {
    const i = spicy[0];
    return out(`single-${DOMAINS[i].code}-${steps[i]}`, SINGLE[i][steps[i] >= 4 ? 1 : 0], also);
  }
  if (spicy.length === 2) return out(`pair-${spicy.join('-')}`, PAIRS[spicy.join('-')], also);
  if (spicy.length >= 3) {
    const calm = idx.filter((i) => !isSpicy(steps[i]));
    return out(`multi-${spicy.length}`, MULTI[spicy.length](spicy, calm), also);
  }
  if (lows.length === 1) return out(`low-${DOMAINS[lows[0]].code}`, LOW[lows[0]]);
  if (lows.length >= 2) return out(level >= 3 ? 'low-many-high' : 'low-many', MULTI_LOW(lows, level));
  if (mids.length === 0) return out(level === 0 ? 'mid-allone-0' : 'mid-allone', level === 0 ? ALL_ONE.zero : ALL_ONE.other);
  if (mids.length === 6) return out('mid-alltwo', ALL_TWO);
  if (mids.length <= 2) {
    // One or two seasoned domains, the rest at step 1. The link holds only steps, so
    // there is no "most seasoned" to pick between two; rotate by the code's own digits
    // so every domain gets its turn and the same link always gives the same headline.
    const pick = mids[(level + steps.reduce((a, b) => a + b, 0)) % mids.length];
    return out(`mid-${DOMAINS[pick].code}`, SEASONED_ONLY[pick]);
  }
  return out('mid-many', MANY_SEASONED(mids));
}

/** Every distinct flag headline this file can produce (for docs and tests). */
export function allFlagLines() {
  const lines = new Set();
  SINGLE.forEach((pair) => pair.forEach(([l]) => lines.add(l)));
  Object.values(PAIRS).forEach(([l]) => lines.add(l));
  [3, 4, 5, 6].forEach((n) => lines.add(MULTI[n]([0, 1, 2, 3, 4, 5].slice(0, n), [5])[0]));
  LOW.forEach(([l]) => lines.add(l));
  lines.add(MULTI_LOW([0, 1], 0)[0]);
  lines.add(MULTI_LOW([0, 1], 4)[0]);
  SEASONED_ONLY.forEach(([l]) => lines.add(l));
  lines.add(ALL_ONE.zero[0]);
  lines.add(ALL_ONE.other[0]);
  lines.add(ALL_TWO[0]);
  lines.add(MANY_SEASONED([0, 1, 2])[0]);
  return [...lines];
}

/** "flagged me for ..." needs a lower-case first letter. */
export const flagInline = (line) => line.charAt(0).toLowerCase() + line.slice(1);

/* ---------- 2. Domain write-ups: low (steps 0-1), middle (2), spicy (3-4) ---------- */

const WRITEUPS = [
  {
    low: ['Unbothered', 'Slow replies, rude drivers, a “can we talk?” text: most of it slides off. You tend to assume things will be fine, and they usually are. Your more anxious friends call you for exactly this reason.'],
    mid: ['Normal worry, normal volume', 'You worry about the right things at roughly the right size. A bad day can tip you over, and a good night’s sleep usually tips you back.'],
    spicy: ['The 24-hour disaster forecast', 'Your brain runs a disaster forecast and it is never off the air. A slow reply is a crisis, and a mood can turn faster than a browser tab crashes. You feel things at full volume, which is tiring, and it is also why you notice everything.'],
  },
  {
    low: ['Socially solar-powered', 'People charge your battery. You stay for the cake, you text back, and your face says exactly what you feel. Introverts find you a lot, in a nice way.'],
    mid: ['Leaves at a sensible hour', 'You like people, and you like your own sofa, roughly equally. A cancelled plan is a small treat rather than a lifestyle, and friends can usually tell how you feel.'],
    spicy: ['Professional plan-canceller', 'A cancelled plan is the best kind of plan, and a free evening alone is your idea of a good time. People sometimes can’t tell what you’re feeling, which suits you fine. It’s a trait, not a flaw, but your group chat has noticed.'],
  },
  {
    low: ['Apologises to furniture', 'You say sorry to chairs you bump into, and a hurt feeling you caused stays with you all week. You would make a terrible con artist and an excellent friend. The catch: people sometimes walk on you, and you let them.'],
    mid: ['Nice, with an edge', 'Mostly considerate, with a healthy streak of “my way is better”. You can round the truth up for a better deal, and you feel slightly bad about it afterwards. That last part matters.'],
    spicy: ['Rules are for other people', 'You know exactly which compliment gets you what you want, and you use it. Rules often feel written for less capable people. Charming in a heist film; in real life, check who is paying for the getaway car.'],
  },
  {
    low: ['Reads the terms and conditions', 'You finish what you start, pay bills before they’re due and think a risk through before it gets fun. Spontaneity is something you schedule. Your future self sends thank-you notes.'],
    mid: ['Mostly finished', 'You finish most things. Most. There is a small “deal with it later” pile and the odd whim you had to clean up after, but the wheels stay on.'],
    spicy: ['Future You’s problem', '“Future me will deal with it” is a core part of your planning process, and Future You has filed a complaint. You make fast calls and fun choices, and your to-do list is mostly a museum. Upside: you are the one who says yes.'],
  },
  {
    low: ['Dishwasher anarchist', 'Plans change, you shrug. Not once in your life did you re-stack a dishwasher someone else loaded. Your friends with spicy Compulsivity find this hard to watch.'],
    mid: ['Private dishwasher opinions', 'Standards, yes, but you can let “good enough” go when it matters. You’d notice the dishwasher was loaded wrong. You probably wouldn’t say anything. Probably.'],
    spicy: ['Load-bearing dishwasher opinions', 'You’d rather redo it yourself than watch it done wrong, and “good enough” feels like a personal insult. Last-minute changes land like a fire drill. Upside: the things you touch get finished properly. Downside: so does everyone’s patience.'],
  },
  {
    low: ['Algorithm-friendly', 'Your taste in music, food and hobbies could be predicted by a fairly basic algorithm. 11:11 is just a time and a coincidence is just a coincidence. Restful, honestly.'],
    mid: ['Half believes in the vibes', 'Mostly practical, with a soft spot for the odd sign or strange coincidence. You knock on wood and then explain why it doesn’t work. Your ideas are unusual enough to be good at dinner.'],
    spicy: ['Takes the scenic route', 'Your thinking takes the scenic route and your taste is entirely your own. Your ideas get called “out there”, and sometimes they’re right. Faith, culture and an eccentric streak can all push this one up, which is one reason a quiz can’t read it.'],
  },
];

export const bandKey = (step) => (step <= 1 ? 'low' : step === 2 ? 'mid' : 'spicy');
/** { title, text } for domain i at a step. */
export function writeupFor(i, step) {
  const [title, text] = WRITEUPS[i][bandKey(step)];
  return { title, text };
}

/* ---------- 3. Closest classic pattern ---------- */

const PATTERN_COPY = {
  a: 'Not the “skips parties” kind of antisocial. The old label is about treating rules as suggestions, chasing the thrill, and letting other people’s feelings come second; your Antagonism and Disinhibition answers point that way. In quiz terms: you once talked your way out of a parking ticket, then parked in the same spot the next day.',
  b: 'The old label describes people who want company but dread being looked at, judged or turned down. Your Detachment and Negative Affectivity answers sit near it. In quiz terms: you would love to go to the party; it’s the doorway you can’t face.',
  c: 'The old label covers fast-changing moods, worry about people leaving, and acting before thinking. Your Negative Affectivity and Disinhibition answers share that shape. In quiz terms: you feel it first, feel it fully, and act before the feeling has finished.',
  d: 'The old label is about leaning hard on other people and going along with things to keep them close. Your answers on worry and slow replies point there. In quiz terms: you once said “I love that place!” about a restaurant you hate, so nobody would be annoyed.',
  e: 'The old label is about wanting to be noticed and feelings that run loud. Your Antagonism and Negative Affectivity answers lean that way. In quiz terms: when you are not the centre of attention, there is already a plan.',
  f: 'The old label is about a big self-image and a big appetite for admiration. Your Antagonism answers about rules and attention point there. In quiz terms: most rules were written for less capable people, and you would like that noted.',
  g: 'Not the hand-washing kind people mean in conversation. The old personality label is about perfectionism, rules and control, and your Compulsivity answers point straight at it. In quiz terms: there is a right way to load a dishwasher, and you are prepared to defend it.',
  h: 'The old label is about expecting a catch in other people’s kindness. Your answers about hidden motives and a short fuse point there. In quiz terms: when someone is unusually nice to you, you start looking for the small print.',
  i: 'Not shyness. The old label describes people who are genuinely content without much company and fairly unmoved by praise or criticism. Your Detachment answers sit near it. In quiz terms: a month as a lighthouse keeper sounds fine, and the hard part would be the stairs.',
  j: 'The old label covers unusual beliefs, odd experiences and an eccentric streak. Your Psychoticism answers lean that way. In quiz terms: a lucky jumper, a ritual for big days and a theory about soup nobody else has heard. Faith and culture can push these answers up too, which is one more reason this is trivia.',
};
export const patternCopy = (letter) => PATTERN_COPY[letter] || '';

export const TIE_COPY = 'Two old labels sit within a whisker of each other, so we name both and crown neither. That is normal: the old categories overlap a lot, which is one reason the proposal moved to traits.';

/** No pattern named. Returns { lead, text } keyed to the shape of the form. */
export function noPatternCopy(steps) {
  const spicy = steps.filter(isSpicy).length;
  if (spicy >= 3) return { lead: 'Too many flavours for one label.', text: 'When several old labels sit in a near-tie, none of them really fits, and we would rather say so than pick one by alphabet. Real people rarely fit the boxes, which is the proposal’s whole point.' };
  if (spicy >= 1) return { lead: 'No classic pattern: loud, but unlabelled.', text: 'One or two domains came out spicy, but none of the ten old labels lines up with them clearly enough to name. That is common, and it is part of why the proposal leans on traits instead of boxes.' };
  if (steps.every((s) => s <= 1)) return { lead: 'No classic pattern: beige, in a good way.', text: 'A form this calm doesn’t come near any of the ten old labels. Our assessor checked twice and filed it under “low maintenance”.' };
  return { lead: 'No classic pattern: pleasantly unclassifiable.', text: 'The ten old labels need at least one loud domain, and yours are all at a sensible volume. Many people don’t fit any of them, which is part of why the proposal leans on traits instead of boxes.' };
}

export const PATTERN_SKIPPED = 'This part is switched off at Levels 3 and 4: an old label is the last thing a joke quiz should hand anyone.';
export const PATTERN_TRIVIA = 'Trivia about which old label the answers sit nearest, not a finding about anyone.';

/* ---------- 4. Compare: no winner, no totals ---------- */

const BOTH_SPICY = [
  'Both spicy on Negative Affectivity. If one of you texts “can we talk?”, two people will need a lie-down.',
  'Both spicy on Detachment. A strong friendship, conducted almost entirely by meme.',
  'Both spicy on Antagonism. Never play a board game together. Never.',
  'Both spicy on Disinhibition. Nobody books flights after midnight without a second adult.',
  'Both spicy on Compulsivity. Do not share a kitchen.',
  'Both spicy on Psychoticism. Two lucky jumpers, one very unusual conversation.',
];
const BOTH_LOW = [
  'Both calm on Negative Affectivity. Two people saying “it’ll be fine” and, annoyingly, being right.',
  'Both low on Detachment. Neither of you leaves a party before the cake.',
  'Both low on Antagonism. The bill will be split to the penny, politely, forever.',
  'Both low on Disinhibition. Two savings accounts, both with names.',
  'Both low on Compulsivity. The dishwasher is a free-for-all and that is fine.',
  'Both low on Psychoticism. Two people who think 11:11 is just a time.',
];
// One spicy, the other low. {hi} is the spicier form, {lo} the calmer one.
const OPPOSITES = [
  'Opposites on Negative Affectivity. {hi}: the 24-hour disaster forecast. {lo}: “it’ll be fine”.',
  'Opposites on Detachment. {hi}: the plan-canceller. {lo}: the plan-maker.',
  'Opposites on Antagonism. {hi}: the negotiator. {lo}: the one who apologises to furniture.',
  'Opposites on Disinhibition. {hi}: the 1 a.m. idea. {lo}: the person who reads the small print.',
  'Opposites on Compulsivity. {hi}: the dishwasher’s legal team. {lo}: loads it “creatively”.',
  'Opposites on Psychoticism. {hi}: the lucky jumper. {lo}: “it’s just a jumper”.',
];
const SHAPE = [
  'Not one domain on the same step. Opposite forms: a great friendship or a great sitcom.',
  'Same step on 1 of 6 domains. Different handwriting, different forms, one thing in common.',
  'Same step on 2 of 6 domains. Enough in common to argue about the rest.',
  'Same step on 3 of 6 domains. Half twins.',
  'Same step on 4 of 6 domains. Basically the same form in different handwriting.',
  'Same step on 5 of 6 domains. Our assessor suspects one of you copied.',
  'Identical on all six domains. Our assessor is checking whether you are the same person.',
];

/**
 * Three or four funny lines comparing two forms. No winner, no totals.
 * a, b: { steps, level }. names: { a, b } display names.
 */
export function compareLines(a, b, names) {
  const lines = [];
  const idx = [0, 1, 2, 3, 4, 5];
  idx.filter((i) => isSpicy(a.steps[i]) && isSpicy(b.steps[i])).forEach((i) => lines.push(BOTH_SPICY[i]));
  idx.filter((i) => (isSpicy(a.steps[i]) && b.steps[i] <= 1) || (isSpicy(b.steps[i]) && a.steps[i] <= 1)).forEach((i) => {
    const aHi = a.steps[i] > b.steps[i];
    lines.push(OPPOSITES[i].replace('{hi}', aHi ? names.a : names.b).replace('{lo}', aHi ? names.b : names.a));
  });
  idx.filter((i) => a.steps[i] <= 1 && b.steps[i] <= 1).forEach((i) => lines.push(BOTH_LOW[i]));
  const keep = lines.slice(0, 3);
  const same = idx.filter((i) => a.steps[i] === b.steps[i]).length;
  keep.push(SHAPE[same]);
  if (keep.length < 3 && a.level === b.level) keep.push('Same level on the dial. Same ballpark, different seasoning.');
  if (keep.length < 3) keep.push('Different levels on the dial, which says more about one afternoon than about either of you.');
  return keep;
}

/* ---------- 5. Notes ---------- */

export const KIND_NOTE = 'This is a joke quiz with made-up scoring, so please don’t take the number to heart. If any of the questions felt close to home, talking to someone is a good idea, and you don’t need a score to do it.';
