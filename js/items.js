// Form HC-1 item bank. All 52 items are original (see docs/PROPOSAL.md, section 5).
// Nothing here is taken from the DSM, the PID-5, the LPFS or any other instrument.
// Round 2: 34 items rewritten (docs/REVIEW-2.md, G4, B5, B8, B9). No item asks about
// self-harm, suicide or low mood.

/** Four functioning areas (items 1-16). */
export const AREAS = [
  { code: 'ID', name: 'Identity' },
  { code: 'SD', name: 'Self-direction' },
  { code: 'EM', name: 'Empathy' },
  { code: 'IN', name: 'Intimacy' },
];

/** Six trait domains, in the hash order NA, DET, ANT, DIS, COM, PSY. */
export const DOMAINS = [
  { code: 'NA', name: 'Negative Affectivity', blurb: 'How often and how hard the unpleasant feelings arrive: worry, anger, insecurity, mood swings.' },
  { code: 'DET', name: 'Detachment', blurb: 'Pulling back from people and keeping your feelings to yourself.' },
  { code: 'ANT', name: 'Antagonism', blurb: 'Putting yourself first at other people’s expense: a big self-image, spin, not much sympathy.' },
  { code: 'DIS', name: 'Disinhibition', blurb: 'Doing what the moment wants rather than what the plan said.' },
  { code: 'COM', name: 'Compulsivity', blurb: 'Perfectionism, rigid rules, and needing it done the one right way.' },
  { code: 'PSY', name: 'Psychoticism', blurb: 'Unusual experiences, beliefs and habits that other people find a bit out there.' },
];

// group: area or domain code. r: reverse-keyed. facet: what the item is written to tap
// (functioning items carry their area). The facet map for domains follows the AMPD trait
// list as used in this proposal; see science.html "Methods".
export const ITEMS = [
  { id: 1, group: 'ID', r: true, facet: 'identity', text: 'I could describe who I am to a stranger without a 20-minute preamble.' },
  { id: 2, group: 'ID', r: false, facet: 'identity', text: 'Who I am seems to change depending on who else is in the room.' },
  { id: 3, group: 'ID', r: false, facet: 'self-esteem', text: 'One piece of criticism can rewrite my whole opinion of myself for the day.' },
  { id: 4, group: 'ID', r: true, facet: 'identity', text: 'I can tell the difference between my feelings and the group chat’s feelings.' },
  { id: 5, group: 'SD', r: true, facet: 'self-direction', text: 'My goals fit the person I actually am, not a version of me with a personal chef and a free year.' },
  { id: 6, group: 'SD', r: false, facet: 'self-direction', text: 'My life plan gets fully rewritten about as often as my phone updates.' },
  { id: 7, group: 'SD', r: true, facet: 'self-direction', text: 'When I do something odd, I can explain why without blaming the moon.' },
  { id: 8, group: 'SD', r: false, facet: 'self-direction', text: 'My standards for myself are either sky-high or on the floor, with not much in between.' },
  { id: 9, group: 'EM', r: false, facet: 'empathy', text: 'I’ve been genuinely shocked to learn a “harmless” comment of mine started a feud.' },
  { id: 10, group: 'EM', r: true, facet: 'empathy', text: 'I can explain the other side’s argument well enough that they’d nod along.' },
  { id: 11, group: 'EM', r: false, facet: 'empathy', text: 'Other people’s reactions to me feel like a plot twist I didn’t read the setup for.' },
  { id: 12, group: 'EM', r: true, facet: 'empathy', text: 'I can tell a friend is having a bad day from the punctuation in their texts.' },
  { id: 13, group: 'IN', r: true, facet: 'intimacy', text: 'At least one person has seen me at my worst and still texts me first.' },
  { id: 14, group: 'IN', r: false, facet: 'intimacy', text: 'Getting close to people tends to end in either a merger or a fire.' },
  { id: 15, group: 'IN', r: false, facet: 'intimacy', text: 'Friendship is mostly a ledger of who owes whom a favor.' },
  { id: 16, group: 'IN', r: true, facet: 'intimacy', text: 'I can let a friend pay for dinner without drafting a repayment plan.' },

  { id: 17, group: 'NA', r: false, facet: 'emotional lability', text: 'My mood can go from fine to not fine faster than a browser tab crashes.' },
  { id: 18, group: 'NA', r: false, facet: 'anxiousness', text: 'My brain runs a 24-hour disaster forecast, and it is never off the air.' },
  { id: 19, group: 'NA', r: false, facet: 'separation insecurity', text: 'If my message says “Read” and nothing comes back, I’ve drafted the breakup speech by minute ten.' },
  { id: 20, group: 'NA', r: false, facet: 'submissiveness', text: 'I’ve said “I love that place!” about a restaurant I hate, so nobody would be annoyed with me.' },
  { id: 21, group: 'NA', r: true, facet: 'hostility', text: 'My fuse is long enough to survive a reply-all chain.' },
  { id: 22, group: 'NA', r: false, facet: 'suspiciousness', text: 'When someone is unusually nice to me, I start looking for the catch.' },

  { id: 23, group: 'DET', r: false, facet: 'withdrawal', text: 'A cancelled plan is the best kind of plan.' },
  { id: 24, group: 'DET', r: false, facet: 'intimacy avoidance', text: 'I’d rather people know my coffee order than my feelings.' },
  { id: 25, group: 'DET', r: false, facet: 'withdrawal', text: 'I attend parties the way other people attend dentist appointments.' },
  { id: 26, group: 'DET', r: false, facet: 'restricted affectivity', text: 'Friends have asked if I’m okay while I was, as far as I knew, having a great time.' },
  { id: 27, group: 'DET', r: true, facet: 'withdrawal', text: 'Time with people I like leaves me with more energy than I started with.' },
  { id: 28, group: 'DET', r: false, facet: 'withdrawal', text: 'I could spend a month as a lighthouse keeper, and the hard part would be the stairs.' },

  { id: 29, group: 'ANT', r: false, facet: 'grandiosity', text: 'Honestly, most rules were written for people less capable than me.' },
  { id: 30, group: 'ANT', r: false, facet: 'attention seeking', text: 'If I’m not the center of attention, I start working on a plan to get there.' },
  { id: 31, group: 'ANT', r: false, facet: 'manipulativeness', text: 'I know exactly which compliment gets people to do what I want, and I use it.' },
  { id: 32, group: 'ANT', r: false, facet: 'deceitfulness', text: 'I’ll round the truth up if it gets me a better deal.' },
  { id: 33, group: 'ANT', r: false, facet: 'callousness', text: 'When a friend starts venting, I start checking the time.' },
  { id: 34, group: 'ANT', r: true, facet: 'attention seeking', text: 'I’m happy to let someone else tell the story at dinner, even when it’s my story.' },

  { id: 35, group: 'DIS', r: false, facet: 'impulsivity', text: 'I act first and invent the reasoning later.' },
  { id: 36, group: 'DIS', r: false, facet: 'irresponsibility', text: '“Future me will deal with it” is a core part of my planning process.' },
  { id: 37, group: 'DIS', r: false, facet: 'impulsivity', text: 'I own at least one thing I bought at 1 a.m. and cannot explain.' },
  { id: 38, group: 'DIS', r: false, facet: 'irresponsibility', text: 'I have a “deal with it later” pile, and it is mostly a graveyard.' },
  { id: 39, group: 'DIS', r: false, facet: 'risk taking', text: 'If something sounds risky and fun, the “fun” part wins.' },
  { id: 40, group: 'DIS', r: true, facet: 'distractibility', text: 'My hobby projects get finished, not just bought.' },

  { id: 41, group: 'COM', r: false, facet: 'rigid perfectionism', text: '“Good enough” is not a phrase I say about my own work.' },
  { id: 42, group: 'COM', r: false, facet: 'rigid perfectionism', text: 'There is a right way to load a dishwasher, and I am prepared to defend it.' },
  { id: 43, group: 'COM', r: false, facet: 'rigid perfectionism', text: 'I’ve re-sent an email just to fix a typo nobody else would have noticed.' },
  { id: 44, group: 'COM', r: false, facet: 'rigid perfectionism', text: 'Group projects are solo projects with witnesses: I end up redoing everyone’s part.' },
  { id: 45, group: 'COM', r: true, facet: 'rigid perfectionism', text: 'If plans change an hour before, I just go with it.' },
  { id: 46, group: 'COM', r: false, facet: 'rigid perfectionism', text: 'I follow rules I know are pointless, because they are, technically, the rule.' },

  { id: 47, group: 'PSY', r: false, facet: 'perceptual dysregulation', text: 'My eyes and ears play tricks on me more often than they seem to on other people.' },
  { id: 48, group: 'PSY', r: false, facet: 'unusual beliefs', text: 'I’ve thought about someone, they texted right then, and I’m fairly sure I caused it.' },
  { id: 49, group: 'PSY', r: false, facet: 'eccentricity', text: 'People have called my ideas “out there”, and they did not mean it as a compliment.' },
  { id: 50, group: 'PSY', r: false, facet: 'perceptual dysregulation', text: 'Sometimes the world feels slightly unreal, like I’m watching it through glass.' },
  { id: 51, group: 'PSY', r: false, facet: 'cognitive dysregulation', text: 'Friends have stopped me mid-story to ask how we got here, and honestly, I wasn’t sure either.' },
  { id: 52, group: 'PSY', r: true, facet: 'eccentricity', text: 'My taste in music, food and hobbies would bore an algorithm.' },
];

/**
 * Fixed presentation order (item ids). Hard-coded so every visitor sees the same
 * sequence. No two neighbours share an area or domain, and no two functioning
 * items are back to back. tests/scoring.test.mjs checks this.
 */
export const ORDER = [
  36, 25, 30, 47, 22, 41, 38, 33, 42, 21, 28, 51, 4, 19, 10, 52, 6, 46, 13, 37, 27, 32, 11, 20, 14, 40,
  31, 7, 49, 23, 3, 44, 18, 29, 1, 26, 5, 48, 39, 15, 43, 12, 50, 2, 35, 45, 24, 8, 34, 9, 17, 16,
];

/** Dial labels: funny label and the proposal's real label (PROPOSAL section 3). */
export const LEVELS = [
  { funny: 'Suspiciously Fine', real: 'Little or no impairment' },
  { funny: 'Garden-Variety Human', real: 'Subthreshold' },
  { funny: 'A Bit Much', real: 'Mild' },
  { funny: 'A Lot, Actually', real: 'Moderate' },
  { funny: 'Running Very Hot', real: 'Severe' },
];

/**
 * The ten optional pattern labels, in alphabetical order. The hash letter is a..j
 * by position. This roll-up is our own, not the APA's facet table.
 *   domains: one or two trait domains (averaged).
 *   markers: item ids averaged on their keyed score. A negative id counts the
 *            item the other way round (6 - keyed), e.g. schizoid's -3 rewards
 *            NOT being shaken by criticism.
 *   key:     the pattern's own marker items. Every one must be keyed at least
 *            KEY_MIN (4, Agree; js/scoring.js) or the pattern cannot be named.
 */
export const PATTERNS = [
  { letter: 'a', name: 'antisocial', domains: ['ANT', 'DIS'], markers: [31, 32, 33, 36, 39], key: [32, 33] },
  { letter: 'b', name: 'avoidant', domains: ['DET', 'NA'], markers: [3, 18, 25, 23], key: [3, 25] },
  { letter: 'c', name: 'borderline', domains: ['NA', 'DIS'], markers: [17, 14, 2, 19, 35, 21], key: [17, 14] },
  { letter: 'd', name: 'dependent', domains: ['NA'], markers: [20, 19, -21], key: [20, 19] },
  { letter: 'e', name: 'histrionic', domains: ['ANT', 'NA'], markers: [30, 34, 17, 2], key: [30, 34, 17] },
  { letter: 'f', name: 'narcissistic', domains: ['ANT'], markers: [29, 30, 9, 31], key: [29] },
  { letter: 'g', name: 'obsessive-compulsive', domains: ['COM'], markers: [41, 43, 44, 46, 26], key: [41, 43] },
  { letter: 'h', name: 'paranoid', domains: ['NA'], markers: [22, 22, 21, 15], key: [22, 21] },
  { letter: 'i', name: 'schizoid', domains: ['DET'], markers: [24, 26, -3, 13], key: [24, 26] },
  { letter: 'j', name: 'schizotypal', domains: ['PSY'], markers: [47, 48, 49, 51, 22], key: [47, 48, 51] },
];

export const BAND_WORDS = ['a pinch', 'a pinch', 'seasoned', 'spicy', 'spicy'];

export const ANSWER_LABELS = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'];
