// Form HC-1 item bank. All 52 items are original (see docs/PROPOSAL.md, section 5).
// Nothing here is taken from the DSM, the PID-5, the LPFS or any other instrument.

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
  { code: 'DET', name: 'Detachment', blurb: 'Pulling back from people and from fun, and keeping your feelings to yourself.' },
  { code: 'ANT', name: 'Antagonism', blurb: 'Putting yourself first at other people’s expense: a big self-image, spin, not much sympathy.' },
  { code: 'DIS', name: 'Disinhibition', blurb: 'Doing what the moment wants rather than what the plan said.' },
  { code: 'COM', name: 'Compulsivity', blurb: 'Perfectionism, rigid rules, and needing it done the one right way.' },
  { code: 'PSY', name: 'Psychoticism', blurb: 'Unusual experiences, beliefs and habits that other people find a bit out there.' },
];

// group: area or domain code. r: reverse-keyed.
export const ITEMS = [
  { id: 1, group: 'ID', r: true, text: 'I could describe who I am to a stranger without a 20-minute preamble.' },
  { id: 2, group: 'ID', r: false, text: 'Who I am seems to change depending on who else is in the room.' },
  { id: 3, group: 'ID', r: false, text: 'One piece of criticism can rewrite my whole opinion of myself for the day.' },
  { id: 4, group: 'ID', r: true, text: 'I can usually tell which feelings are mine and which I caught from the people around me.' },
  { id: 5, group: 'SD', r: true, text: 'The goals I set are ones I have a realistic shot at.' },
  { id: 6, group: 'SD', r: false, text: 'My life plan gets fully rewritten about as often as my phone updates.' },
  { id: 7, group: 'SD', r: true, text: 'When I ask myself why I did something, I can usually come up with an honest answer.' },
  { id: 8, group: 'SD', r: false, text: 'My standards for myself are either sky-high or on the floor, with not much in between.' },
  { id: 9, group: 'EM', r: false, text: 'I’m often surprised to find out how something I said landed.' },
  { id: 10, group: 'EM', r: true, text: 'I can see why someone thinks differently from me even when I’m sure they’re wrong.' },
  { id: 11, group: 'EM', r: false, text: 'Other people’s reactions to me are frequently a mystery.' },
  { id: 12, group: 'EM', r: true, text: 'I notice when someone near me is having a rough day without being told.' },
  { id: 13, group: 'IN', r: true, text: 'I have at least one relationship that has survived a real disagreement.' },
  { id: 14, group: 'IN', r: false, text: 'Getting close to people tends to end in either a merger or a fire.' },
  { id: 15, group: 'IN', r: false, text: 'Relationships feel more like transactions than connections to me.' },
  { id: 16, group: 'IN', r: true, text: 'I can lean on people and let them lean on me without keeping score.' },

  { id: 17, group: 'NA', r: false, text: 'My mood can go from fine to not fine faster than a browser tab crashes.' },
  { id: 18, group: 'NA', r: false, text: 'My brain keeps a running list of things that could go wrong, and it is thorough.' },
  { id: 19, group: 'NA', r: false, text: 'When someone I care about is slow to reply, I assume the worst.' },
  { id: 20, group: 'NA', r: false, text: 'I go along with what others want, even when I quietly disagree, so they’ll stick around.' },
  { id: 21, group: 'NA', r: true, text: 'It takes a lot to make me angry.' },
  { id: 22, group: 'NA', r: false, text: 'I suspect people have hidden motives even when they’re being nice.' },

  { id: 23, group: 'DET', r: false, text: 'A cancelled plan is the best kind of plan.' },
  { id: 24, group: 'DET', r: false, text: 'I’d rather keep people at arm’s length than let them really know me.' },
  { id: 25, group: 'DET', r: false, text: 'Things that are supposed to be fun often leave me flat.' },
  { id: 26, group: 'DET', r: false, text: 'People tell me they can’t tell what I’m feeling.' },
  { id: 27, group: 'DET', r: true, text: 'Time with people I like leaves me with more energy than I started with.' },
  { id: 28, group: 'DET', r: false, text: 'I could go a long time without company and not really miss it.' },

  { id: 29, group: 'ANT', r: false, text: 'Honestly, most rules were written for people less capable than me.' },
  { id: 30, group: 'ANT', r: false, text: 'If I’m not the center of attention, I start working on a plan to get there.' },
  { id: 31, group: 'ANT', r: false, text: 'I know how to get people to do what I want, and I use it.' },
  { id: 32, group: 'ANT', r: false, text: 'I’ll bend the truth if it gets me a better outcome.' },
  { id: 33, group: 'ANT', r: false, text: 'Other people’s problems are, frankly, other people’s problems.' },
  { id: 34, group: 'ANT', r: true, text: 'I feel bad when I realize I’ve hurt someone.' },

  { id: 35, group: 'DIS', r: false, text: 'I act first and invent the reasoning later.' },
  { id: 36, group: 'DIS', r: false, text: '“Future me will deal with it” is a core part of my planning process.' },
  { id: 37, group: 'DIS', r: false, text: 'I’ve made a big decision on a whim and had to clean up after it.' },
  { id: 38, group: 'DIS', r: false, text: 'I lose track of bills, deadlines or promises more often than I’d like.' },
  { id: 39, group: 'DIS', r: false, text: 'If something sounds risky and fun, the “fun” part wins.' },
  { id: 40, group: 'DIS', r: true, text: 'I finish what I start, even after the boring part arrives.' },

  { id: 41, group: 'COM', r: false, text: 'If it isn’t done perfectly, it isn’t done.' },
  { id: 42, group: 'COM', r: false, text: 'There is a right way to load a dishwasher, and I am prepared to defend it.' },
  { id: 43, group: 'COM', r: false, text: 'I keep working on something long after it stopped being productive.' },
  { id: 44, group: 'COM', r: false, text: 'I’d rather do it all myself than watch someone do it wrong.' },
  { id: 45, group: 'COM', r: true, text: 'A last-minute change of plans doesn’t bother me.' },
  { id: 46, group: 'COM', r: false, text: 'Rules are rules, even when bending one would hurt nobody.' },

  { id: 47, group: 'PSY', r: false, text: 'I’ve had experiences I can’t explain that other people don’t seem to have.' },
  { id: 48, group: 'PSY', r: false, text: 'I notice signs, patterns or coincidences that feel meant for me.' },
  { id: 49, group: 'PSY', r: false, text: 'People have called my ideas “out there”, and they did not mean it as a compliment.' },
  { id: 50, group: 'PSY', r: false, text: 'Sometimes the world feels slightly unreal, like I’m watching it through glass.' },
  { id: 51, group: 'PSY', r: false, text: 'I sometimes sense a presence or a mood in a room before there’s any evidence for it.' },
  { id: 52, group: 'PSY', r: true, text: 'My habits and tastes are about as conventional as they come.' },
];

/**
 * Fixed presentation order (item ids). Hard-coded so every visitor sees the same
 * sequence. No two neighbours (or items two apart) share an area or domain, and
 * no two functioning items are back to back. tests/scoring.test.mjs checks this.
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
 * by position. domains + markers is our own roll-up, not the APA's facet table.
 */
export const PATTERNS = [
  { letter: 'a', name: 'antisocial', domains: ['ANT', 'DIS'], markers: [31, 32, 33, 35, 36] },
  { letter: 'b', name: 'avoidant', domains: ['DET', 'NA'], markers: [23, 18, 25] },
  { letter: 'c', name: 'borderline', domains: ['NA', 'DIS'], markers: [17, 19, 21, 35, 47] },
  { letter: 'd', name: 'dependent', domains: ['NA'], markers: [19, 20, 18] },
  { letter: 'e', name: 'histrionic', domains: ['ANT', 'NA'], markers: [30, 17] },
  { letter: 'f', name: 'narcissistic', domains: ['ANT'], markers: [29, 30, 31] },
  { letter: 'g', name: 'obsessive-compulsive', domains: ['COM'], markers: [41, 43, 26] },
  { letter: 'h', name: 'paranoid', domains: ['NA'], markers: [22, 21] },
  { letter: 'i', name: 'schizoid', domains: ['DET'], markers: [23, 24, 25] },
  { letter: 'j', name: 'schizotypal', domains: ['PSY'], markers: [47, 48, 49, 22] },
];

export const BAND_WORDS = ['a pinch', 'a pinch', 'seasoned', 'spicy', 'spicy'];

export const ANSWER_LABELS = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'];
