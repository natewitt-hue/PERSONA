// Throwaway simulation of the pattern rules. NOT loaded by the site and NOT part of
// `node --test`. Run: node tests/sim.mjs
// Every respondent here is made up. The response models are guesses, not data.
import { ITEMS, PATTERNS, DOMAINS } from '../js/items.js';
import { score, isReturned, stepsAllowPattern, KEY_MIN } from '../js/scoring.js';

const VERBOSE = process.argv.includes('-v');
// Archetypes sit on the "typical" base with the same spreads; only the boosts differ.
const ARCH_BASE = { center: 2.3, spread: 0.5 };
const DOMAIN_LIFT = 0.7;

let seed = 12345;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gauss = () => {
  const u = Math.max(rnd(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd());
};
const clamp = (x) => Math.max(1, Math.min(5, Math.round(x)));
const FACETS = [...new Set(ITEMS.map((it) => it.facet))];

/**
 * Latent-trait respondent. center: typical keyed answer. spread: person-level spread.
 * boost: facet -> extra keyed propensity. Acquiescence adds to the raw answer.
 */
function respondent({ center = 2.3, spread = 0.5, boost = {}, groupBoost = {}, noise = 0.8 } = {}) {
  const g = gauss() * spread * 0.7;
  const groupLat = {};
  const facetLat = {};
  for (const it of ITEMS) {
    if (!(it.group in groupLat)) groupLat[it.group] = gauss() * spread * 0.6 + (groupBoost[it.group] || 0);
    if (!(it.facet in facetLat)) facetLat[it.facet] = gauss() * spread * 0.5 + (boost[it.facet] || 0);
  }
  const acq = gauss() * 0.25;
  const a = {};
  for (const it of ITEMS) {
    const x = center + g + groupLat[it.group] + facetLat[it.facet] + gauss() * noise;
    a[it.id] = clamp((it.r ? 6 - x : x) + acq);
  }
  return a;
}

// Mashers: tick 4 or 5 (or 1 or 2) at random all the way down, ignoring the wording.
const masher = (lo) => () => Object.fromEntries(ITEMS.map((it) => [it.id, lo + Math.floor(rnd() * 2)]));
const uniform = () => Object.fromEntries(ITEMS.map((it) => [it.id, 1 + Math.floor(rnd() * 5)]));

// Archetypes raise AMPD facets (plus the functioning facets that go with them).
// They are written from the trait descriptions, not from the marker lists.
const B = 1.7;
const ARCH = {
  a: { manipulativeness: B, deceitfulness: B, callousness: B, irresponsibility: B, impulsivity: 1, 'risk taking': B, empathy: 1 },
  b: { withdrawal: B, anxiousness: B, 'self-esteem': B, 'intimacy avoidance': 0.8, intimacy: 0.8 },
  c: { 'emotional lability': B, 'separation insecurity': B, hostility: 1.2, impulsivity: B, 'risk taking': 1, identity: B, intimacy: B, anxiousness: 0.8 },
  d: { submissiveness: B, 'separation insecurity': B, anxiousness: 1.2, 'self-direction': 1 },
  e: { 'attention seeking': B, 'emotional lability': B, identity: 1.2, impulsivity: 0.6 },
  f: { grandiosity: B, 'attention seeking': 1.2, empathy: B, manipulativeness: 0.8 },
  g: { 'rigid perfectionism': B, 'restricted affectivity': 0.8 },
  h: { suspiciousness: B, hostility: B, intimacy: 1.2 },
  i: { withdrawal: B, 'intimacy avoidance': B, 'restricted affectivity': B, 'self-esteem': -1 },
  j: { 'unusual beliefs': B, eccentricity: B, 'perceptual dysregulation': B, 'cognitive dysregulation': B, suspiciousness: 1, withdrawal: 0.8 },
};

/** Why the own pattern was not named alone (for tuning). */
function why(r, p) {
  if (r.pattern.length === 1 && r.pattern[0] === p.letter) return 'won';
  if (!stepsAllowPattern(p, r.steps)) return 'steps';
  if (r.keyMins[p.letter] < KEY_MIN) return 'key';
  if (r.patternScores[p.letter] < 3.5) return 'score';
  if (r.pattern.includes(p.letter)) return 'tie';
  return r.pattern.length ? 'beaten' : 'crowd';
}

function run(label, make, n, own = null) {
  const reasons = {};
  const named = Object.fromEntries(PATTERNS.map((p) => [p.letter, 0]));
  let any = 0; let tie = 0; let spicy = 0; let low = 0; let returned = 0;
  const alone = Object.fromEntries(PATTERNS.map((p) => [p.letter, 0]));
  const levels = [0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    const ans = make();
    if (isReturned(ans)) { returned++; continue; }
    const r = score(ans);
    levels[r.level]++;
    if (own) { const w = why(r, own); reasons[w] = (reasons[w] || 0) + 1; }
    if (r.pattern.length) any++;
    if (r.pattern.length === 2) tie++;
    for (const l of r.pattern) named[l]++;
    if (r.pattern.length === 1) alone[r.pattern[0]]++;
    if (r.steps.some((s) => s >= 3)) spicy++;
    if (r.steps.some((s) => s === 0)) low++;
  }
  const pct = (x) => `${((100 * x) / n).toFixed(1)}%`;
  return { label, n, named, alone, any, tie, spicy, low, returned, levels, pct, reasons };
}

const N = Number(process.argv[2]) || 4000;
const out = [];
for (const [label, make] of [
  ['uniform random', uniform],
  ['random 4-or-5 masher', masher(4)],
  ['random 1-or-2 masher', masher(1)],
  ['typical (centre 2.3)', () => respondent()],
  ['wider (centre 2.6, more spread)', () => respondent({ center: 2.6, spread: 0.75 })],
]) {
  const r = run(label, make, N);
  out.push(`\n## ${label} (n=${N})`);
  out.push(`any pattern ${r.pct(r.any)}, ties ${r.pct(r.tie)}, >=1 spicy domain ${r.pct(r.spicy)}, >=1 step-0 domain ${r.pct(r.low)}, returned ${r.pct(r.returned)}`);
  out.push(`levels 0-4: ${r.levels.map(r.pct).join(' / ')}`);
  out.push(`named per pattern: ${PATTERNS.map((p) => `${p.letter} ${r.pct(r.named[p.letter])}`).join(', ')}`);
}
out.push(`\n## archetypes (n=${N} each): share where the own pattern wins alone; top competitor`);
for (const p of PATTERNS) {
  // "Shaped like it": its own domains a bit raised overall, its defining facets raised more.
  const groupBoost = Object.fromEntries(p.domains.map((c) => [c, DOMAIN_LIFT]));
  const r = run(p.name, () => respondent({ ...ARCH_BASE, boost: ARCH[p.letter], groupBoost }), N, p);
  const others = Object.entries(r.named).filter(([l]) => l !== p.letter).sort((x, y) => y[1] - x[1]);
  out.push(`${p.letter} ${p.name}: alone ${r.pct(r.alone[p.letter])}, named at all ${r.pct(r.named[p.letter])}, none ${r.pct(r.n - r.any - r.returned)}, next ${others[0][0]} ${r.pct(others[0][1])}, returned ${r.pct(r.returned)}`);
  if (VERBOSE) out.push(`   misses: ${Object.entries(r.reasons).filter(([k]) => k !== 'won').map(([k, v]) => `${k} ${r.pct(v)}`).join(', ')}`);
}
// Look-alikes that should NOT be named: plain introverts, worriers, the spiritual.
out.push(`\n## look-alikes (n=${N} each): share named with the pattern they could be mistaken for`);
for (const [label, letter, boost, groupBoost] of [
  ['introvert (withdrawal only)', 'i', { withdrawal: B }, { DET: DOMAIN_LIFT }],
  ['worrier (anxiousness, lability)', 'd', { anxiousness: B, 'emotional lability': 1 }, { NA: DOMAIN_LIFT }],
  ['worrier, checked for paranoid', 'h', { anxiousness: B, 'emotional lability': 1 }, { NA: DOMAIN_LIFT }],
  ['spiritual (unusual beliefs only)', 'j', { 'unusual beliefs': B }, { PSY: 0.3 }],
]) {
  const r = run(label, () => respondent({ ...ARCH_BASE, boost, groupBoost }), N);
  out.push(`${label}: ${letter} named ${r.pct(r.named[letter])}, any pattern ${r.pct(r.any)}, returned ${r.pct(r.returned)}`);
}
console.log(out.join('\n'));
void DOMAINS;
