import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, ORDER, PATTERNS, DOMAINS } from '../js/items.js';
import {
  keyed, levelFromMean, stepFromMean, score, pickPattern, encode, decode, bandWord, isComplete,
  bandLabel, shareLine, listWords, isSerious,
} from '../js/scoring.js';

const BY_ID = new Map(ITEMS.map((it) => [it.id, it]));
const raw = (v) => Object.fromEntries(ITEMS.map((it) => [it.id, v]));
/** Build raw answers from desired keyed scores. */
const fromKeyed = (fn) => Object.fromEntries(ITEMS.map((it) => {
  const k = fn(it.id, it);
  return [it.id, it.r ? 6 - k : k];
}));

test('item bank shape', () => {
  assert.equal(ITEMS.length, 52);
  assert.deepEqual(ITEMS.map((i) => i.id), Array.from({ length: 52 }, (_, i) => i + 1));
  const reversed = ITEMS.filter((i) => i.r).map((i) => i.id);
  assert.deepEqual(reversed, [1, 4, 5, 7, 10, 12, 13, 16, 21, 27, 34, 40, 45, 52]);
  for (const d of DOMAINS) assert.equal(ITEMS.filter((i) => i.group === d.code).length, 6);
  assert.deepEqual(PATTERNS.map((p) => p.letter).join(''), 'abcdefghij');
  const names = PATTERNS.map((p) => p.name);
  assert.deepEqual(names, [...names].sort());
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

test('all-1s', () => {
  const r = score(raw(1));
  assert.equal(r.functioningMean, 3); // 8 of 16 functioning items are reversed
  assert.equal(r.level, 1);
  assert.deepEqual(r.steps, [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(r.pattern, []);
  assert.equal(encode(r), '#r=1000000-x');
});

test('all-5s', () => {
  const r = score(raw(5));
  assert.equal(r.level, 1);
  assert.deepEqual(r.steps, [4, 4, 4, 4, 4, 4]);
  assert.equal(r.pattern.length, 2); // many patterns tie at the top
  assert.ok(decode(encode(r)));
});

test('all-3s (neutral) gives level 1 and no pattern', () => {
  const r = score(raw(3));
  assert.equal(r.level, 1);
  assert.deepEqual(r.steps, [2, 2, 2, 2, 2, 2]);
  assert.deepEqual(r.pattern, []);
  assert.equal(encode(r), '#r=1222222-x');
  assert.equal(bandWord(2), 'seasoned');
});

test('lowest and highest keyed answers', () => {
  const lo = score(fromKeyed(() => 1));
  assert.equal(lo.level, 0);
  assert.deepEqual(lo.steps, [0, 0, 0, 0, 0, 0]);
  const hi = score(fromKeyed(() => 5));
  assert.equal(hi.level, 4);
  assert.deepEqual(hi.steps, [4, 4, 4, 4, 4, 4]);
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
  // 16 functioning items, keyed sum 38 -> 2.375 (level 0); 39 -> 2.4375 (level 1)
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

test('single pattern: Compulsivity high gives obsessive-compulsive', () => {
  const r = score(fromKeyed((id, it) => (it.group === 'COM' ? 5 : 3)));
  assert.equal(r.steps[4], 4);
  assert.deepEqual(r.pattern, ['g']);
  assert.match(encode(r), /-g$/);
});

test('tie: Antagonism and Disinhibition high ties antisocial and narcissistic', () => {
  const r = score(fromKeyed((id, it) => (it.group === 'ANT' || it.group === 'DIS' ? 5 : 3)));
  assert.equal(r.patternScores.a, 5);
  assert.equal(r.patternScores.f, 5);
  assert.deepEqual(r.pattern, ['a', 'f']);
  assert.match(encode(r), /-af$/);
});

test('none: a spicy domain but a weak top match', () => {
  const r = score(fromKeyed((id) => (id === 50 || id === 51 || id === 52 ? 5 : id === 22 ? 2 : 3)));
  assert.equal(r.steps[5], 3); // Psychoticism mean 4.0 -> spicy
  assert.ok(r.patternScores.j < 3.5);
  assert.deepEqual(r.pattern, []);
});

test('pattern threshold: top score of exactly 3.5 is shown', () => {
  const r = score(fromKeyed((id) => (id === 50 || id === 51 || id === 52 ? 5 : 3)));
  assert.equal(r.patternScores.j, 3.5);
  assert.deepEqual(r.pattern, ['j']);
});

test('pickPattern: no spicy domain means none, tie gap edge is 0.15', () => {
  const base = Object.fromEntries('abcdefghij'.split('').map((l) => [l, 2]));
  assert.deepEqual(pickPattern([2, 2, 2, 2, 2, 2], { ...base, a: 5 }), []);
  assert.deepEqual(pickPattern([3, 2, 2, 2, 2, 2], { ...base, c: 4, h: 3.85 }), ['c', 'h']);
  assert.deepEqual(pickPattern([3, 2, 2, 2, 2, 2], { ...base, c: 4, h: 3.84 }), ['c']);
  // j (schizotypal) needs a spicy Psychoticism; with only Negative Affectivity spicy, b wins alone.
  assert.deepEqual(pickPattern([3, 2, 2, 2, 2, 2], { ...base, j: 4, b: 3.9 }), ['b']);
  assert.deepEqual(pickPattern([3, 2, 2, 2, 2, 3], { ...base, j: 4, b: 3.9 }), ['b', 'j']);
  assert.deepEqual(pickPattern([3, 2, 2, 2, 2, 2], { ...base, j: 3.49 }), []);
});

test('incomplete answers are refused', () => {
  const a = raw(3);
  delete a[52];
  assert.equal(isComplete(a), false);
  assert.throws(() => score(a));
  assert.throws(() => score({ ...raw(3), 7: 6 }));
});

test('encode/decode round trip over random answer sets', () => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 2000; n++) {
    const bias = 1 + rnd() * 4;
    const a = Object.fromEntries(ITEMS.map((it) => [it.id, Math.max(1, Math.min(5, Math.round(bias + (rnd() - 0.5) * 3)))]));
    const r = score(a);
    const h = encode(r);
    const d = decode(h);
    assert.ok(d, `decode failed for ${h}`);
    assert.deepEqual(d, { level: r.level, steps: r.steps, pattern: r.pattern });
    assert.equal(encode(d), h);
  }
  assert.deepEqual(decode('#r=1213102-x'), { level: 1, steps: [2, 1, 3, 1, 0, 2], pattern: [] });
  assert.deepEqual(decode('#r=2334402-af'), { level: 2, steps: [3, 3, 4, 4, 0, 2], pattern: ['a', 'f'] });
  // Serious levels never carry a pattern: letters are dropped, not shown.
  assert.deepEqual(decode('#r=4334402-af'), { level: 4, steps: [3, 3, 4, 4, 0, 2], pattern: [] });
});

test('bad hashes are rejected', () => {
  const bad = [
    '', '#', '#r=', 'r=1213102-x', '#r=1213102', '#r=1213102-', '#r=5213102-x', '#r=1213105-x',
    '#r=121310-x', '#r=12131020-x', '#r=1213102-k', '#r=1213102-X', '#R=1213102-x', '#r=1213102-abc',
    '#r=1213102-aa', '#r=1213102-fa', '#r=1222222-a', '#r=1300000-j', '#r=2000004-g', ' #r=1213102-x', '#r=1213102-x ', '#r=1213102-x&e=1',
    '#r=1213102-x\n', '#r=<img src=x onerror=alert(1)>', '#r=١213102-x', null, undefined, 42, {},
  ];
  for (const h of bad) assert.equal(decode(h), null, `should reject ${JSON.stringify(h)}`);
});

test('pattern needs one of its own domains spicy', () => {
  // Psychoticism spicy only: avoidant (Detachment, Negative Affectivity) cannot be named.
  const base = Object.fromEntries('abcdefghij'.split('').map((l) => [l, 2]));
  assert.deepEqual(pickPattern([2, 2, 2, 2, 2, 3], { ...base, b: 4.5, j: 3.6 }), ['j']);
  assert.deepEqual(pickPattern([2, 2, 2, 2, 2, 3], { ...base, b: 4.5 }), []);
});

test('serious levels drop the pattern everywhere', () => {
  const hi = score(fromKeyed(() => 5));
  assert.equal(hi.level, 4);
  assert.deepEqual(hi.pattern, []);
  assert.equal(encode({ level: 3, steps: [4, 4, 4, 4, 4, 4], pattern: ['a', 'f'] }), '#r=3444444-x');
  assert.equal(isSerious(2), false);
  assert.equal(isSerious(3), true);
});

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
