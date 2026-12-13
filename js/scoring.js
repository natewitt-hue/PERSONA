// Pure scoring functions. No DOM, no storage, no network.
// Scoring is illustrative, not validated. Cut points are our own invention.
import { ITEMS, DOMAINS, PATTERNS, BAND_WORDS } from './items.js';

const BY_ID = new Map(ITEMS.map((it) => [it.id, it]));
const TIE_GAP = 0.15;
const EPS = 1e-9;

const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Keyed score for one item: reverse-keyed items score 6 - v. */
export function keyed(id, v) {
  const it = BY_ID.get(id);
  if (!it) throw new Error(`Unknown item ${id}`);
  if (!Number.isInteger(v) || v < 1 || v > 5) throw new Error(`Answer for item ${id} must be 1-5`);
  return it.r ? 6 - v : v;
}

/** Functioning mean (items 1-16) to level 0-4. */
export function levelFromMean(m) {
  if (m < 2.4) return 0;
  if (m < 3.1) return 1;
  if (m < 3.7) return 2;
  if (m < 4.3) return 3;
  return 4;
}

/** Domain mean to step 0-4. */
export function stepFromMean(m) {
  if (m < 1.8) return 0;
  if (m < 2.6) return 1;
  if (m < 3.4) return 2;
  if (m < 4.2) return 3;
  return 4;
}

export const bandWord = (step) => BAND_WORDS[step];
export const isSpicy = (step) => step >= 3;

/** Levels 3 and 4: the jokes step back. No funny label, no pattern, plain words. */
export const SERIOUS_LEVEL = 3;
export const isSerious = (level) => level >= SERIOUS_LEVEL;

const PLAIN_BANDS = ['lower', 'lower', 'middle', 'higher', 'higher'];
/** Band label for a step: the spice words normally, plain words in serious mode. */
export const bandLabel = (step, serious = false) => (serious ? PLAIN_BANDS[step] : BAND_WORDS[step]);

/** "A", "A and B", "A, B and C". */
export function listWords(words) {
  if (words.length <= 1) return words.join('');
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

/**
 * The one-line summary used for the page title, the share text and the card.
 * Serious levels get a neutral line that names no domains.
 */
export function shareLine({ level, steps }) {
  if (isSerious(level)) return `Level ${level} of 4 on a joke quiz. Not a diagnosis.`;
  const spicy = DOMAINS.filter((_, i) => isSpicy(steps[i])).map((d) => d.name);
  if (spicy.length) return `Level ${level} with spicy ${listWords(spicy)}`;
  return `Level ${level}, nothing spicy to report`;
}

/** A pattern can be named only if at least one of its own domains is spicy. */
const patternEligible = (p, steps) => p.domains.some((c) => isSpicy(steps[DOMAINS.findIndex((d) => d.code === c)]));

/** Check that answers holds a 1-5 integer for every item 1-52. */
export function isComplete(answers) {
  return ITEMS.every((it) => Number.isInteger(answers[it.id]) && answers[it.id] >= 1 && answers[it.id] <= 5);
}

/**
 * Score a full answer set. answers: object or array indexed by item id (1..52).
 * Returns { level, functioningMean, domainMeans, steps, patternScores, pattern }.
 * pattern: [] for none, [letter] for one, [l1, l2] (alphabetical) for a tie.
 */
export function score(answers) {
  if (!isComplete(answers)) throw new Error('All 52 items need an answer from 1 to 5');
  const k = (id) => keyed(id, answers[id]);

  const functioningMean = mean(ITEMS.filter((it) => it.id <= 16).map((it) => k(it.id)));
  const level = levelFromMean(functioningMean);

  const domainMeans = {};
  for (const d of DOMAINS) {
    domainMeans[d.code] = mean(ITEMS.filter((it) => it.group === d.code).map((it) => k(it.id)));
  }
  const steps = DOMAINS.map((d) => stepFromMean(domainMeans[d.code]));

  const patternScores = {};
  for (const p of PATTERNS) {
    patternScores[p.letter] = 0.5 * mean(p.domains.map((c) => domainMeans[c])) + 0.5 * mean(p.markers.map(k));
  }

  // At serious levels the pattern section is not shown, so no pattern is kept or linked.
  const pattern = isSerious(level) ? [] : pickPattern(steps, patternScores);
  return { level, functioningMean, domainMeans, steps, patternScores, pattern };
}

/**
 * Pattern rule: only patterns with at least one spicy domain of their own are
 * eligible; the top eligible score must be >= 3.5; a runner-up within 0.15 is a tie.
 */
export function pickPattern(steps, patternScores) {
  const ranked = PATTERNS.filter((p) => patternEligible(p, steps))
    .map((p) => ({ letter: p.letter, s: patternScores[p.letter] }))
    .sort((a, b) => b.s - a.s || (a.letter < b.letter ? -1 : 1));
  const [top, second] = ranked;
  if (!top || top.s < 3.5 - EPS) return [];
  if (second && top.s - second.s <= TIE_GAP + EPS) return [top.letter, second.letter].sort();
  return [top.letter];
}

/** Result to hash, e.g. "#r=1213102-x". */
export function encode({ level, steps, pattern }) {
  const letters = isSerious(level) ? [] : pattern;
  return `#r=${level}${steps.join('')}-${letters.length ? [...letters].sort().join('') : 'x'}`;
}

const HASH_RE = /^#r=([0-4])([0-4]{6})-(x|[a-j]{1,2})$/;

/**
 * Strictly parse a hash. Returns { level, steps, pattern } or null.
 * Rejects anything the scorer could not have produced: bad shape, unsorted or
 * repeated pattern letters, or a pattern with none of its own domains spicy.
 * Pattern letters on a serious level (3-4) are dropped, never shown.
 */
export function decode(hash) {
  if (typeof hash !== 'string' || hash.length > 16) return null;
  const m = HASH_RE.exec(hash);
  if (!m) return null;
  const level = Number(m[1]);
  const steps = [...m[2]].map(Number);
  const pattern = m[3] === 'x' ? [] : [...m[3]];
  if (pattern.length === 2 && !(pattern[0] < pattern[1])) return null;
  if (pattern.some((l) => !patternEligible(patternByLetter(l), steps))) return null;
  return { level, steps, pattern: isSerious(level) ? [] : pattern };
}

export function patternByLetter(letter) {
  return PATTERNS.find((p) => p.letter === letter) || null;
}
