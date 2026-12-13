import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, ORDER, PATTERNS, DOMAINS, AREAS } from '../js/items.js';
import {
  keyed, levelFromMean, stepFromMean, score, pickPattern, encode, decode, bandWord, isComplete,
  bandLabel, shareLine, listWords, isSerious, isStraightLined, parseResultHash, buildResultHash,
  isValidName, resultCode, parseCode, STRAIGHT_LINE_MIN, isReturned, rawMeans, displayName,
} from '../js/scoring.js';

const BY_ID = new Map(ITEMS.map((it) => [it.id, it]));
const raw = (v) => Object.fromEntries(ITEMS.map((it) => [it.id, v]));
/** Build raw answers from desired keyed scores. */
const fromKeyed = (fn) => Object.fromEntries(ITEMS.map((it) => {
  const k = fn(it.id, it);
  return [it.id, it.r ? 6 - k : k];
}));
const base = Object.fromEntries('abcdefghij'.split('').map((l) => [l, 2]));

// ---------------------------------------------------------------- item bank

test('item bank shape', () => {
  assert.equal(ITEMS.length, 52);
  assert.deepEqual(ITEMS.map((i) => i.id), Array.from({ length: 52 }, (_, i) => i + 1));
  const reversed = ITEMS.filter((i) => i.r).map((i) => i.id);
  assert.deepEqual(reversed, [1, 4, 5, 7, 10, 12, 13, 16, 21, 27, 34, 40, 45, 52]);
  for (const a of AREAS) assert.equal(ITEMS.filter((i) => i.group === a.code).length, 4);
  for (const d of DOMAINS) assert.equal(ITEMS.filter((i) => i.group === d.code).length, 6);
  for (const g of [...AREAS, ...DOMAINS]) {
    assert.ok(ITEMS.some((i) => i.group === g.code && i.r), `${g.code} needs a reverse-keyed item`);
  }
  assert.deepEqual(PATTERNS.map((p) => p.letter).join(''), 'abcdefghij');
  const names = PATTERNS.map((p) => p.name);
  assert.deepEqual(names, [...names].sort());
});

test('domain items sit on the AMPD facets of their own domain', () => {
  const MAP = {
    NA: ['emotional lability', 'anxiousness', 'separation insecurity', 'submissiveness', 'hostility', 'perseveration', 'depressivity', 'suspiciousness'],
    DET: ['withdrawal', 'intimacy avoidance', 'anhedonia', 'restricted affectivity'],
    ANT: ['manipulativeness', 'deceitfulness', 'grandiosity', 'attention seeking', 'callousness'],
    DIS: ['irresponsibility', 'impulsivity', 'distractibility', 'risk taking'],
    COM: ['rigid perfectionism'],
    PSY: ['unusual beliefs', 'eccentricity', 'cognitive dysregulation', 'perceptual dysregulation'],
  };
  for (const it of ITEMS.filter((i) => i.id > 16)) {
    assert.ok(MAP[it.group].includes(it.facet), `item ${it.id} facet "${it.facet}" is not a ${it.group} facet`);
  }
  // No item is written for depressivity or anhedonia: nothing about low mood.
  assert.ok(!ITEMS.some((i) => ['depressivity', 'anhedonia'].includes(i.facet)));
});

test('item texts: no mood, self-harm or "you have" wording', () => {
  const banned = /suicid|self-harm|harm myself|kill myself|\bdie\b|depress|hopeless|worthless|\bsad\b|empty inside|\bnumb\b|\bcry|\bjoy\b|pleasure|you have/i;
  for (const it of ITEMS) {
    assert.doesNotMatch(it.text, banned, `item ${it.id}`);
    assert.ok(it.text.length <= 110, `item ${it.id} is too long for one pass on a phone`);
  }
});

test('pattern markers and keys point at real items', () => {
  for (const p of PATTERNS) {
    for (const m of p.markers) assert.ok(BY_ID.has(Math.abs(m)), `${p.name} marker ${m}`);
    for (const k of p.key) assert.ok(p.markers.includes(k), `${p.name} key ${k} must be a marker`);
    assert.ok(p.key.length >= 1);
  }
});

test('ORDER is a permutation with no neighbours sharing an area or domain', () => {
  assert.deepEqual([...ORDER].sort((a, b) => a - b), Array.from({ length: 52 }, (_, i) => i + 1));
  for (let i = 1; i < ORDER.length; i++) {
    const a = BY_ID.get(ORDER[i - 1]);
    const b = BY_ID.get(ORDER[i]);
    assert.notEqual(a.group, b.group, `positions ${i} and ${i + 1}`);
    assert.ok(!(a.id <= 16 && b.id <= 16), `two functioning items at ${i}`);
  }
});

// ---------------------------------------------------------------- returned forms

test('same-box rule: high or low raw means on both item sets return the form', () => {
  // Agree with everything, mixing 4 and 5: not straight-lined, but returned.
  const agree = Object.fromEntries(ITEMS.map((it, i) => [it.id, i % 2 ? 4 : 5]));
  assert.equal(isStraightLined(agree), false);
  assert.equal(isReturned(agree), true);
  assert.equal(score(agree).returned, true);
  // Disagree with everything, mixing 1 and 2.
  const disagree = Object.fromEntries(ITEMS.map((it, i) => [it.id, i % 2 ? 1 : 2]));
  assert.equal(isReturned(disagree), true);
  // All Neutral: straight-lined, returned.
  assert.equal(isReturned(raw(3)), true);
  // Keyed-consistent extremes are honest answering: not returned.
  assert.equal(isReturned(fromKeyed(() => 5)), false);
  assert.equal(isReturned(fromKeyed(() => 1)), false);
  assert.equal(isReturned(fromKeyed(() => 4)), false);
  // Edges: exactly 4.0 on both sets is returned, just under on one is not.
  const at = (f, r) => Object.fromEntries(ITEMS.map((it) => [it.id, it.r ? r : f]));
  assert.deepEqual(rawMeans(at(4, 4)), { forward: 4, reverse: 4 });
  assert.equal(isReturned(at(4, 4)), true);
  // Forward items alternate 5/3 (mean exactly 4), so the straight-line rule stays out of it.
  const mixed = (rev) => Object.fromEntries(ITEMS.map((it, i) => [it.id, it.r ? rev : (i % 2 ? 5 : 3)]));
  const edge = mixed(4);
  assert.equal(isStraightLined(edge), false);
  assert.equal(rawMeans(edge).forward, 4);
  assert.equal(isReturned(edge), true);
  const nearly = mixed(4);
  nearly[1] = 3; // reverse mean drops just under 4
  assert.ok(rawMeans(nearly).reverse < 4);
  assert.equal(isReturned(nearly), false);
  assert.equal(isReturned(at(2, 2)), true);
  assert.equal(isReturned(at(2, 3)), false);
});

test('a random 4-or-5 masher is always returned', () => {
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 500; n++) {
    const a = Object.fromEntries(ITEMS.map((it) => [it.id, rnd() < 0.5 ? 4 : 5]));
    assert.equal(isReturned(a), true);
  }
});

// ---------------------------------------------------------------- basics

test('reverse keying', () => {
  assert.equal(keyed(1, 1), 5);
  assert.equal(keyed(1, 5), 1);
  assert.equal(keyed(1, 3), 3);
  assert.equal(keyed(2, 1), 1);
  assert.equal(keyed(21, 2), 4);
  assert.equal(keyed(52, 4), 2);
  assert.throws(() => keyed(2, 0));
  assert.throws(() => keyed(2, 6));
  assert.throws(() => keyed(99, 3));
});

test('all-1s scores but is straight-lined', () => {
  const r = score(raw(1));
  assert.equal(r.functioningMean, 3); // 8 of 16 functioning items are reversed
  assert.equal(r.level, 1);
  assert.deepEqual(r.steps, [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(r.pattern, []);
  assert.equal(r.straightLined, true);
  assert.equal(encode(r), '#r=1000000-x');
});

test('all-5s is straight-lined', () => {
  const r = score(raw(5));
  assert.equal(r.level, 1);
  assert.deepEqual(r.steps, [4, 4, 4, 4, 4, 4]);
  assert.equal(r.straightLined, true);
  assert.equal(isStraightLined(raw(5)), true);
});

test('all-3s (neutral) gives level 1, no pattern, straight-lined', () => {
  const r = score(raw(3));
  assert.equal(r.level, 1);
  assert.deepEqual(r.steps, [2, 2, 2, 2, 2, 2]);
  assert.deepEqual(r.pattern, []);
  assert.equal(r.straightLined, true);
  assert.equal(encode(r), '#r=1222222-x');
  assert.equal(bandWord(2), 'seasoned');
});

test('straight-line rule: 46 of one raw answer, not 45', () => {
  assert.equal(STRAIGHT_LINE_MIN, 46);
  const make = (n) => Object.fromEntries(ITEMS.map((it, i) => [it.id, i < n ? 4 : (i % 2 ? 1 : 2)]));
  assert.equal(isStraightLined(make(46)), true);
  assert.equal(isStraightLined(make(45)), false);
  assert.equal(isStraightLined(make(52)), true);
  // It counts raw answers, not keyed ones: alternating 1/5 is not straight-lined.
  assert.equal(isStraightLined(Object.fromEntries(ITEMS.map((it, i) => [it.id, i % 2 ? 1 : 5]))), false);
  // Keyed-consistent answering (agree with everything bad) is NOT straight-lined.
  assert.equal(isStraightLined(fromKeyed(() => 5)), false);
});

test('lowest and highest keyed answers', () => {
  const lo = score(fromKeyed(() => 1));
  assert.equal(lo.level, 0);
  assert.deepEqual(lo.steps, [0, 0, 0, 0, 0, 0]);
  const hi = score(fromKeyed(() => 5));
  assert.equal(hi.level, 4);
  assert.deepEqual(hi.steps, [4, 4, 4, 4, 4, 4]);
  // Everything at 5: many patterns score 5, so three or more are within 0.15: none.
  assert.deepEqual(hi.pattern, []);
});

test('level threshold edges', () => {
  assert.equal(levelFromMean(1), 0);
  assert.equal(levelFromMean(2.3999), 0);
  assert.equal(levelFromMean(2.4), 1);
  assert.equal(levelFromMean(3.0999), 1);
  assert.equal(levelFromMean(3.1), 2);
  assert.equal(levelFromMean(3.6999), 2);
  assert.equal(levelFromMean(3.7), 3);
  assert.equal(levelFromMean(4.2999), 3);
  assert.equal(levelFromMean(4.3), 4);
  assert.equal(levelFromMean(5), 4);
});

test('domain step edges and band words', () => {
  assert.equal(stepFromMean(1.7999), 0);
  assert.equal(stepFromMean(1.8), 1);
  assert.equal(stepFromMean(2.5999), 1);
  assert.equal(stepFromMean(2.6), 2);
  assert.equal(stepFromMean(3.3999), 2);
  assert.equal(stepFromMean(3.4), 3);
  assert.equal(stepFromMean(4.1999), 3);
  assert.equal(stepFromMean(4.2), 4);
  assert.deepEqual([0, 1, 2, 3, 4].map(bandWord), ['a pinch', 'a pinch', 'seasoned', 'spicy', 'spicy']);
});

test('real answers hit the level cuts on the right side', () => {
  const withSum = (sum) => {
    const vals = Array(16).fill(1);
    let left = sum - 16;
    for (let i = 0; i < 16 && left > 0; i++) { const add = Math.min(4, left); vals[i] += add; left -= add; }
    return score(fromKeyed((id) => (id <= 16 ? vals[id - 1] : 3)));
  };
  assert.equal(withSum(38).level, 0);
  assert.equal(withSum(39).level, 1);
  assert.equal(withSum(49).level, 1); // 3.0625
  assert.equal(withSum(50).level, 2); // 3.125
  assert.equal(withSum(59).level, 2); // 3.6875
  assert.equal(withSum(60).level, 3); // 3.75
  assert.equal(withSum(68).level, 3); // 4.25
  assert.equal(withSum(69).level, 4); // 4.3125
});

// ---------------------------------------------------------------- patterns

test('single pattern: Compulsivity high gives obsessive-compulsive', () => {
  const r = score(fromKeyed((id, it) => (it.group === 'COM' ? 5 : 3)));
  assert.equal(r.steps[4], 4);
  assert.deepEqual(r.pattern, ['g']);
  assert.match(encode(r), /-g$/);
});

test('antisocial wins alone; adding a grandiose streak (item 9) ties it with narcissistic', () => {
  const ad = (id, it) => (it.group === 'ANT' || it.group === 'DIS' ? 5 : 3);
  assert.deepEqual(score(fromKeyed(ad)).pattern, ['a']);
  const r = score(fromKeyed((id, it) => (id === 9 ? 5 : ad(id, it))));
  assert.equal(r.patternScores.a, 5);
  assert.equal(r.patternScores.f, 5);
  assert.deepEqual(r.pattern, ['a', 'f']);
  assert.match(encode(r), /-af$/);
});

test('key gate: a spicy domain without the key items names nothing', () => {
  // Psychoticism spicy from items 50-52 only; schizotypal key items 47, 48, 51 not endorsed.
  const r = score(fromKeyed((id) => (id === 50 || id === 52 ? 5 : id === 49 ? 5 : 3)));
  assert.equal(r.steps[5], 3);
  assert.equal(r.keyMins.j, 3);
  assert.deepEqual(r.pattern, []);
});

test('paranoid needs suspiciousness and a short fuse; dependent needs submissiveness and clinginess', () => {
  const na = (over = {}) => fromKeyed((id, it) => (id in over ? over[id] : it.group === 'NA' ? 5 : 3));
  assert.deepEqual(score(na()).pattern, ['h']);
  // Not suspicious: paranoid is out, dependent is next.
  assert.deepEqual(score(na({ 22: 3 })).pattern, ['d']);
  // A plain worrier (high Negative Affectivity, but not suspicious or submissive): no pattern.
  const worrier = score(na({ 22: 3, 20: 3 }));
  assert.equal(worrier.steps[0], 4);
  assert.deepEqual(worrier.pattern, []);
});

test('borderline can win', () => {
  const r = score(fromKeyed((id, it) => (it.group === 'NA' || it.group === 'DIS' || id === 14 || id === 2 ? 5 : 3)));
  assert.deepEqual(r.pattern, ['c']);
});

test('histrionic can win', () => {
  const r = score(fromKeyed((id) => ([30, 34, 17, 2].includes(id) ? 5 : 3)));
  assert.equal(r.steps[2], 3); // Antagonism spicy
  assert.deepEqual(r.pattern, ['e']);
});

test('schizoid is not the default for introverts', () => {
  const introvert = score(fromKeyed((id) => ([23, 25, 27, 28].includes(id) ? 5 : 3)));
  assert.equal(introvert.steps[1], 4); // Detachment spicy
  assert.deepEqual(introvert.pattern, []);
  const aloof = score(fromKeyed((id) => ([23, 24, 25, 26, 27, 28].includes(id) ? 5 : 3)));
  assert.deepEqual(aloof.pattern, ['i']);
});

test('pickPattern: threshold, two-way tie and three-way "none"', () => {
  assert.deepEqual(pickPattern([2, 2, 2, 2, 2, 2], { ...base, a: 5 }), []);
  assert.deepEqual(pickPattern([2, 2, 2, 2, 2, 3], { ...base, j: 3.5 }), ['j']);
  assert.deepEqual(pickPattern([2, 2, 2, 2, 2, 3], { ...base, j: 3.49 }), []);
  assert.deepEqual(pickPattern([3, 2, 2, 2, 2, 2], { ...base, c: 4, h: 3.85 }), ['c', 'h']);
  assert.deepEqual(pickPattern([3, 2, 2, 2, 2, 2], { ...base, c: 4, h: 3.84 }), ['c']);
  assert.deepEqual(pickPattern([3, 2, 2, 2, 2, 2], { ...base, c: 4, h: 3.9, d: 3.86 }), []);
  assert.deepEqual(pickPattern([3, 2, 2, 2, 2, 2], { ...base, c: 4, h: 3.9, d: 3.84 }), ['c', 'h']);
  // j needs a spicy Psychoticism; with only Negative Affectivity spicy, b wins alone.
  assert.deepEqual(pickPattern([3, 2, 2, 2, 2, 2], { ...base, j: 4, b: 3.9 }), ['b']);
  assert.deepEqual(pickPattern([3, 2, 2, 2, 2, 3], { ...base, j: 4, b: 3.9 }), ['b', 'j']);
  // Key gate: given key minimums, a pattern below 4 is skipped.
  const keys = { ...base, c: 4, h: 3 };
  assert.deepEqual(pickPattern([3, 2, 2, 2, 2, 2], { ...base, c: 4, h: 3.9 }, keys), ['c']);
});

test('pattern needs one of its own domains spicy', () => {
  assert.deepEqual(pickPattern([2, 2, 2, 2, 2, 3], { ...base, b: 4.5, j: 3.6 }), ['j']);
  assert.deepEqual(pickPattern([2, 2, 2, 2, 2, 3], { ...base, b: 4.5 }), []);
});

test('incomplete answers are refused', () => {
  const a = raw(3);
  delete a[52];
  assert.equal(isComplete(a), false);
  assert.throws(() => score(a));
  assert.throws(() => score({ ...raw(3), 7: 6 }));
});

// ---------------------------------------------------------------- links

test('encode drops pattern letters at Levels 3-4 only', () => {
  assert.equal(encode({ level: 3, steps: [4, 4, 4, 4, 4, 4], pattern: ['f', 'a'] }), '#r=3444444-x');
  assert.equal(encode({ level: 4, steps: [4, 4, 4, 4, 4, 4], pattern: ['g'] }), '#r=4444444-x');
  assert.equal(encode({ level: 2, steps: [4, 4, 4, 4, 4, 4], pattern: ['f', 'a'] }), '#r=2444444-af');
  assert.equal(resultCode({ level: 0, steps: [0, 1, 2, 3, 4, 0], pattern: [] }), '0012340-x');
  assert.equal(isSerious(2), false);
  assert.equal(isSerious(3), true);
});

test('encode/decode and build/parse round trip over random answer sets', () => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 2000; n++) {
    const bias = 1 + rnd() * 4;
    const a = Object.fromEntries(ITEMS.map((it) => [it.id, Math.max(1, Math.min(5, Math.round(bias + (rnd() - 0.5) * 3)))]));
    const r = score(a);
    const h = encode(r);
    const d = decode(h);
    assert.ok(d, `decode failed for ${h}`);
    const shown = isSerious(r.level) ? [] : r.pattern;
    assert.deepEqual(d, { level: r.level, steps: r.steps, pattern: shown });
    assert.equal(encode(d), h);
    const p = parseResultHash(buildResultHash({ code: resultCode(r), name: 'Sam' }));
    assert.equal(p.kind, 'result');
    assert.deepEqual(p.self, { level: r.level, steps: r.steps, patterns: shown, name: 'Sam' });
  }
  assert.deepEqual(decode('#r=1213102-x'), { level: 1, steps: [2, 1, 3, 1, 0, 2], pattern: [] });
  assert.deepEqual(decode('#r=2334402-af'), { level: 2, steps: [3, 3, 4, 4, 0, 2], pattern: ['a', 'f'] });
  // Old Level 3-4 links with letters still open; the letters are ignored.
  assert.deepEqual(decode('#r=4334402-af'), { level: 4, steps: [3, 3, 4, 4, 0, 2], pattern: [] });
  assert.deepEqual(decode('#r=3000000-g'), { level: 3, steps: [0, 0, 0, 0, 0, 0], pattern: [] });
  assert.equal(decode('#r=returned'), null);
});

test('decode rejects bad hashes', () => {
  const bad = [
    '', '#', '#r=', 'r=1213102-x', '#r=1213102', '#r=1213102-', '#r=5213102-x', '#r=1213105-x',
    '#r=121310-x', '#r=12131020-x', '#r=1213102-k', '#r=1213102-X', '#R=1213102-x', '#r=1213102-abc',
    '#r=1213102-aa', '#r=1213102-fa', '#r=1222222-a', '#r=1300000-j', '#r=2000004-g', ' #r=1213102-x', '#r=1213102-x ', '#r=1213102-x&e=1',
    '#r=1213102-x\n', '#r=<img src=x onerror=alert(1)>', '#r=١213102-x', null, undefined, 42, {},
  ];
  for (const h of bad) assert.equal(decode(h), null, `should reject ${JSON.stringify(h)}`);
});

test('parseResultHash: empty, result, returned, names and comparisons', () => {
  for (const h of ['', '#', null, undefined]) assert.equal(parseResultHash(h).kind, 'empty');
  assert.deepEqual(parseResultHash('#r=1213102-x'), {
    kind: 'result', self: { level: 1, steps: [2, 1, 3, 1, 0, 2], patterns: [], name: null }, other: null,
  });
  assert.deepEqual(parseResultHash('#r=4334402-af&n=Sam').self, { level: 4, steps: [3, 3, 4, 4, 0, 2], patterns: [], name: 'Sam' });
  assert.deepEqual(parseResultHash('#r=1213102-x&vs=4334402-af').other.patterns, []);
  assert.deepEqual(parseResultHash('#r=returned'), { kind: 'returned', self: { level: null, steps: null, patterns: [], name: null }, other: null });
  assert.equal(parseResultHash('#r=returned&n=Jo').self.name, 'Jo');
  const vs = parseResultHash('#r=1213102-x&n=Sam&vs=2334402-af&vn=Ana');
  assert.equal(vs.kind, 'result');
  assert.deepEqual(vs.other, { level: 2, steps: [3, 3, 4, 4, 0, 2], patterns: ['a', 'f'], name: 'Ana' });
  assert.deepEqual(parseResultHash('#r=1213102-x&vs=0000000-x').other, { level: 0, steps: [0, 0, 0, 0, 0, 0], patterns: [], name: null });
  assert.equal(parseResultHash('#r=returned&vs=0000000-x').kind, 'returned');
});

test('parseResultHash: anything else is damaged', () => {
  const damaged = [
    'r=1213102-x', '#r=1213102-x&e=1', '#r=1213102-x&n=A&n=B', '#r=1213102-x&vs=returned',
    '#n=Sam&r=1213102-x', '#n=Sam', '#r=1213102-x&', '#r=1213102-x&=x',
    '#r=1222222-a', '#r=1213102-x&vs=1222222-a', '#r=1213102-x&vs=9999999-x', `#r=1213102-x&n=${'A'.repeat(16)}&vs=1213102-x&vn=${'B'.repeat(16)}&x=${'C'.repeat(20)}`,
    '#r=RETURNED', '#r=returned-x', '#r=1213102-x&N=Sam', 42, {}, '#r=1213102-x&n=Sam&n=Sam',
  ];
  for (const h of damaged) assert.equal(parseResultHash(h).kind, 'damaged', `should be damaged: ${JSON.stringify(h)}`);
  assert.equal(parseResultHash(`#r=1213102-x&n=${'A'.repeat(160)}`).kind, 'damaged');
});

test('parseResultHash: a bad name is dropped and the result still renders', () => {
  for (const n of ['Sam1', 'S%20am', 'Abcdefghijklmnopq', '<b>', 'Zo%C3%AB', '', 'A'.repeat(80)]) {
    const p = parseResultHash(`#r=1213102-x&n=${n}`);
    assert.equal(p.kind, 'result', n);
    assert.equal(p.self.name, null, n);
  }
  const lone = parseResultHash('#r=1213102-x&vn=Ana');
  assert.equal(lone.kind, 'result');
  assert.equal(lone.other, null);
  const badVn = parseResultHash('#r=1213102-x&n=Sam&vs=0000000-x&vn=An4');
  assert.equal(badVn.self.name, 'Sam');
  assert.equal(badVn.other.name, null);
  assert.equal(parseResultHash('#r=returned&n=Abcdefghijklmnopq').kind, 'returned');
});

test('names display with a capital first letter', () => {
  assert.equal(displayName('sam'), 'Sam');
  assert.equal(displayName('mACKENZIE'), 'MACKENZIE');
  assert.equal(displayName('Sam!'), null);
  assert.equal(parseResultHash('#r=1213102-x&n=jo&vs=0000000-x&vn=ana').self.name, 'Jo');
  assert.equal(parseResultHash('#r=1213102-x&n=jo&vs=0000000-x&vn=ana').other.name, 'Ana');
});

test('buildResultHash: builds the contract and refuses bad input', () => {
  assert.equal(buildResultHash({ code: '1213102-x' }), '#r=1213102-x');
  assert.equal(buildResultHash({ code: 'returned', name: 'Jo' }), '#r=returned&n=Jo');
  assert.equal(buildResultHash({ code: '1213102-x', name: 'Sam', vs: '2334402-af', vn: 'Ana' }), '#r=1213102-x&n=Sam&vs=2334402-af&vn=Ana');
  assert.equal(buildResultHash({ code: '1213102-x', name: '', vs: '', vn: '' }), '#r=1213102-x');
  // Level 3-4 codes lose their letters on the way into a link.
  assert.equal(buildResultHash({ code: '3444444-af', vs: '4000044-g' }), '#r=3444444-x&vs=4000044-x');
  assert.equal(buildResultHash({ code: '2444444-af' }), '#r=2444444-af');
  for (const bad of [
    {}, { code: 'x' }, { code: '1222222-a' }, { code: '1213102-x', name: 'Sam!' }, { code: '1213102-x', name: 'A'.repeat(17) },
    { code: '1213102-x', vs: 'returned' }, { code: '1213102-x', vn: 'Ana' }, { code: '1213102-x', vs: '1213102-x', vn: 'Zoë' },
  ]) assert.throws(() => buildResultHash(bad), `should refuse ${JSON.stringify(bad)}`);
  assert.equal(isValidName('Ana'), true);
  assert.equal(isValidName(''), false);
  assert.equal(isValidName('Mary-Jane'), false);
  assert.equal(parseCode('1213102-x').level, 1);
  assert.equal(parseCode('returned'), null);
});

// ---------------------------------------------------------------- words

test('share line: spicy, fallback and serious', () => {
  assert.equal(shareLine({ level: 1, steps: [0, 0, 3, 0, 0, 0] }), 'Level 1 with spicy Antagonism');
  assert.equal(shareLine({ level: 2, steps: [3, 0, 4, 0, 0, 3] }), 'Level 2 with spicy Negative Affectivity, Antagonism and Psychoticism');
  assert.equal(shareLine({ level: 0, steps: [2, 2, 2, 1, 0, 2] }), 'Level 0, nothing spicy to report');
  for (const level of [3, 4]) {
    const line = shareLine({ level, steps: [4, 4, 4, 4, 4, 4] });
    assert.equal(line, `Level ${level} of 4 on a joke quiz. Not a diagnosis.`);
    assert.doesNotMatch(line, /spicy|seasoned|pinch|Antagonism/);
  }
  for (let level = 0; level <= 4; level++) {
    assert.doesNotMatch(shareLine({ level, steps: [0, 1, 2, 2, 1, 0] }), /mild|seasoned/);
  }
});

test('band labels and list words', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map((s) => bandLabel(s)), ['a pinch', 'a pinch', 'seasoned', 'spicy', 'spicy']);
  assert.deepEqual([0, 1, 2, 3, 4].map((s) => bandLabel(s, true)), ['lower', 'lower', 'middle', 'higher', 'higher']);
  assert.equal(listWords([]), '');
  assert.equal(listWords(['A']), 'A');
  assert.equal(listWords(['A', 'B']), 'A and B');
  assert.equal(listWords(['A', 'B', 'C']), 'A, B and C');
});
