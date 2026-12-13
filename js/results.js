// Results page. Everything is rebuilt from the link hash. Answers are wiped when the
// page opens; the only things kept in this tab are a "this is your form" marker and,
// while a visitor takes the test, the code of the friend's form they came from.
// All text goes in through textContent, never innerHTML. Nothing is sent anywhere.
import { DOMAINS, LEVELS, BAND_WORDS } from './items.js';
import { parseResultHash, buildResultHash, resultCode, patternByLetter, isValidName, displayName, isSerious } from './scoring.js';
import { renderDial, makeDialSvg } from './charts.js';
import { buildShareCard, buildCompareCard } from './share.js';
import {
  flagFor, flagInline, writeupFor, patternCopy, TIE_COPY, noPatternCopy, PATTERN_SKIPPED,
  PATTERN_TRIVIA, compareLines, KIND_NOTE,
} from './flags.js';

const $ = (id) => document.getElementById(id);
const PROGRESS_KEY = 'hc1-progress';
const FRESH_KEY = 'hc1.fresh';
const OWN_KEY = 'hc1.own';
const VS_KEY = 'hc1.vs';
const VN_KEY = 'hc1.vn';
const SITE = 'How Crazy Am I?';

const store = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* storage blocked: the page still works */ } },
  del(k) { try { sessionStorage.removeItem(k); } catch { /* nothing to clear */ } },
  take(k) { const v = this.get(k); this.del(k); return v; },
};

function el(tag, opts = {}, kids = []) {
  const node = document.createElement(tag);
  if (opts.cls) node.className = opts.cls;
  if (opts.text != null) node.textContent = opts.text;
  if (opts.attrs) for (const [k, v] of Object.entries(opts.attrs)) node.setAttribute(k, v);
  for (const k of kids) if (k != null) node.append(k);
  return node;
}
const show = (id, on = true) => { $(id).hidden = !on; };
const isSpicy = (s) => s >= 3;
const possessive = (name) => `${name}’s`;
const codeOf = (f) => resultCode({ level: f.level, steps: f.steps, pattern: f.patterns });

/* ---------- Status and copy ---------- */

function setStatus(msg) {
  const s = $('status');
  s.textContent = '';
  // A fresh text node each time so screen readers announce repeats.
  window.setTimeout(() => { s.textContent = msg; }, 30);
}

async function copyText(text, okMsg, label) {
  try {
    if (!navigator.clipboard || !window.isSecureContext) throw new Error('no clipboard');
    await navigator.clipboard.writeText(text);
    $('copyfield').hidden = true;
    setStatus(okMsg);
  } catch {
    const input = $('copyurl');
    $('copyurl-label').textContent = label;
    input.value = text;
    $('copyfield').hidden = false;
    input.focus();
    input.select();
    setStatus('Couldn’t reach the clipboard. It’s selected in the box below, ready to copy.');
  }
}

/* ---------- Page state ---------- */

const page = {
  view: 'single', // 'single' | 'compare'
  own: false, // the viewer's own form (single view) or the left-hand form is theirs (compare)
  example: false,
  self: null,
  other: null,
  size: 'post',
  cards: new Map(), // key -> { blob, url }
  drawSeq: 0,
};

function currentHash() {
  return buildResultHash({
    code: codeOf(page.self),
    name: page.self.name,
    vs: page.other ? codeOf(page.other) : null,
    vn: page.other ? page.other.name : null,
  });
}
// Shared links never carry ?example: whoever opens one sees it as a friend's form.
const currentUrl = () => `${location.origin}${location.pathname}${currentHash()}`;

/* ---------- Single form ---------- */

function whoseForm() {
  if (page.example) return { h1: 'An example form', kick: 'This example form was flagged for', card: 'THIS EXAMPLE WAS FLAGGED FOR' };
  if (page.own) {
    return {
      h1: 'Your form',
      kick: 'Your form was flagged for',
      card: page.self.name ? `${possessive(page.self.name).toUpperCase()} FORM WAS FLAGGED FOR` : 'MY FORM WAS FLAGGED FOR',
    };
  }
  if (page.self.name) {
    const p = possessive(page.self.name);
    return { h1: `${p} form`, kick: `${p} form was flagged for`, card: `${p.toUpperCase()} FORM WAS FLAGGED FOR` };
  }
  return { h1: 'A friend’s form', kick: 'This form was flagged for', card: 'THIS FORM WAS FLAGGED FOR' };
}

function renderHero(r, flag) {
  const lv = LEVELS[r.level];
  renderDial($('dial'), r.level);
  $('dial-title').textContent = `Dial pointing at level ${r.level} of 0 to 4: ${lv.real}.`;
  $('level-num').textContent = `Level ${r.level} of 4`;
  $('level-funny').textContent = lv.funny;
  $('level-real').replaceChildren('Real label: ', el('strong', { text: lv.real }));
  $('flag-kick').textContent = whoseForm().kick;
  $('flag-line').textContent = flag.line;
  $('flag-note').textContent = flag.note;
  if (flag.also) {
    $('flag-also').textContent = flag.also;
    show('flag-also');
  }
  show('hero');
}

function barFor(step, extra = '') {
  const bar = el('span', { cls: `bar${extra}`, attrs: { 'aria-hidden': 'true' } });
  for (let k = 0; k < 5; k++) bar.append(el('span', { cls: k <= step ? 'is-on' : '' }));
  return bar;
}

function renderDomains(steps) {
  const list = $('domains');
  list.replaceChildren();
  DOMAINS.forEach((d, i) => {
    const s = steps[i];
    const spicy = isSpicy(s);
    const w = writeupFor(i, s);
    list.append(el('li', { cls: `domain${spicy ? ' is-spicy' : ''}` }, [
      el('h3', { cls: 'domain__name', text: d.name }),
      el('span', { cls: `domain__band${spicy ? ' is-spicy' : ''}`, text: BAND_WORDS[s] }),
      barFor(s),
      el('span', { cls: 'sr-only', text: `Step ${s} on a 0 to 4 scale.` }),
      el('p', { cls: 'domain__title', text: w.title }),
      el('p', { cls: 'domain__blurb', text: w.text }),
    ]));
  });
  show('domains-card');
}

function renderPattern(r) {
  const box = $('pattern');
  box.replaceChildren();
  const pats = r.patterns.map(patternByLetter).filter(Boolean);
  const subject = page.own ? 'Your answers' : 'These answers';
  if (!pats.length) {
    const c = noPatternCopy(r.steps);
    box.append(el('p', { cls: 'pattern__lean' }, [el('strong', { text: c.lead })]));
    box.append(el('p', { text: c.text }));
  } else if (pats.length === 1) {
    box.append(el('p', { cls: 'pattern__lean' }, [`${subject} lean toward the `, el('strong', { text: pats[0].name }), ' pattern.']));
    box.append(el('p', { text: patternCopy(pats[0].letter) }));
  } else {
    box.append(el('p', { cls: 'pattern__lean' }, [`A tie. ${subject} lean toward the `, el('strong', { text: pats[0].name }),
      ' and ', el('strong', { text: pats[1].name }), ' patterns about equally.']));
    box.append(el('p', { text: TIE_COPY }));
    for (const p of pats) box.append(el('h3', { cls: 'pattern__name', text: p.name }), el('p', { text: patternCopy(p.letter) }));
  }
  box.append(el('p', { cls: 'pattern__fine', text: PATTERN_TRIVIA }));
  box.append(el('p', {}, [el('a', { cls: 'tap', text: 'What the ten labels are and where they come from', attrs: { href: 'science.html#patterns' } })]));
  show('pattern-card');
}

const MEANING = [
  ['The level', 'The proposal treats Level 2 and up as the point where personality difficulties start to count, and only a trained clinician can make that call. Our level is a rough mirror of one afternoon’s answers.'],
  ['The six domains', 'Everyone has some of all six. Being high on one is not a problem in itself; in the real model, traits only matter when they come with real, lasting difficulty with yourself and other people.'],
  ['If something here rang true', 'That’s worth talking through with a doctor, counselor or psychologist. You don’t need a score to ask for help.'],
];

function renderMeaning(hideSkip) {
  const box = $('meaning');
  box.replaceChildren();
  if (hideSkip) box.append(el('p', { cls: 'meaning__skip', text: PATTERN_SKIPPED }));
  for (const [h, p] of MEANING) box.append(el('h3', { text: h }), el('p', { text: p }));
}

/* ---------- Compare ---------- */

function compareNames() {
  const own = store.get(OWN_KEY);
  const selfYou = page.own || own === codeOf(page.self);
  const otherYou = !selfYou && own === codeOf(page.other);
  const a = page.self.name;
  const b = page.other.name;
  const page_ = {
    a: selfYou ? 'You' : a || (otherYou ? 'Your friend' : 'Form A'),
    b: otherYou ? 'You' : b || (selfYou ? 'Your friend' : 'Form B'),
  };
  // On the image nobody is "you": it gets shared on.
  const card = {
    a: a || (selfYou ? 'Me' : 'Form A'),
    b: b || (selfYou ? 'My friend' : 'Form B'),
  };
  let h1;
  if (selfYou) h1 = b ? `Your form and ${possessive(b)}` : 'Your form and a friend’s';
  else if (otherYou) h1 = a ? `${possessive(a)} form and yours` : 'A friend’s form and yours';
  else if (a && b) h1 = `${possessive(a)} form and ${possessive(b)}`;
  else h1 = 'Two forms, side by side';
  return { page: page_, card, h1, selfYou, otherYou };
}

function renderCompare(names) {
  const a = page.self;
  const b = page.other;
  $('cmp-h').textContent = names.h1 === 'Two forms, side by side' ? 'Side by side' : 'Two forms, side by side';
  const forms = $('cmp-forms');
  forms.replaceChildren();
  [[a, names.page.a, 'is-a'], [b, names.page.b, 'is-b']].forEach(([f, who, cls]) => {
    const lv = LEVELS[f.level];
    const flag = flagFor(f);
    const svg = makeDialSvg(`${who}: dial pointing at level ${f.level} of 0 to 4, ${lv.real}.`);
    renderDial(svg, f.level);
    forms.append(el('div', { cls: `cmp__form ${cls}` }, [
      el('p', { cls: 'cmp__who', text: who }),
      svg,
      el('p', { cls: 'level__num', text: `Level ${f.level} of 4` }),
      el('p', { cls: 'cmp__funny', text: lv.funny }),
      el('p', { cls: 'cmp__flag' }, [el('span', { cls: 'cmp__flag-k', text: 'Flagged for ' }), el('span', { cls: 'hl', text: flagInline(flag.line) })]),
    ]));
  });
  const lines = $('cmp-lines');
  lines.replaceChildren(...compareLines(a, b, names.page).map((t) => el('li', { text: t })));
  show('cmp');

  // Paired bars.
  $('pairs-key').replaceChildren(
    'Each bar has five steps. Steps 3 and 4 are “spicy”. ',
    el('span', { cls: 'pairs__legend pairs__legend--a', text: names.page.a }),
    ' solid, ',
    el('span', { cls: 'pairs__legend pairs__legend--b', text: names.page.b }),
    ' striped.',
  );
  const list = $('pairs');
  list.replaceChildren();
  DOMAINS.forEach((d, i) => {
    const row = (f, who, cls) => el('div', { cls: `pair ${cls}${isSpicy(f.steps[i]) ? ' is-spicy' : ''}` }, [
      el('span', { cls: 'pair__who', text: who }),
      barFor(f.steps[i], ` bar--${cls}`),
      el('span', { cls: `domain__band${isSpicy(f.steps[i]) ? ' is-spicy' : ''}`, text: BAND_WORDS[f.steps[i]] }),
      el('span', { cls: 'sr-only', text: `, step ${f.steps[i]} of 4.` }),
    ]);
    list.append(el('li', { cls: 'pairs__row' }, [
      el('h3', { cls: 'domain__name', text: d.name }),
      row(a, names.page.a, 'is-a'),
      row(b, names.page.b, 'is-b'),
    ]));
  });
  show('pairs-card');
}

/* ---------- Share image ---------- */

function cardKey() {
  return `${page.size}|${currentHash()}`;
}

async function drawCard() {
  const seq = ++page.drawSeq;
  const key = cardKey();
  const save = $('save');
  let card = page.cards.get(key);
  if (!card) {
    save.setAttribute('aria-disabled', 'true');
    const opts = { size: page.size, example: page.example };
    try {
      if (page.view === 'compare') {
        const names = compareNames();
        card = await buildCompareCard({
          ...opts, a: page.self, b: page.other, names: names.card,
          lines: compareLines(page.self, page.other, names.card),
        });
      } else {
        card = await buildShareCard({ ...opts, ...page.self, flag: flagFor(page.self), kicker: whoseForm().card });
      }
    } catch {
      if (seq === page.drawSeq) {
        save.hidden = true;
        setStatus('This browser couldn’t draw the share image. Copy link still works.');
      }
      return;
    }
    page.cards.set(key, card);
  }
  if (seq !== page.drawSeq) return;
  const story = page.size === 'story';
  save.href = card.url;
  save.download = story ? 'how-crazy-am-i-story.png' : 'how-crazy-am-i.png';
  save.removeAttribute('aria-disabled');
  $('share').cardBlob = card.blob;
  const img = $('card-img');
  img.width = 1080;
  img.height = story ? 1920 : 1350;
  img.src = card.url;
  img.alt = cardAlt();
  $('card-cap').textContent = `Share image preview, 1080 by ${story ? 1920 : 1350} pixels. “Save image” downloads it.`;
  $('sharecard').classList.toggle('is-story', story);
  show('sharecard');
}

function cardAlt() {
  if (page.view === 'compare') {
    const n = compareNames().card;
    return `Share image: How Crazy Am I? Two forms side by side, ${n.a} at level ${page.self.level} and ${n.b} at level ${page.other.level}, with six paired domain bars. Stamped not a diagnosis.`;
  }
  const lv = LEVELS[page.self.level];
  return `Share image: How Crazy Am I? ${whoseForm().kick}: ${page.flag.line}. Level ${page.self.level}, ${lv.funny}. Six domain bars. Your turn. Stamped not a diagnosis.`;
}

/* ---------- Share text ---------- */

function shareText() {
  if (page.view === 'compare') {
    const n = compareNames().card;
    return `Two forms, side by side: ${compareLines(page.self, page.other, n)[0]} Not a diagnosis. Your turn:`;
  }
  const lv = LEVELS[page.self.level];
  const flag = flagInline(page.flag.line);
  if (page.own) return `Form HC-1 flagged me for ${flag}. Level ${page.self.level}: ${lv.funny}. Not a diagnosis. Here’s my form. Your turn:`;
  const who = page.self.name ? `${possessive(page.self.name)} form` : 'This form';
  return `${who} was flagged for ${flag}. Level ${page.self.level}: ${lv.funny}. Not a diagnosis. Your turn:`;
}

function wireActions() {
  $('copy').addEventListener('click', () => copyText(currentUrl(), `Link copied. ${linkCarries()}`, 'The link'));

  const save = $('save');
  save.addEventListener('click', (e) => {
    if (save.getAttribute('aria-disabled') === 'true') {
      e.preventDefault();
      setStatus('The image is still being drawn. Try again in a moment.');
      return;
    }
    window.setTimeout(() => {
      if (!e.defaultPrevented && save.href.startsWith('blob:')) setStatus('Image ready, check your downloads.');
    }, 0);
  });

  const canShare = typeof navigator.share === 'function';
  const shareBtn = $('share');
  if (canShare) {
    shareBtn.hidden = false;
    shareBtn.addEventListener('click', async () => {
      const data = { title: SITE, text: shareText(), url: currentUrl() };
      const blob = shareBtn.cardBlob;
      if (blob && typeof File === 'function') {
        const file = new File([blob], page.size === 'story' ? 'how-crazy-am-i-story.png' : 'how-crazy-am-i.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) data.files = [file];
      }
      try {
        await navigator.share(data);
      } catch (err) {
        if (err && err.name !== 'AbortError') setStatus('Sharing didn’t work here. Try Copy link instead.');
      }
    });
  }

  // Challenge: the same link, sent with a dare. Compare, never compete.
  const ch = $('challenge');
  if (page.view === 'single' && page.own && !page.example) {
    ch.hidden = false;
    ch.addEventListener('click', async () => {
      const text = `${shareText()} ${currentUrl()}`;
      if (canShare) {
        try {
          await navigator.share({ title: SITE, text: shareText(), url: currentUrl() });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      copyText(text, 'Challenge copied. Paste it to a friend: when they finish their own form, they’ll see the two side by side.', 'Your challenge');
    });
  }

  // Size toggle.
  const sizes = { post: $('size-post'), story: $('size-story') };
  for (const [size, btn] of Object.entries(sizes)) {
    btn.addEventListener('click', () => {
      if (page.size === size) return;
      page.size = size;
      for (const [s, b] of Object.entries(sizes)) b.setAttribute('aria-pressed', String(s === size));
      drawCard();
    });
  }

  // Optional first name: own form only. Letters only, max 16, into the link and the image.
  if (page.own && !page.example) {
    show('namefield');
    const input = $('sharename');
    input.value = page.self.name || '';
    let timer = 0;
    input.addEventListener('input', () => {
      const clean = input.value.replace(/[^A-Za-z]/g, '').slice(0, 16);
      if (clean !== input.value) {
        input.value = clean;
        $('sharename-hint').textContent = 'Letters only (A to Z), up to 16. It goes into the link and onto the image, and nowhere else.';
      }
      page.self.name = displayName(clean);
      history.replaceState(null, '', currentHash());
      if (page.view === 'compare') renderCompare(compareNames());
      window.clearTimeout(timer);
      timer = window.setTimeout(drawCard, 350);
    });
  }
}

/* ---------- Boot ---------- */

function setTitle(h1, tab) {
  $('rtitle').textContent = h1;
  // A long name (up to 16 letters plus "'s") gets a smaller title on phones instead of
  // breaking mid-word; see .rhead--long in site.css.
  const longest = Math.max(...h1.split(/\s+/).map((w) => w.length));
  $('rtitle').closest('.rhead')?.classList.toggle('rhead--long', longest > 10);
  document.title = `${tab} · ${SITE}`;
}

function sharedBanner(text, compareHref) {
  $('banner-text').textContent = text;
  if (compareHref) {
    $('banner-compare').href = compareHref;
    show('banner-compare');
  }
  show('banner');
}

function placeSupport(up, note) {
  const support = $('support');
  if (up) {
    $('support-note').textContent = KIND_NOTE;
    show('support-note');
  } else {
    $('support-low').replaceWith(support);
  }
  if (note === false) show('support-note', false);
}

// True for every way a form gets returned: one box nearly all the way down,
// agreeing with nearly everything, or disagreeing with nearly everything.
const RETURNED_LEAD_SHARED = 'Whoever filled this in ticked the same sort of box nearly all the way down. Some questions on Form HC-1 say opposite things on purpose, so a form like that gives the assessor nothing to score.';

function bootReturned(parsed, fresh) {
  show('state-returned');
  if (fresh) {
    setTitle('Form returned', 'Form returned');
    return;
  }
  const n = parsed.self.name;
  setTitle(n ? `${possessive(n)} form came back` : 'This form came back', 'Form returned');
  $('returned-lead').textContent = RETURNED_LEAD_SHARED;
  const cta = $('returned-cta');
  cta.replaceChildren('Your turn: fill in your own form ', el('span', { cls: 'btn__arrow', text: '→', attrs: { 'aria-hidden': 'true' } }));
}

function boot() {
  store.del(PROGRESS_KEY);
  const fresh = store.take(FRESH_KEY) != null;
  const example = new URLSearchParams(location.search).has('example');
  let parsed = parseResultHash(location.hash);

  if (parsed.kind === 'empty') {
    setTitle('Nothing filed yet', 'No results yet');
    show('state-empty');
    return;
  }
  if (parsed.kind === 'damaged') {
    setTitle('A damaged form', 'Damaged link');
    show('state-damaged');
    return;
  }
  if (parsed.kind === 'returned') {
    bootReturned(parsed, fresh);
    return;
  }

  const code = codeOf(parsed.self);
  if (fresh && !example) {
    const prevOwn = store.get(OWN_KEY);
    store.set(OWN_KEY, code);
    // Came here from a friend's link and has just finished their own form: compare.
    // Never with yourself: skip a stored code that is this form or your last one.
    const vs = store.take(VS_KEY);
    const vn = store.take(VN_KEY);
    if (!parsed.other && vs && vs !== code && vs !== prevOwn) {
      try {
        history.replaceState(null, '', buildResultHash({ code, name: parsed.self.name, vs, vn: vn && isValidName(vn) ? vn : null }));
        parsed = parseResultHash(location.hash);
      } catch { /* a stale or bad stored code: just show the single form */ }
    }
  }
  page.example = example;
  page.self = { ...parsed.self };
  page.other = parsed.other ? { ...parsed.other } : null;
  page.own = !example && store.get(OWN_KEY) === code;

  if (page.other) bootCompare();
  else bootSingle();
  wireActions();
  show('result');
  drawCard();
}

function bootSingle() {
  page.view = 'single';
  const r = page.self;
  const flag = flagFor(r);
  page.flag = flag;
  const who = whoseForm();
  setTitle(who.h1, page.own ? `Flagged for ${flag.line.length > 44 ? `Level ${r.level}` : flagInline(flag.line)}` : who.h1);

  if (page.example) {
    sharedBanner('Example form. These are made-up answers, not anyone’s.');
  } else if (!page.own) {
    // Someone else's form. Remember it while they take the test, so they can compare after.
    const code = codeOf(r);
    const mine = store.get(OWN_KEY);
    if (mine === code) {
      store.del(VS_KEY);
      store.del(VN_KEY);
    } else {
      store.set(VS_KEY, code);
      if (r.name) store.set(VN_KEY, r.name);
      else store.del(VN_KEY);
    }
    let href = null;
    if (mine && mine !== code) {
      try { href = `results.html${buildResultHash({ code: mine, vs: code, vn: r.name })}`; } catch { href = null; }
    }
    sharedBanner(r.name ? `${r.name} filled this in. Nothing on it is about you, yet.` : 'Someone sent you their form. Nothing on it is about you, yet.', href);
  }

  if (!page.own) $('actions-h').textContent = page.example ? 'Pass the example on' : 'Pass it on';
  renderHero(r, flag);
  renderDomains(r.steps);
  const high = r.level >= 3;
  if (!high) renderPattern(r);
  else $('meaning-no').textContent = 'Field 04 · Plain English';
  renderMeaning(high);
  placeSupport(r.level >= 2);
  privacyCopy();
}

function bootCompare() {
  page.view = 'compare';
  const names = compareNames();
  page.own = names.selfYou;
  setTitle(names.h1, names.h1);
  if (!names.selfYou && !names.otherYou && !page.example) {
    sharedBanner('Two people filled in Form HC-1. Nothing here is about you, yet.');
  }
  renderCompare(names);
  $('actions-h').textContent = 'Two forms. Pass it on.';
  $('meaning-no').textContent = 'Field 04 · Plain English';
  renderMeaning(false);
  placeSupport(page.self.level >= 2 || page.other.level >= 2);
  privacyCopy();
}

// What the link holds. Levels 3-4 links carry no pattern letters (see resultCode).
function linkCarries() {
  if (page.view === 'compare') {
    const letters = [page.self, page.other].some((f) => !isSerious(f.level));
    return `The link carries two levels, two sets of six domain steps, ${letters ? 'any pattern letters, ' : ''}and any first names. Never the answers.`;
  }
  return isSerious(page.self.level)
    ? 'The link carries the level, six domain steps and, only if you add one, a first name. Never the answers.'
    : 'The link carries the level, six domain steps, any pattern letter(s) and, only if you add one, a first name. Never the answers.';
}

function privacyCopy() {
  const base = linkCarries();
  const tail = page.own ? ' Your answers were wiped from this tab when this page opened, and nothing was ever sent anywhere.' : ' Nothing on this page was sent anywhere.';
  $('privacy').textContent = base + tail;
  if (!page.own) $('retake').textContent = 'Take the test yourself';
}

window.addEventListener('hashchange', () => location.reload());
boot();
