// Results page. Everything is rebuilt from the link hash; nothing is read from storage
// and nothing is sent anywhere. All text goes in through textContent, never innerHTML.
import { DOMAINS, LEVELS } from './items.js';
import { decode, patternByLetter, bandLabel, isSpicy, isSerious, shareLine, listWords } from './scoring.js';
import { renderDial, renderRadar } from './charts.js';
import { buildShareCard } from './share.js';

const $ = (id) => document.getElementById(id);
const STORE_KEY = 'hc1-progress';

function el(tag, opts = {}, kids = []) {
  const node = document.createElement(tag);
  if (opts.cls) node.className = opts.cls;
  if (opts.text != null) node.textContent = opts.text;
  if (opts.attrs) for (const [k, v] of Object.entries(opts.attrs)) node.setAttribute(k, v);
  for (const k of kids) if (k != null) node.append(k);
  return node;
}

// What a results link carries. Used in every privacy line on this page.
const LINK_HOLDS = 'the level, six domain steps and, when shown, the pattern letter(s). Never the answers.';

// Four plain paragraphs. The serious set is used at levels 3-4.
const MEANING = {
  normal: [
    ['The level', 'The proposal treats Level 2 and up as the point where personality problems start to count. That call belongs to a trained clinician after a proper conversation, not to 52 questions on a web page. Our level is a rough mirror of how you answered on one afternoon.'],
    ['The six domains', 'Domains are broad trait themes that everyone has some of. Being high on one is not a problem in itself. In the real model, traits only matter clinically when they come with real, lasting difficulty in how you see yourself and get along with others.'],
    ['Why a quiz can’t diagnose', 'We wrote these questions ourselves, invented the cut points, and never tested them on anyone. There is no comparison group, no follow-up question, and nobody checking whether a bad week skewed your answers. It can start a conversation. It can’t end one.'],
    ['If something here worries you', 'If any of this rang a bit too true, or you’ve been struggling lately, that’s worth talking through with a doctor, a counselor or a psychologist. You don’t need a score to ask for help. The links below are a good place to start.'],
  ],
  serious: [
    ['The level', 'Your answers landed high on our dial. That is not a diagnosis, and this quiz can’t tell you anything for certain. In the proposal, Level 2 and up is where a clinician would look more closely, and only a clinician can make that call.'],
    ['The six domains', 'Domains are broad trait themes that everyone has some of. High scores here can reflect a hard stretch of life as much as anything lasting. They only matter clinically when they come with real, ongoing difficulty with yourself and other people.'],
    ['Why a quiz can’t diagnose', 'We wrote these questions ourselves and never tested them. A quiz can’t ask what’s been going on for you, how long it has lasted, or what else might explain it. A real assessment does all of that.'],
    ['If something here worries you', 'If things feel heavy right now, you deserve support, and you don’t need a score to ask for it. A doctor, counselor or psychologist is a good first step. If you’re in the US and need to talk now, you can call or text 988 at any time.'],
  ],
};
const PATTERN_SKIPPED = 'At Levels 3 and 4 this quiz skips the “closest classic pattern” part, because an old label is the last thing a joke quiz should hand you.';

function renderDomains(steps, serious) {
  const list = $('domains');
  list.replaceChildren();
  DOMAINS.forEach((d, i) => {
    const s = steps[i];
    const spicy = isSpicy(s);
    const bar = el('span', { cls: 'bar', attrs: { 'aria-hidden': 'true' } });
    for (let k = 0; k < 5; k++) bar.append(el('span', { cls: k <= s ? 'is-on' : '' }));
    list.append(el('li', { cls: `domain${spicy ? ' is-spicy' : ''}` }, [
      el('span', { cls: 'domain__name' }, [
        el('span', { cls: 'domain__code', text: d.code, attrs: { 'aria-hidden': 'true' } }), d.name,
      ]),
      el('span', { cls: `domain__band${spicy ? ' is-spicy' : ''}`, text: bandLabel(s, serious) }),
      bar,
      el('span', { cls: 'sr-only', text: `, step ${s} on a 0 to 4 scale.` }),
      el('p', { cls: 'domain__blurb', text: d.blurb }),
    ]));
  });
}

function domainNames(codes) {
  return listWords(codes.map((c) => DOMAINS.find((d) => d.code === c).name));
}

function renderPattern(r) {
  const box = $('pattern');
  box.replaceChildren();
  const letters = r.pattern;
  const anySpicy = r.steps.some(isSpicy);
  if (!letters.length) {
    box.append(el('p', { cls: 'pattern__lean' }, [el('strong', { text: 'No classic pattern:' }), ' pleasantly unclassifiable.']));
    box.append(el('p', {
      text: anySpicy
        ? 'You have at least one spicy domain, but no single one of the ten old labels stood out clearly enough to name. That’s common, and it’s part of why the proposal leans on traits instead of boxes.'
        : 'None of your domains came out spicy, so we don’t try to match you to any of the ten old labels. Many people don’t fit them neatly, which is part of why the proposal leans on traits instead of boxes.',
    }));
  } else {
    const pats = letters.map(patternByLetter);
    const lean = el('p', { cls: 'pattern__lean' });
    if (pats.length === 1) {
      lean.append('Your answers lean toward the ', el('strong', { text: pats[0].name }), ' pattern.');
    } else {
      lean.append('A tie: your answers lean toward the ', el('strong', { text: pats[0].name }),
        ' and ', el('strong', { text: pats[1].name }), ' patterns about equally.');
    }
    box.append(lean);
    for (const p of pats) {
      box.append(el('p', {
        text: `In this quiz, “${p.name}” is a rough roll-up of your ${domainNames(p.domains)} answers plus a few marker questions.`,
      }));
    }
    box.append(el('p', {
      text: 'That is a long way from how the APA defines these labels, which is by specific trait facets and a clinician’s judgement. Treat this section as trivia about which old label your answers sit nearest, not as a finding about you.',
    }));
  }
  box.append(el('p', {}, [el('a', { text: 'What the ten labels are and where they come from', attrs: { href: 'science.html#patterns' } })]));
}

function renderMeaning(serious) {
  const box = $('meaning');
  box.replaceChildren();
  if (serious) box.append(el('p', { cls: 'meaning__skip', text: PATTERN_SKIPPED }));
  for (const [h, p] of MEANING[serious ? 'serious' : 'normal']) box.append(el('h3', { text: h }), el('p', { text: p }));
}

function setStatus(msg) {
  const s = $('status');
  s.textContent = '';
  // A fresh text node each time so screen readers announce repeats.
  window.setTimeout(() => { s.textContent = msg; }, 30);
}

async function copyLink() {
  const url = location.href;
  try {
    if (!navigator.clipboard || !window.isSecureContext) throw new Error('no clipboard');
    await navigator.clipboard.writeText(url);
    setStatus(`Link copied. It holds ${LINK_HOLDS}`);
  } catch {
    const box = $('copyfield');
    const input = $('copyurl');
    input.value = url;
    box.hidden = false;
    input.focus();
    input.select();
    setStatus('Couldn’t reach the clipboard. The link is selected in the box below, ready to copy.');
  }
}

function wireActions(line) {
  $('copy').addEventListener('click', copyLink);

  const save = $('save');
  save.addEventListener('click', (e) => {
    if (save.getAttribute('aria-disabled') === 'true') {
      e.preventDefault();
      setStatus('The image is still being drawn. Try again in a moment.');
      return;
    }
    // Only claim success once the browser has actually followed the download link.
    window.setTimeout(() => {
      if (!e.defaultPrevented && save.href.startsWith('blob:')) setStatus('Image ready, check your downloads.');
    }, 0);
  });

  const shareBtn = $('share');
  if (typeof navigator.share === 'function') {
    shareBtn.hidden = false;
    shareBtn.addEventListener('click', async () => {
      const text = line.endsWith('Not a diagnosis.') ? line : `${line}. Not a diagnosis.`;
      const data = { title: 'How Crazy Am I?', text, url: location.href };
      const blob = shareBtn.cardBlob;
      if (blob && typeof File === 'function') {
        const file = new File([blob], 'how-crazy-am-i.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) data.files = [file];
      }
      try {
        await navigator.share(data);
      } catch (err) {
        if (err && err.name !== 'AbortError') setStatus('Sharing didn’t work here. Try Copy link instead.');
      }
    });
  }
}

function show(id) {
  $(id).hidden = false;
}

function boot() {
  try { sessionStorage.removeItem(STORE_KEY); } catch { /* storage blocked: nothing to clear */ }

  const params = new URLSearchParams(location.search);
  const raw = location.hash;
  if (!raw || raw === '#') {
    show('state-empty');
    document.title = 'No results yet · How Crazy Am I?';
    return;
  }
  const r = decode(raw);
  if (!r) {
    show('state-damaged');
    document.title = 'Damaged link · How Crazy Am I?';
    return;
  }
  const example = params.has('example');
  if (example) show('banner');

  const serious = isSerious(r.level);
  const supportUp = r.level >= 2;
  const lv = LEVELS[r.level];
  const grid = $('result');
  if (serious) grid.classList.add('serious');
  if (supportUp) grid.classList.add('support-up');

  // Dial and level.
  renderDial($('dial'), r.level);
  $('dial-title').textContent = `Dial pointing at level ${r.level} of 0 to 4: ${lv.real}.`;
  $('level-num').textContent = `Level ${r.level} of 4`;
  const real = $('level-real');
  if (serious) {
    // No funny label at levels 3 and 4: the proposal's label, in plain type.
    $('level-funny').hidden = true;
    real.replaceChildren('Proposal’s label: ', el('strong', { text: lv.real }));
    real.after(el('p', {
      cls: 'level__note',
      text: 'This is a joke quiz with made-up scoring, so please don’t take the number to heart. But if the questions felt close to home, it’s worth talking to someone. The support options are right below.',
    }));
  } else {
    $('level-funny').textContent = lv.funny;
    real.replaceChildren('Real label: ', el('strong', { text: lv.real }));
  }
  const line = shareLine(r);
  $('share-line').textContent = line;

  // From Level 2 up, support sits directly under the dial.
  if (supportUp) document.querySelector('.a-dial').after($('support'));
  // At levels 3 and 4 the pattern section is not shown at all.
  if (serious) $('pattern-card').hidden = true;

  // Domains.
  const bands = r.steps.map((s) => bandLabel(s, serious));
  renderRadar($('radar'), DOMAINS, r.steps, bands, serious);
  $('radar-title').textContent = `Radar chart of six trait domains. ${DOMAINS.map((d, i) => `${d.name}: ${bands[i]} (step ${r.steps[i]} on a 0 to 4 scale)`).join('; ')}.`;
  renderDomains(r.steps, serious);

  if (!serious) renderPattern(r);
  renderMeaning(serious);
  wireActions(line);

  if (example) document.title = `Example result · How Crazy Am I?`;
  // Long share lines (many spicy domains) would make a 100+ character tab title.
  else document.title = `${line.length > 60 ? `Level ${r.level}` : line} · How Crazy Am I?`;

  show('result');

  buildShareCard({ ...r, line, levelInfo: lv, example, serious, bands })
    .then(({ blob, url }) => {
      const save = $('save');
      save.href = url;
      save.removeAttribute('aria-disabled');
      $('share').cardBlob = blob;
      const img = $('card-img');
      img.src = url;
      img.alt = serious
        ? `Share card: How Crazy Am I? ${line} Proposal’s label ${lv.real}. Stamped not a diagnosis.`
        : `Share card: How Crazy Am I? ${line}. ${lv.funny}, real label ${lv.real}. Stamped not a diagnosis.`;
      show('sharecard');
    })
    .catch(() => {
      const save = $('save');
      save.hidden = true;
      setStatus('This browser couldn’t draw the share image. Copy link still works.');
    });
}

window.addEventListener('hashchange', () => location.reload());
boot();
