// Share images drawn on a canvas after the site's own fonts have loaded.
// Post 1080x1350 and story 1080x1920, a compare card at both sizes, and the
// 1200x630 link-preview image. Every card follows the same rules: the flag
// headline is the biggest thing, "Not a diagnosis" is always on it, and no text
// comes within 60px of an edge. Layout is measured top-down; if something would
// collide, sizes step down until it fits.
import { DOMAINS, LEVELS, BAND_WORDS } from './items.js';
import { DIAL, dialPoint, dialSegment, needleAngle, needleLength } from './charts.js';

const W = 1080;
const M = 72; // safe margin: nothing with text inside 60px of an edge
const C = { paper: '#F4EFE6', card: '#FAF7F1', ink: '#1C1B19', soft: '#4A4741', red: '#B8322A', hi: '#FFE45C', rule: '#CFC6B6' };
const SERIF = "'Fraunces', Georgia, serif";
const MONO = "'IBM Plex Mono', Consolas, monospace";
const SANS = "'IBM Plex Sans', 'Segoe UI', sans-serif";
const SIZES = { post: 1350, story: 1920 };

// Small seeded random so every card for the same result looks the same.
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

async function fontsReady() {
  if (!document.fonts) return;
  await Promise.all([
    document.fonts.load(`900 96px ${SERIF}`),
    document.fonts.load(`italic 900 64px ${SERIF}`),
    document.fonts.load(`700 48px ${SERIF}`),
    document.fonts.load(`600 24px ${MONO}`),
    document.fonts.load(`400 24px ${MONO}`),
    document.fonts.load(`600 24px ${SANS}`),
    document.fonts.load(`400 24px ${SANS}`),
  ]).catch(() => {});
  await document.fonts.ready;
}

function paper(ctx, rand, w, h) {
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, w, h);
  const n = Math.round((w * h) / 290);
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = rand() < 0.5 ? 'rgba(28,27,25,0.05)' : 'rgba(255,255,255,0.35)';
    ctx.fillRect(rand() * w, rand() * h, 1.6, 1.6);
  }
}

function spacedWidth(ctx, text, spacing) {
  return [...text].reduce((a, ch) => a + ctx.measureText(ch).width, 0) + spacing * ([...text].length - 1);
}

function spaced(ctx, text, x, y, spacing, align = 'left') {
  // letterSpacing is not everywhere yet; draw glyph by glyph.
  const chars = [...text];
  const total = spacedWidth(ctx, text, spacing);
  let cx = align === 'right' ? x - total : align === 'center' ? x - total / 2 : x;
  const prev = ctx.textAlign;
  ctx.textAlign = 'left';
  for (const ch of chars) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + spacing;
  }
  ctx.textAlign = prev;
  return total;
}

/** Set the largest font (stepping down) at which the spaced text fits maxW. */
function fitSpaced(ctx, text, spacing, maxW, weight, size, family, min = 10) {
  let px = size;
  ctx.font = `${weight} ${px}px ${family}`;
  while (px > min && spacedWidth(ctx, text, spacing) > maxW) {
    px -= 0.5;
    ctx.font = `${weight} ${px}px ${family}`;
  }
  return px;
}

/** Largest size (stepping down) at which plain text fits maxW on one line. */
function fitLine(ctx, text, maxW, weight, size, family, min = 12) {
  let px = size;
  ctx.font = `${weight} ${px}px ${family}`;
  while (px > min && ctx.measureText(text).width > maxW) {
    px -= 1;
    ctx.font = `${weight} ${px}px ${family}`;
  }
  return px;
}

function wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Pick the first size whose wrap fits in maxLines; returns { size, lines }. */
function fitWrap(ctx, text, maxW, sizes, maxLines, fontFor) {
  let lines = [];
  let size = sizes[0];
  for (size of sizes) {
    ctx.font = fontFor(size);
    lines = wrap(ctx, text, maxW);
    if (lines.length <= maxLines && lines.every((ln) => ctx.measureText(ln).width <= maxW)) break;
  }
  return { size, lines };
}

function strip(ctx, w, h, right) {
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = C.paper;
  ctx.font = `600 22px ${MONO}`;
  ctx.textBaseline = 'middle';
  spaced(ctx, 'FORM HC-1 (REV. 12/26)', M, h - 28, 2.5);
  spaced(ctx, right, w - M, h - 28, 2.5, 'right');
  ctx.textBaseline = 'alphabetic';
}

function dial(ctx, level, ox, oy, s) {
  const d = DIAL;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);
  const rad = (deg) => (deg * Math.PI) / 180;
  for (let i = 0; i < 5; i++) {
    const [a0, a1] = dialSegment(i);
    ctx.beginPath();
    ctx.arc(d.cx, d.cy, d.ro, rad(-a0), rad(-a1), false);
    const [ix, iy] = dialPoint(a1, d.ri);
    ctx.lineTo(ix, iy);
    ctx.arc(d.cx, d.cy, d.ri, rad(-a1), rad(-a0), true);
    ctx.closePath();
    ctx.fillStyle = i === level ? C.hi : C.card;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = i === level ? 4 : 2.5;
    ctx.stroke();
    const [nx, ny] = dialPoint(180 - 36 * (i + 0.5), (d.ro + d.ri) / 2);
    ctx.fillStyle = C.ink;
    ctx.font = `600 ${i === level ? 26 : 21}px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(i), nx, ny + 8);
  }
  ctx.lineWidth = 2;
  for (let k = 0; k <= 20; k++) {
    const a = 180 - 9 * k;
    const [x0, y0] = dialPoint(a, d.ro + 4);
    const [x1, y1] = dialPoint(a, d.ro + (k % 4 === 0 ? 14 : 9));
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(d.cx, d.cy);
  ctx.rotate(rad(needleAngle(level)));
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.lineTo(0, -needleLength(d));
  ctx.lineTo(7, 0);
  ctx.closePath();
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(d.cx, d.cy, 14, 0, Math.PI * 2);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(d.cx, d.cy, 5, 0, Math.PI * 2);
  ctx.fillStyle = C.red;
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.restore();
}

// Stamp footprint after the -8deg turn, per unit of scale (used to keep it inside the margins).
const STAMP = { w: 340, h: 132, bw: 355, bh: 178 };

function stamp(ctx, cx, cy, s, rand) {
  // Drawn on an offscreen canvas, specks knocked out for uneven ink, then rotated on.
  const { w: sw, h: sh } = STAMP;
  const off = document.createElement('canvas');
  off.width = Math.ceil(sw * s);
  off.height = Math.ceil(sh * s);
  const o = off.getContext('2d');
  o.scale(s, s);
  o.strokeStyle = C.red;
  o.fillStyle = C.red;
  o.lineWidth = 7;
  o.beginPath();
  if (o.roundRect) o.roundRect(5, 5, 330, 122, 10);
  else o.rect(5, 5, 330, 122);
  o.stroke();
  o.lineWidth = 2.5;
  o.beginPath();
  if (o.roundRect) o.roundRect(16, 16, 308, 100, 5);
  else o.rect(16, 16, 308, 100);
  o.stroke();
  o.textAlign = 'center';
  fitSpaced(o, 'REVIEWED BY NOBODY', 3, 256, 600, 16, MONO);
  spaced(o, 'REVIEWED BY NOBODY', 170, 43, 3, 'center');
  fitSpaced(o, 'NOT A DIAGNOSIS', 1.2, 276, 900, 34, SERIF);
  spaced(o, 'NOT A DIAGNOSIS', 170, 84, 1.2, 'center');
  fitSpaced(o, 'FORM HC-1 · REV. 12/26', 2.2, 256, 600, 16, MONO);
  spaced(o, 'FORM HC-1 · REV. 12/26', 170, 106, 2.2, 'center');
  o.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 900; i++) {
    o.globalAlpha = 0.35 + rand() * 0.65;
    o.beginPath();
    o.arc(rand() * sw, rand() * sh, 0.4 + rand() * 1.5, 0, Math.PI * 2);
    o.fill();
  }
  o.globalAlpha = 0.28;
  o.fillRect(0, sh * 0.62, sw, 6);
  o.globalAlpha = 0.18;
  o.fillRect(sw * 0.55, 0, 18, sh);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((-8 * Math.PI) / 180);
  ctx.globalAlpha = 0.92;
  ctx.drawImage(off, (-sw * s) / 2, (-sh * s) / 2);
  ctx.restore();
}

function siteUrl() {
  const path = location.pathname.replace(/[^/]*$/, '');
  return `${location.host}${path}`.replace(/\/$/, '');
}

function dashed(ctx, y, x0 = M, x1 = W - M) {
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x1, y);
  ctx.stroke();
  ctx.setLineDash([]);
}

/** Five chunky segments. Filled up to and including `step`; spicy steps (3-4) in red. */
function segBar(ctx, x, y, w, h, step, hatched = false) {
  const gap = Math.max(6, Math.round(h / 4));
  const sw = (w - gap * 4) / 5;
  const fill = step >= 3 ? C.red : C.ink;
  for (let k = 0; k < 5; k++) {
    const sx = x + k * (sw + gap);
    ctx.lineWidth = 2;
    if (k <= step) {
      if (hatched) {
        ctx.fillStyle = C.card;
        ctx.fillRect(sx, y, sw, h);
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx, y, sw, h);
        ctx.clip();
        ctx.strokeStyle = fill;
        ctx.lineWidth = Math.max(3, h / 6);
        for (let t = -h; t < sw + h; t += Math.max(9, h / 2.6)) {
          ctx.beginPath();
          ctx.moveTo(sx + t, y + h);
          ctx.lineTo(sx + t + h, y);
          ctx.stroke();
        }
        ctx.restore();
        ctx.strokeStyle = fill;
        ctx.lineWidth = 3;
        ctx.strokeRect(sx + 1.5, y + 1.5, sw - 3, h - 3);
      } else {
        ctx.fillStyle = fill;
        ctx.fillRect(sx, y, sw, h);
      }
    } else {
      ctx.fillStyle = C.card;
      ctx.fillRect(sx, y, sw, h);
      ctx.strokeStyle = C.rule;
      ctx.strokeRect(sx + 1, y + 1, sw - 2, h - 2);
    }
  }
}

/** Highlighter swipe behind each line of a headline, then the text. */
function headline(ctx, lines, size, x, top, lh) {
  ctx.font = `900 ${size}px ${SERIF}`;
  lines.forEach((ln, i) => {
    const base = top + size * 0.86 + i * lh;
    const w = ctx.measureText(ln).width;
    ctx.fillStyle = C.hi;
    ctx.fillRect(x - 10, base - size * 0.74, w + 20, size * 0.94);
    ctx.fillStyle = C.ink;
    ctx.fillText(ln, x + 0, base);
  });
}

/** The bottom block every card shares: Your turn + URL, the stamp, the footer. */
function bottom(ctx, H, rand, example) {
  const footY = H - 80;
  const ruleY = H - 124;
  ctx.fillStyle = C.ink;
  ctx.fillRect(M, ruleY, W - 2 * M, 3);
  ctx.font = `600 22px ${MONO}`;
  spaced(ctx, example ? 'EXAMPLE RESULT · NOT A DIAGNOSIS' : 'NOT A DIAGNOSIS · JUST A JOKE QUIZ', M, footY, 2);

  const s = 0.8;
  const cx = W - M - (STAMP.bw * s) / 2;
  const cy = ruleY - 22 - (STAMP.bh * s) / 2;
  stamp(ctx, cx, cy, s, rand);

  const textW = cx - (STAMP.bw * s) / 2 - 24 - M;
  ctx.fillStyle = C.ink;
  const turnPx = fitLine(ctx, 'Your turn →', textW, 'italic 900', 60, SERIF, 36);
  ctx.font = `italic 900 ${turnPx}px ${SERIF}`;
  ctx.fillText('Your turn →', M, ruleY - 74);
  fitLine(ctx, siteUrl(), textW, '600', 26, MONO, 18);
  ctx.fillStyle = C.soft;
  ctx.fillText(siteUrl(), M, ruleY - 34);
  return cy - (STAMP.bh * s) / 2; // top of the bottom block
}

function wordmark(ctx, y, size) {
  ctx.fillStyle = C.ink;
  ctx.font = `900 ${size}px ${SERIF}`;
  ctx.fillText('How Crazy Am I?', M, y);
}

async function toResult(canvas) {
  const blob = await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('toBlob failed'))), 'image/png'));
  return { blob, url: URL.createObjectURL(blob) };
}

function newCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');
  return { canvas, ctx };
}

const seedOf = (f) => f.level * 1e6 + f.steps.reduce((a, s) => a * 5 + s, 0) + 7;

/**
 * Single-form card. opts: { size: 'post'|'story', level, steps, flag: {line}, kicker, example }.
 * Resolves with { blob, url }.
 */
export async function buildShareCard(opts) {
  await fontsReady();
  const story = opts.size === 'story';
  const H = SIZES[story ? 'story' : 'post'];
  const { canvas, ctx } = newCanvas(W, H);
  const rand = rng(seedOf(opts));
  const lv = LEVELS[opts.level];
  const innerW = W - 2 * M;

  paper(ctx, rand, W, H);
  strip(ctx, W, 112, 'RESULTS SHEET');
  const blockTop = bottom(ctx, H, rand, opts.example);

  // Measure everything, then spread the spare room into the gaps.
  const wmSize = story ? 52 : 40;
  const kickSize = story ? 28 : 24;
  const dialS = story ? 0.86 : 0.66;
  const rowH = story ? 84 : 58;
  const barH = story ? 40 : 30;
  const nameSize = story ? 30 : 25;
  const minGap = story ? 30 : 22;
  const gaps = 6;

  const kickPx = fitSpaced(ctx, `${opts.kicker} …`, 3, innerW, 600, kickSize, MONO, 16);
  const colX = M + DIAL.w * dialS + 30;
  const colW = W - M - colX;
  const funny = fitWrap(ctx, lv.funny, colW, story ? [64, 56, 50] : [52, 46, 40, 36], 2, (px) => `italic 900 ${px}px ${SERIF}`);
  ctx.font = `400 ${story ? 24 : 21}px ${MONO}`;
  const real = wrap(ctx, `Real label: ${lv.real}`, colW);
  const levelTextH = 34 + funny.lines.length * funny.size * 1.06 + 14 + real.length * (story ? 32 : 28);
  const levelH = Math.max(DIAL.h * dialS, levelTextH);
  const barsH = 34 + rowH * 6;
  const fixed = wmSize + kickPx + levelH + barsH + 4; // + rules

  const headSizes = story ? [124, 116, 108, 100, 92, 84, 76, 68, 60] : [104, 96, 88, 80, 72, 66, 60, 54, 48];
  const avail = blockTop - 112;
  let head = null;
  for (let i = 0; i < headSizes.length; i++) {
    const h = fitWrap(ctx, opts.flag.line, innerW - 20, headSizes.slice(i), story ? 5 : 4, (px) => `900 ${px}px ${SERIF}`);
    const hh = h.lines.length * h.size * 1.06;
    if (fixed + hh + minGap * gaps <= avail || i === headSizes.length - 1) {
      head = { ...h, h: hh };
      break;
    }
  }
  const gap = Math.min((avail - fixed - head.h) / gaps, story ? 90 : 56);
  // Any room beyond the gap cap sits above the bottom block.
  let y = 112 + gap;

  wordmark(ctx, y + wmSize * 0.8, wmSize);
  y += wmSize + gap * 0.6;
  ctx.font = `600 ${kickPx}px ${MONO}`;
  ctx.fillStyle = C.red;
  spaced(ctx, `${opts.kicker} …`, M, y + kickPx * 0.8, 3);
  y += kickPx + gap * 0.5;
  headline(ctx, head.lines, head.size, M + 10, y, head.size * 1.06);
  y += head.h + gap;
  dashed(ctx, y);
  y += gap;

  // Level row: mini dial, then level, funny label, real label.
  dial(ctx, opts.level, M - 6, y + (levelH - DIAL.h * dialS) / 2, dialS);
  let ty = y + (levelH - levelTextH) / 2 + 26;
  ctx.fillStyle = C.ink;
  ctx.font = `600 ${story ? 26 : 22}px ${MONO}`;
  spaced(ctx, `LEVEL ${opts.level} OF 4`, colX, ty, 2.5);
  ty += 8;
  ctx.font = `italic 900 ${funny.size}px ${SERIF}`;
  funny.lines.forEach((ln) => {
    ty += funny.size * 1.06;
    ctx.fillText(ln, colX, ty - funny.size * 0.2);
  });
  ty += 14;
  ctx.font = `400 ${story ? 24 : 21}px ${MONO}`;
  ctx.fillStyle = C.soft;
  real.forEach((ln) => {
    ty += story ? 32 : 28;
    ctx.fillText(ln, colX, ty - 6);
  });
  y += levelH + gap;
  dashed(ctx, y);
  y += gap * 0.8;

  // Six chunky labelled bars.
  ctx.fillStyle = C.ink;
  ctx.font = `600 ${story ? 22 : 19}px ${MONO}`;
  spaced(ctx, 'SIX TRAIT DOMAINS · STEP 0 TO 4', M, y + 18, 2);
  y += 34;
  const nameW = story ? 352 : 318;
  const bandW = story ? 150 : 130;
  const bx = M + nameW + 12;
  const bw = W - M - bandW - 16 - bx;
  DOMAINS.forEach((d, i) => {
    const st = opts.steps[i];
    const mid = y + rowH / 2;
    ctx.fillStyle = C.ink;
    const px = fitLine(ctx, d.name, nameW, 600, nameSize, SANS, 18);
    ctx.font = `600 ${px}px ${SANS}`;
    ctx.fillText(d.name, M, mid + px * 0.35);
    segBar(ctx, bx, mid - barH / 2, bw, barH, st);
    ctx.font = `600 ${story ? 22 : 20}px ${MONO}`;
    ctx.fillStyle = st >= 3 ? C.red : C.soft;
    ctx.textAlign = 'right';
    ctx.fillText(BAND_WORDS[st].toUpperCase(), W - M, mid + 7);
    ctx.textAlign = 'left';
    y += rowH;
  });

  return toResult(canvas);
}

/**
 * Two forms side by side. opts: { size, a, b, names: {a, b}, lines: [..], example }.
 * No winner, no totals.
 */
export async function buildCompareCard(opts) {
  await fontsReady();
  const story = opts.size === 'story';
  const H = SIZES[story ? 'story' : 'post'];
  const { canvas, ctx } = newCanvas(W, H);
  const rand = rng(seedOf(opts.a) ^ seedOf(opts.b));
  const innerW = W - 2 * M;

  paper(ctx, rand, W, H);
  strip(ctx, W, 112, 'TWO FORMS');
  const blockTop = bottom(ctx, H, rand, opts.example);

  const wmSize = story ? 52 : 40;
  const kickPx = story ? 28 : 24;
  const colGap = 40;
  const colW = (innerW - colGap) / 2;
  const dialS = story ? 0.7 : 0.5;
  const rowH = story ? 104 : 66;
  const barH = story ? 28 : 20;
  const minGap = story ? 30 : 20;
  const gaps = 6;

  // Column blocks: name, dial, level, funny. A long name shrinks to fit its column,
  // but both columns keep the same name box so the dials and levels stay level.
  const nameBox = story ? 52 : 42;
  const col = [opts.a, opts.b].map((f, k) => {
    const name = k ? opts.names.b : opts.names.a;
    const namePx = fitLine(ctx, name, colW, 900, nameBox, SERIF, 24);
    const funny = fitWrap(ctx, LEVELS[f.level].funny, colW, story ? [40, 36, 32] : [32, 28, 26], 2, (px) => `italic 900 ${px}px ${SERIF}`);
    const h = nameBox + 14 + DIAL.h * dialS + 12 + 30 + funny.lines.length * funny.size * 1.08;
    return { f, name, namePx, funny, h };
  });
  const colsH = Math.max(col[0].h, col[1].h);
  const legendH = 40;
  const barsH = legendH + rowH * 6;
  const fixed = wmSize + kickPx + colsH + barsH + 4;

  const sizes = story ? [84, 76, 68, 60, 54, 48] : [68, 62, 56, 50, 46, 42, 38];
  const minHead = story ? 60 : 46;
  const avail = blockTop - 112;
  // Try each compare line in order; take the first that fits at a readable size.
  // If none does, fall back to the shortest line at whatever size fits.
  const fitHead = (text, floor) => {
    for (let i = 0; i < sizes.length; i++) {
      const h = fitWrap(ctx, text, innerW - 20, sizes.slice(i), story ? 4 : 3, (px) => `900 ${px}px ${SERIF}`);
      const hh = h.lines.length * h.size * 1.08;
      if (fixed + hh + minGap * gaps <= avail && h.size >= floor) return { ...h, h: hh };
    }
    return null;
  };
  let head = null;
  for (const text of opts.lines) {
    head = fitHead(text, minHead);
    if (head) break;
  }
  if (!head) {
    const shortest = [...opts.lines].sort((p, q) => p.length - q.length)[0];
    head = fitHead(shortest, 0);
    if (!head) {
      const h = fitWrap(ctx, shortest, innerW - 20, [sizes[sizes.length - 1]], 3, (px) => `900 ${px}px ${SERIF}`);
      head = { ...h, h: h.lines.length * h.size * 1.08 };
    }
  }
  const gap = Math.min((avail - fixed - head.h) / gaps, story ? 90 : 50);
  let y = 112 + gap;

  wordmark(ctx, y + wmSize * 0.8, wmSize);
  y += wmSize + gap * 0.6;
  ctx.fillStyle = C.red;
  fitSpaced(ctx, 'TWO FORMS, SIDE BY SIDE …', 3, innerW, 600, kickPx, MONO, 16);
  spaced(ctx, 'TWO FORMS, SIDE BY SIDE …', M, y + kickPx * 0.8, 3);
  y += kickPx + gap * 0.5;
  headline(ctx, head.lines, head.size, M + 10, y, head.size * 1.08);
  y += head.h + gap;
  dashed(ctx, y);
  y += gap;

  col.forEach((c, k) => {
    const x = M + k * (colW + colGap);
    let cy = y + nameBox * 0.8;
    ctx.fillStyle = C.ink;
    ctx.font = `900 ${c.namePx}px ${SERIF}`;
    ctx.fillText(c.name, x, cy);
    cy += 14;
    dial(ctx, c.f.level, x - 4, cy, dialS);
    cy += DIAL.h * dialS + 12 + 22;
    ctx.font = `600 ${story ? 24 : 20}px ${MONO}`;
    spaced(ctx, `LEVEL ${c.f.level} OF 4`, x, cy, 2.5);
    ctx.font = `italic 900 ${c.funny.size}px ${SERIF}`;
    c.funny.lines.forEach((ln) => {
      cy += c.funny.size * 1.08;
      ctx.fillText(ln, x, cy);
    });
  });
  // A thin divider between the two columns.
  ctx.fillStyle = C.rule;
  ctx.fillRect(M + colW + colGap / 2 - 1, y, 2, colsH);
  y += colsH + gap;
  dashed(ctx, y);
  y += gap * 0.8;

  // Legend: solid is the first form, striped the second.
  const sw = story ? 56 : 44;
  const lgH = story ? 26 : 20;
  ctx.font = `600 ${story ? 24 : 20}px ${SANS}`;
  let lx = M;
  [[opts.names.a, false], [opts.names.b, true]].forEach(([name, hatch]) => {
    segLegend(ctx, lx, y + 4, sw, lgH, hatch);
    ctx.fillStyle = C.ink;
    ctx.fillText(name, lx + sw + 12, y + 4 + lgH * 0.8);
    lx += sw + 12 + ctx.measureText(name).width + 36;
  });
  y += legendH;

  const nameW = story ? 300 : 270;
  const bandW = story ? 132 : 112;
  const bx = M + nameW + 12;
  const bw = W - M - bandW - 14 - bx;
  DOMAINS.forEach((d, i) => {
    const mid = y + rowH / 2;
    ctx.fillStyle = C.ink;
    const words = d.name.split(' ');
    const twoLine = words.length > 1 && fitLine(ctx, d.name, nameW, 600, story ? 28 : 23, SANS, 10) < (story ? 26 : 22);
    const px = twoLine ? (story ? 26 : 22) : fitLine(ctx, d.name, nameW, 600, story ? 28 : 23, SANS, 18);
    ctx.font = `600 ${px}px ${SANS}`;
    if (twoLine) {
      ctx.fillText(words[0], M, mid - 4);
      ctx.fillText(words.slice(1).join(' '), M, mid - 4 + px * 1.1);
    } else ctx.fillText(d.name, M, mid + px * 0.35);
    const ya = mid - barH - 3;
    const yb = mid + 3;
    segBar(ctx, bx, ya, bw, barH, opts.a.steps[i]);
    segBar(ctx, bx, yb, bw, barH, opts.b.steps[i], true);
    ctx.font = `600 ${story ? 20 : 17}px ${MONO}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = opts.a.steps[i] >= 3 ? C.red : C.soft;
    ctx.fillText(BAND_WORDS[opts.a.steps[i]].toUpperCase(), W - M, ya + barH * 0.78);
    ctx.fillStyle = opts.b.steps[i] >= 3 ? C.red : C.soft;
    ctx.fillText(BAND_WORDS[opts.b.steps[i]].toUpperCase(), W - M, yb + barH * 0.78);
    ctx.textAlign = 'left';
    y += rowH;
  });

  return toResult(canvas);
}

function segLegend(ctx, x, y, w, h, hatched) {
  if (!hatched) {
    ctx.fillStyle = C.ink;
    ctx.fillRect(x, y, w, h);
    return;
  }
  ctx.fillStyle = C.card;
  ctx.fillRect(x, y, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  for (let t = -h; t < w + h; t += 8) {
    ctx.beginPath();
    ctx.moveTo(x + t, y + h);
    ctx.lineTo(x + t + h, y);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
}

/** The 1200x630 link-preview image (assets/og-card.png). Returns a PNG data URL. */
export async function ogCardDataUrl() {
  await fontsReady();
  const OW = 1200;
  const OH = 630;
  const m = 72;
  const { canvas, ctx } = newCanvas(OW, OH);
  const rand = rng(1226);
  paper(ctx, rand, OW, OH);
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 0, OW, 104);
  ctx.fillStyle = C.paper;
  ctx.font = `600 22px ${MONO}`;
  ctx.textBaseline = 'middle';
  spaced(ctx, 'FORM HC-1 (REV. 12/26)', m, 76, 2.5);
  spaced(ctx, 'TRAIT QUESTIONNAIRE', OW - m, 76, 2.5, 'right');
  ctx.textBaseline = 'alphabetic';

  // Title with a highlighter swipe on "Crazy".
  // The title keeps clear of the stamp in the top-right corner.
  const tpx = fitLine(ctx, 'How Crazy Am I?', 740, 900, 104, SERIF, 60);
  ctx.font = `900 ${tpx}px ${SERIF}`;
  const a = 'How ';
  const b = 'Crazy';
  const c = ' Am I?';
  const wa = ctx.measureText(a).width;
  const wb = ctx.measureText(b).width;
  const ty = 250;
  ctx.fillStyle = C.hi;
  ctx.fillRect(m + wa - 8, ty - tpx * 0.75, wb + 16, tpx * 0.94);
  ctx.fillStyle = C.ink;
  ctx.fillText(a, m, ty);
  ctx.fillText(b, m + wa, ty);
  ctx.fillText(c, m + wa + wb, ty);

  ctx.font = `600 24px ${MONO}`;
  ctx.fillStyle = C.red;
  spaced(ctx, 'YOUR FORM WILL BE FLAGGED FOR …', m, 316, 3);

  ctx.fillStyle = C.ink;
  ctx.font = `italic 900 60px ${SERIF}`;
  ctx.fillText('52 questions. Your turn.', m, 412);
  ctx.font = `400 26px ${SANS}`;
  ctx.fillStyle = C.soft;
  ctx.fillText('A joke quiz about personality. Nothing leaves your browser.', m, 462);

  ctx.fillStyle = C.ink;
  ctx.fillRect(m, OH - 112, OW - 2 * m, 3);
  ctx.font = `600 22px ${MONO}`;
  spaced(ctx, 'NOT A DIAGNOSIS · JUST A JOKE QUIZ', m, OH - 72, 2);

  dial(ctx, 2, OW - m - DIAL.w * 0.8 + 6, OH - 112 - 24 - DIAL.h * 0.8, 0.8);
  stamp(ctx, OW - m - (STAMP.bw * 0.78) / 2, 196, 0.78, rand);
  return canvas.toDataURL('image/png');
}
