// Test page: one item per screen, answers kept in sessionStorage only.
import { ITEMS, ORDER } from './items.js';
import { score, encode, isComplete } from './scoring.js';

const KEY = 'hc1-progress';
const TOTAL = ORDER.length;
const BY_ID = new Map(ITEMS.map((it) => [it.id, it]));
const PART_SIZE = 13;
const PARTS = ['A', 'B', 'C', 'D'];
const NOTES = {
  14: 'Office note: a quarter done. Roll your shoulders. We can’t check, but we can suggest.',
  27: 'Office note: halfway. You’re doing great. Clinically speaking, we have no idea.',
  40: 'Office note: twelve to go. This form has never once been shorter than it looks.',
};
const CLICK_DELAY = 250;
const KEY_DELAY = 160;

const $ = (id) => document.getElementById(id);
const el = {
  app: $('app'), resume: $('resume'), count: $('count'), part: $('part'), progress: $('progress'), fill: $('fill'),
  qno: $('qno'), legend: $('legend'), legendPos: $('legend-pos'), qtext: $('qtext'), answers: $('answers'),
  note: $('note'), back: $('back'), next: $('next'), nextLabel: $('next-label'), restart: $('restart'), live: $('live'),
  parts: [...document.querySelectorAll('#parts li')],
};
const radios = [...el.answers.querySelectorAll('input[name="answer"]')];

let state = { answers: {}, pos: 0 };
let advanceTimer = 0;
let restartArmed = 0;

// ---------- storage (tab only) ----------
function load() {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || typeof data.answers !== 'object') return null;
    const answers = {};
    for (const [k, v] of Object.entries(data.answers)) {
      const id = Number(k);
      if (BY_ID.has(id) && Number.isInteger(v) && v >= 1 && v <= 5) answers[id] = v;
    }
    const pos = Number.isInteger(data.pos) ? Math.min(Math.max(data.pos, 0), TOTAL - 1) : 0;
    return { answers, pos };
  } catch {
    return null;
  }
}
function save() {
  try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: the test still works, it just won't survive a refresh */ }
}
function wipe() {
  try { sessionStorage.removeItem(KEY); } catch { /* nothing to wipe */ }
}

// ---------- render ----------
const answeredCount = () => Object.keys(state.answers).length;
const currentId = () => ORDER[state.pos];

function render({ focus = true } = {}) {
  clearTimeout(advanceTimer);
  const id = currentId();
  const n = state.pos + 1;
  const value = state.answers[id];
  const partIndex = Math.floor(state.pos / PART_SIZE);

  el.count.textContent = `Question ${n} of ${TOTAL}`;
  el.part.textContent = `Part ${PARTS[partIndex]} of ${PARTS.length}`;
  el.qno.textContent = `Field ${String(n).padStart(2, '0')}`;
  el.legendPos.textContent = `Question ${n} of ${TOTAL}. `;
  el.qtext.textContent = BY_ID.get(id).text;

  for (const r of radios) {
    r.checked = Number(r.value) === value;
    r.closest('.answer').classList.toggle('is-on', r.checked);
  }

  const done = answeredCount();
  el.progress.setAttribute('aria-valuenow', String(done));
  el.progress.setAttribute('aria-valuetext', `${done} of ${TOTAL} answered`);
  el.fill.style.setProperty('--p', String(done / TOTAL));

  const note = NOTES[n];
  el.note.hidden = !note;
  el.note.textContent = note || '';

  el.back.disabled = state.pos === 0;
  el.next.disabled = !value;
  el.nextLabel.textContent = state.pos === TOTAL - 1 ? 'See my results' : 'Next';

  el.parts.forEach((li, i) => {
    const ids = ORDER.slice(i * PART_SIZE, (i + 1) * PART_SIZE);
    const complete = ids.every((x) => state.answers[x]);
    li.classList.toggle('is-current', i === partIndex);
    li.querySelector('.tickbox').classList.toggle('tickbox--on', complete);
    li.querySelector('.part-state').textContent = complete ? ' (complete)' : i === partIndex ? ' (current)' : '';
    if (i === partIndex) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  });

  if (focus) el.legend.focus({ preventScroll: false });
}

// ---------- actions ----------
function choose(value) {
  state.answers[currentId()] = value;
  save();
  for (const r of radios) r.closest('.answer').classList.toggle('is-on', Number(r.value) === value);
  el.next.disabled = false;
  const done = answeredCount();
  el.progress.setAttribute('aria-valuenow', String(done));
  el.progress.setAttribute('aria-valuetext', `${done} of ${TOTAL} answered`);
  el.fill.style.setProperty('--p', String(done / TOTAL));
}

function go(delta) {
  const target = state.pos + delta;
  if (target < 0) return;
  if (target >= TOTAL) { finish(); return; }
  state.pos = target;
  save();
  render();
}

function next() {
  if (!state.answers[currentId()]) return;
  go(1);
}

function scheduleAdvance(delay) {
  clearTimeout(advanceTimer);
  const at = state.pos;
  advanceTimer = setTimeout(() => {
    if (state.pos === at && state.answers[currentId()]) next();
  }, delay);
}

function finish() {
  if (!isComplete(state.answers)) {
    const missing = ORDER.findIndex((id) => !state.answers[id]);
    state.pos = Math.max(missing, 0);
    save();
    render();
    el.live.textContent = `Question ${state.pos + 1} still needs an answer.`;
    return;
  }
  const hash = encode(score(state.answers));
  wipe();
  state = { answers: {}, pos: 0 };
  window.location.assign(`results.html${hash}`);
}

function restart() {
  if (!restartArmed) {
    el.restart.textContent = 'Sure? Tap again to wipe every answer';
    restartArmed = setTimeout(disarm, 5000);
    return;
  }
  disarm();
  wipe();
  state = { answers: {}, pos: 0 };
  el.resume.hidden = true;
  render();
  el.live.textContent = 'All answers wiped. Back to question 1.';
}
function disarm() {
  clearTimeout(restartArmed);
  restartArmed = 0;
  el.restart.textContent = 'Start over';
}

// ---------- events ----------
el.answers.addEventListener('change', (e) => {
  const t = e.target;
  if (t instanceof HTMLInputElement && t.name === 'answer') choose(Number(t.value));
});

// Pointer clicks (detail > 0) select and advance. Keyboard-generated clicks from
// arrow keys or Space have detail 0, so they only move the native selection.
el.answers.addEventListener('click', (e) => {
  if (e.detail === 0) return;
  if (!(e.target instanceof Element) || !e.target.closest('.answer')) return;
  scheduleAdvance(CLICK_DELAY);
});

document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target;
  if (t instanceof HTMLElement && (t.isContentEditable || (t.tagName === 'INPUT' && t.type !== 'radio') || t.tagName === 'TEXTAREA')) return;
  if (!/^[1-5]$/.test(e.key)) return;
  e.preventDefault();
  const v = Number(e.key);
  const radio = radios[v - 1];
  radio.checked = true;
  choose(v);
  scheduleAdvance(KEY_DELAY);
});

el.back.addEventListener('click', () => go(-1));
el.next.addEventListener('click', next);
el.restart.addEventListener('click', restart);
el.restart.addEventListener('blur', () => { if (restartArmed) disarm(); });

// ---------- boot ----------
const saved = load();
if (saved && Object.keys(saved.answers).length) {
  state = saved;
  el.resume.hidden = false;
  const n = answeredCount();
  el.resume.textContent = `Welcome back. Your ${n} ${n === 1 ? 'answer is' : 'answers are'} still here, so we picked up at question ${state.pos + 1}.`;
}
el.app.hidden = false;
render({ focus: false });

window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  const again = load();
  state = again || { answers: {}, pos: 0 };
  render({ focus: false });
});
