// Pure scoring functions. No DOM, no storage, no network.
// Scoring is illustrative, not validated. Cut points are our own invention.
import { ITEMS, DOMAINS, PATTERNS, BAND_WORDS } from './items.js';

const BY_ID = new Map(ITEMS.map((it) => [it.id, it]));
const DOMAIN_INDEX = new Map(DOMAINS.map((d, i) => [d.code, i]));

/** Pattern rule constants (docs/SIM-RESULTS.md shows how they were tuned). */
export const PATTERN_MIN = 3.5; // the top pattern score must reach this
export const TIE_GAP = 0.15; // patterns this close to the top are "too close to call"
export const KEY_MIN = 4; // every one of a pattern's own key items must be keyed at least this (Agree)
const DOMAIN_WEIGHT = 0.35;
const MARKER_WEIGHT = 0.65;
const EPS = 1e-9;

/** Straight-lining: one raw answer used for this many of the 52 items. */
export const STRAIGHT_LINE_MIN = 46;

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

/** Levels 3 and 4: the jokes step back. Plain words, no funny label. */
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

/**
 * The part of the pattern rule that can be checked from the six domain steps alone
 * (so a link can be checked too): at least one of the pattern's own domains is spicy.
 */
export function stepsAllowPattern(p, steps) {
  return p.domains.some((c) => isSpicy(steps[DOMAIN_INDEX.get(c)]));
}

/** Check that answers holds a 1-5 integer for every item 1-52. */
export function isComplete(answers) {
  return ITEMS.every((it) => Number.isInteger(answers[it.id]) && answers[it.id] >= 1 && answers[it.id] <= 5);
}

/**
 * True when one raw answer (1-5) accounts for 46 or more of the 52 answers.
 * Such a form is "returned to sender" instead of scored.
 */
export function isStraightLined(answers) {
  const counts = [0, 0, 0, 0, 0, 0];
  for (const it of ITEMS) {
    const v = answers[it.id];
    if (Number.isInteger(v) && v >= 1 && v <= 5) counts[v] += 1;
  }
  return Math.max(...counts) >= STRAIGHT_LINE_MIN;
}

/** Same-box answering: raw means on both item sets at or past these. */
export const SAME_BOX_HIGH = 4.0;
export const SAME_BOX_LOW = 2.0;

/**
 * Raw (unkeyed) answer means on the forward-keyed and the reverse-keyed items.
 * Reverse-keyed items say the opposite thing, so an honest form can't sit high
 * (or low) on both sets at once.
 */
export function rawMeans(answers) {
  const fwd = [];
  const rev = [];
  for (const it of ITEMS) (it.r ? rev : fwd).push(answers[it.id]);
  return { forward: mean(fwd), reverse: mean(rev) };
}

/**
 * True when the form is "returned to sender" instead of scored. Any of:
 *  - one raw answer used for 46+ of the 52 items (isStraightLined);
 *  - raw means on forward- and reverse-keyed items both >= 4.0 (agrees with everything);
 *  - both <= 2.0 (disagrees with everything).
 */
export function isReturned(answers) {
  if (isStraightLined(answers)) return true;
  const { forward, reverse } = rawMeans(answers);
  if (forward >= SAME_BOX_HIGH - EPS && reverse >= SAME_BOX_HIGH - EPS) return true;
  if (forward <= SAME_BOX_LOW + EPS && reverse <= SAME_BOX_LOW + EPS) return true;
  return false;
}

/** Keyed score for a pattern marker; a negative id counts the item the other way. */
const markerScore = (k, m) => (m < 0 ? 6 - k(-m) : k(m));

/**
 * Score a full answer set. answers: object or array indexed by item id (1..52).
 * Returns { level, functioningMean, domainMeans, steps, patternScores, keyMins,
 * pattern, straightLined }.
 * pattern: [] for none, [letter] for one, [l1, l2] (alphabetical) for a tie.
 * Patterns are worked out at every level; whether to show them is the page's call.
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
  const keyMins = {}; // lowest keyed answer among each pattern's key items
  for (const p of PATTERNS) {
    patternScores[p.letter] = DOMAIN_WEIGHT * mean(p.domains.map((c) => domainMeans[c]))
      + MARKER_WEIGHT * mean(p.markers.map((m) => markerScore(k, m)));
    keyMins[p.letter] = Math.min(...p.key.map(k));
  }

  const pattern = pickPattern(steps, patternScores, keyMins);
  return {
    level, functioningMean, domainMeans, steps, patternScores, keyMins, pattern,
    straightLined: isStraightLined(answers), returned: isReturned(answers),
  };
}

/**
 * Pattern rule.
 * 1. Eligible: the steps allow it (stepsAllowPattern) and, when keyMins is given,
 *    every one of the pattern's own key items is keyed at least KEY_MIN (Agree).
 * 2. The top eligible score must reach PATTERN_MIN (3.5).
 * 3. Count the eligible patterns within TIE_GAP (0.15) of the top, the top included:
 *    one is a clear pattern, exactly two is a tie (both shown), three or more is none.
 */
export function pickPattern(steps, patternScores, keyMins = null) {
  const ranked = PATTERNS.filter((p) => stepsAllowPattern(p, steps))
    .filter((p) => !keyMins || keyMins[p.letter] >= KEY_MIN - EPS)
    .map((p) => ({ letter: p.letter, s: patternScores[p.letter] }))
    .sort((a, b) => b.s - a.s || (a.letter < b.letter ? -1 : 1));
  const top = ranked[0];
  if (!top || top.s < PATTERN_MIN - EPS) return [];
  const close = ranked.filter((x) => top.s - x.s <= TIE_GAP + EPS);
  if (close.length === 1) return [top.letter];
  if (close.length === 2) return close.map((x) => x.letter).sort();
  return [];
}

/**
 * Result to code, e.g. "1213102-x" or "2334402-af". At Levels 3-4 the page shows no
 * pattern, so the code carries none either: a link never holds what the page hides.
 */
export function resultCode({ level, steps, pattern }) {
  const letters = !isSerious(level) && pattern && pattern.length ? [...pattern].sort().join('') : 'x';
  return `${level}${steps.join('')}-${letters}`;
}

/** Result to hash, e.g. "#r=1213102-x". */
export function encode(result) {
  return `#r=${resultCode(result)}`;
}

const CODE_RE = /^([0-4])([0-4]{6})-(x|[a-j]{1,2})$/;
const NAME_RE = /^[A-Za-z]{1,16}$/;
// Long enough for two codes and two 16-letter names plus some junk name to drop;
// anything longer is not a link this site made.
const MAX_HASH = 160;
export const RETURNED = 'returned';

/** A first name for a link: 1 to 16 ASCII letters, nothing else. */
export const isValidName = (name) => typeof name === 'string' && NAME_RE.test(name);

/** A valid name with its first letter capitalised, for display; anything else is null. */
export const displayName = (name) => (isValidName(name) ? name.charAt(0).toUpperCase() + name.slice(1) : null);

/**
 * Parse a result code. Returns { level, steps, patterns } or null.
 * Rejects anything the scorer could not have produced: bad shape, unsorted or
 * repeated pattern letters, or a pattern its own domain steps rule out.
 * At Levels 3-4 any pattern letters are ignored (patterns is always []).
 */
export function parseCode(code) {
  if (typeof code !== 'string') return null;
  const m = CODE_RE.exec(code);
  if (!m) return null;
  const level = Number(m[1]);
  const steps = [...m[2]].map(Number);
  if (isSerious(level)) return { level, steps, patterns: [] };
  const patterns = m[3] === 'x' ? [] : [...m[3]];
  if (patterns.length === 2 && !(patterns[0] < patterns[1])) return null;
  if (patterns.some((l) => !stepsAllowPattern(patternByLetter(l), steps))) return null;
  return { level, steps, patterns };
}

/** A valid code with any Level 3-4 pattern letters dropped; null when invalid. */
function cleanCode(code) {
  const c = parseCode(code);
  return c ? resultCode({ level: c.level, steps: c.steps, pattern: c.patterns }) : null;
}

const DAMAGED = Object.freeze({ kind: 'damaged', self: null, other: null });

/**
 * Parse a results-page hash (the shared link contract).
 *   #r=<code>|returned [&n=<name>] [&vs=<code>] [&vn=<name>]
 * Returns { kind: 'result'|'returned'|'damaged'|'empty', self, other }.
 *   self:  { level, steps, patterns, name } (level and steps are null for 'returned')
 *   other: { level, steps, patterns, name } or null when there is no vs.
 * Names are plain ASCII letters with the first letter capitalised; pages must still
 * render them with textContent. A bad, empty or over-long name is dropped (null), and
 * a vn without a vs is dropped, so the result itself still renders.
 */
export function parseResultHash(hash) {
  if (hash == null || hash === '' || hash === '#') return { kind: 'empty', self: null, other: null };
  if (typeof hash !== 'string' || hash.length > MAX_HASH || hash[0] !== '#') return DAMAGED;
  const fields = new Map();
  const parts = hash.slice(1).split('&');
  for (let i = 0; i < parts.length; i++) {
    const eq = parts[i].indexOf('=');
    if (eq < 1) return DAMAGED;
    const key = parts[i].slice(0, eq);
    const value = parts[i].slice(eq + 1);
    if (!['r', 'n', 'vs', 'vn'].includes(key) || fields.has(key)) return DAMAGED;
    if (i === 0 && key !== 'r') return DAMAGED;
    fields.set(key, value);
  }
  if (!fields.has('r')) return DAMAGED;

  const name = displayName(fields.get('n'));
  let self;
  let kind;
  if (fields.get('r') === RETURNED) {
    kind = 'returned';
    self = { level: null, steps: null, patterns: [], name };
  } else {
    const c = parseCode(fields.get('r'));
    if (!c) return DAMAGED;
    kind = 'result';
    self = { ...c, name };
  }

  let other = null;
  if (fields.has('vs')) {
    const o = parseCode(fields.get('vs'));
    if (!o) return DAMAGED;
    other = { ...o, name: displayName(fields.get('vn')) };
  }
  return { kind, self, other };
}

/**
 * Build a results-page hash. code: a result code or 'returned'. name, vn: optional
 * first names. vs: optional second result code (not 'returned'). Throws on bad input.
 * Level 3-4 codes lose any pattern letters (see resultCode).
 */
export function buildResultHash({ code, name = null, vs = null, vn = null } = {}) {
  if (code !== RETURNED) code = cleanCode(code);
  if (!code) throw new Error('Bad result code');
  if (vs != null && vs !== '') vs = cleanCode(vs) || vs;
  if (name != null && name !== '' && !isValidName(name)) throw new Error('Bad name');
  if (vs != null && vs !== '' && !parseCode(vs)) throw new Error('Bad comparison code');
  if (vn != null && vn !== '' && !isValidName(vn)) throw new Error('Bad comparison name');
  if (vn && !vs) throw new Error('A comparison name needs a comparison code');
  let h = `#r=${code}`;
  if (name) h += `&n=${name}`;
  if (vs) h += `&vs=${vs}`;
  if (vn) h += `&vn=${vn}`;
  return h;
}

/**
 * Compatibility: strictly parse a bare "#r=<code>" hash (no extra fields).
 * Returns { level, steps, pattern } or null. Pattern letters are kept at every level.
 */
export function decode(hash) {
  if (typeof hash !== 'string' || hash.length > 16 || !hash.startsWith('#r=')) return null;
  const c = parseCode(hash.slice(3));
  return c ? { level: c.level, steps: c.steps, pattern: c.patterns } : null;
}

export function patternByLetter(letter) {
  return PATTERNS.find((p) => p.letter === letter) || null;
}
