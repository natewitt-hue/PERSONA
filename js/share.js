// 1080x1350 share card drawn on a canvas, after the site's own fonts have loaded.
// Uses the same geometry as the on-page SVG charts so the two always agree.
import { DOMAINS } from './items.js';
import { DIAL, RADAR, dialPoint, dialSegment, needleAngle, needleLength, radarPoint, radarAngle, stepRadius } from './charts.js';

const W = 1080;
const H = 1350;
// Safe margin: no text is drawn within 60px of any card edge.
const M = 64;
const C = { paper: '#F4EFE6', card: '#FAF7F1', ink: '#1C1B19', soft: '#4A4741', red: '#B8322A', hi: '#FFE45C' };
const SERIF = "'Fraunces', Georgia, serif";
const MONO = "'IBM Plex Mono', Consolas, monospace";
const SANS = "'IBM Plex Sans', 'Segoe UI', sans-serif";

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

function paper(ctx, rand) {
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  // Grain: a few thousand faint specks.
  for (let i = 0; i < 5000; i++) {
    ctx.fillStyle = rand() < 0.5 ? 'rgba(28,27,25,0.05)' : 'rgba(255,255,255,0.35)';
    ctx.fillRect(rand() * W, rand() * H, 1.6, 1.6);
  }
}

function spaced(ctx, text, x, y, spacing, align = 'left') {
  // letterSpacing is not everywhere yet; draw glyph by glyph.
  const widths = [...text].map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (text.length - 1);
  let cx = align === 'right' ? x - total : align === 'center' ? x - total / 2 : x;
  const prev = ctx.textAlign;
  ctx.textAlign = 'left';
  [...text].forEach((ch, i) => {
    ctx.fillText(ch, cx, y);
    cx += widths[i] + spacing;
  });
  ctx.textAlign = prev;
  return total;
}

function spacedWidth(ctx, text, spacing) {
  return [...text].reduce((a, ch) => a + ctx.measureText(ch).width, 0) + spacing * (text.length - 1);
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

function strip(ctx) {
  ctx.fillStyle = C.ink;
  ctx.fillRect(0, 0, W, 112);
  ctx.fillStyle = C.paper;
  ctx.font = `600 22px ${MONO}`;
  ctx.textBaseline = 'middle';
  spaced(ctx, 'FORM HC-1 (REV. 12/26)', M, 86, 2.5);
  spaced(ctx, 'RESULTS SHEET', W - M, 86, 2.5, 'right');
  ctx.textBaseline = 'alphabetic';
}

function title(ctx, rand) {
  ctx.fillStyle = C.ink;
  ctx.font = `900 84px ${SERIF}`;
  const x = M;
  const y = 214;
  const a = 'How ';
  const b = 'crazy';
  const c = ' am I?';
  ctx.fillText(a, x, y);
  const wa = ctx.measureText(a).width;
  ctx.font = `italic 900 84px ${SERIF}`;
  ctx.fillText(b, x + wa, y);
  const wb = ctx.measureText(b).width;
  ctx.font = `900 84px ${SERIF}`;
  ctx.fillText(c, x + wa + wb, y);
  // Red pen loop around "crazy", drawn twice slightly off for a hand-made look.
  ctx.strokeStyle = C.red;
  ctx.lineCap = 'round';
  const cx = x + wa + wb / 2;
  const cy = y - 30;
  for (let k = 0; k < 2; k++) {
    ctx.lineWidth = k ? 3 : 5;
    ctx.beginPath();
    ctx.ellipse(cx + (rand() - 0.5) * 6, cy + (rand() - 0.5) * 4, wb / 2 + 8 + k * 3, 46 - k * 3, -0.06 + k * 0.05, 0.2, Math.PI * 2 + 0.45);
    ctx.stroke();
  }
  ctx.font = `400 24px ${SANS}`;
  ctx.fillStyle = C.soft;
  ctx.fillText('A deeply unserious quiz about a serious change to the DSM.', x, y + 50);
}

function fieldLabel(ctx, text, x, y) {
  ctx.font = `600 20px ${MONO}`;
  ctx.fillStyle = C.ink;
  spaced(ctx, text.toUpperCase(), x, y, 2);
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
    ctx.fillStyle = i === level ? C.hi : C.paper;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = i === level ? 3 : 2;
    ctx.stroke();
    const [nx, ny] = dialPoint(180 - 36 * (i + 0.5), (d.ro + d.ri) / 2);
    ctx.fillStyle = C.ink;
    ctx.font = `600 ${i === level ? 21 : 17}px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(i), nx, ny + 6);
  }
  ctx.lineWidth = 1.5;
  for (let k = 0; k <= 20; k++) {
    const a = 180 - 9 * k;
    const [x0, y0] = dialPoint(a, d.ro + 4);
    const [x1, y1] = dialPoint(a, d.ro + (k % 4 === 0 ? 14 : 9));
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
  // Needle.
  ctx.save();
  ctx.translate(d.cx, d.cy);
  ctx.rotate(rad(needleAngle(level)));
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(0, -needleLength(d));
  ctx.lineTo(6, 0);
  ctx.closePath();
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(d.cx, d.cy, 13, 0, Math.PI * 2);
  ctx.fillStyle = C.ink;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(d.cx, d.cy, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = C.red;
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.restore();
}

function radar(ctx, steps, bands, ox, oy, s, serious) {
  const hot = (st) => st >= 3 && !serious;
  const g = RADAR;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);
  const poly = (r) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const [x, y] = radarPoint(i, r);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.closePath();
  };
  ctx.strokeStyle = C.ink;
  for (let ring = 1; ring <= 5; ring++) {
    poly((g.r * ring) / 5);
    ctx.globalAlpha = ring === 5 ? 1 : 0.28;
    ctx.lineWidth = ring === 5 ? 1.5 : 1;
    ctx.stroke();
  }
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const [x, y] = radarPoint(i, g.r);
    ctx.beginPath();
    ctx.moveTo(g.cx, g.cy);
    ctx.lineTo(x, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.beginPath();
  steps.forEach((st, i) => {
    const [x, y] = radarPoint(i, stepRadius(st));
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = C.hi;
  ctx.globalAlpha = 0.9;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  steps.forEach((st, i) => {
    const [x, y] = radarPoint(i, stepRadius(st));
    ctx.beginPath();
    ctx.arc(x, y, hot(st) ? 7 : 5, 0, Math.PI * 2);
    ctx.fillStyle = hot(st) ? C.red : C.ink;
    ctx.fill();
    if (hot(st)) { ctx.lineWidth = 2; ctx.stroke(); }
  });
  DOMAINS.forEach((dom, i) => {
    const c = Math.cos(radarAngle(i));
    const [x, y] = radarPoint(i, g.labelR);
    ctx.textAlign = c > 0.3 ? 'left' : c < -0.3 ? 'right' : 'center';
    const words = dom.name.split(' ');
    const lines = i === 0 && words.length > 1 ? words : [dom.name];
    // Sizes are in radar units, chosen so they print at about 20px and 16px on the card.
    const fn = 20 / s;
    const fb = 16 / s;
    const lh = fn * 1.1;
    let y0;
    if (i === 0) y0 = y - 8 - lh * lines.length - fb;
    else if (i === 3) y0 = y + fn + 2;
    else y0 = y - 4;
    ctx.fillStyle = C.ink;
    ctx.font = `600 ${fn}px ${SANS}`;
    lines.forEach((ln, k) => ctx.fillText(ln, x, y0 + k * lh));
    ctx.fillStyle = hot(steps[i]) ? C.red : C.soft;
    ctx.font = `${hot(steps[i]) ? 600 : 400} ${fb}px ${MONO}`;
    ctx.fillText(bands[i].toUpperCase(), x, y0 + lh * (lines.length - 1) + fb * 1.3);
  });
  ctx.textAlign = 'left';
  ctx.restore();
}

function stamp(ctx, cx, cy, s, rand) {
  // Draw on an offscreen canvas, knock out specks for uneven ink, then rotate onto the card.
  const sw = 340;
  const sh = 132;
  const off = document.createElement('canvas');
  off.width = Math.ceil(sw * s);
  off.height = Math.ceil(sh * s);
  const o = off.getContext('2d');
  o.scale(s, s);
  o.strokeStyle = C.red;
  o.fillStyle = C.red;
  o.lineWidth = 7;
  o.beginPath();
  o.roundRect ? o.roundRect(5, 5, 330, 122, 10) : o.rect(5, 5, 330, 122);
  o.stroke();
  o.lineWidth = 2.5;
  o.beginPath();
  o.roundRect ? o.roundRect(16, 16, 308, 100, 5) : o.rect(16, 16, 308, 100);
  o.stroke();
  o.textAlign = 'center';
  // Every line is measured and stepped down until it sits inside the inner border (16..324)
  // with at least 14 units of air each side.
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
  // A couple of faded streaks, as if the pad was running dry.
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

/** Draw the card and resolve with { blob, url } (an object URL for the PNG). */
export async function buildShareCard(r) {
  await fontsReady();
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas');
  const seed = r.level * 1e6 + r.steps.reduce((a, s) => a * 5 + s, 0) + 7;
  const rand = rng(seed);

  paper(ctx, rand);
  strip(ctx);
  title(ctx, rand);

  // Ruled line under the title block.
  ctx.fillStyle = C.ink;
  ctx.fillRect(M, 290, W - 2 * M, 3);

  // Field 01: dial on the left, labels on the right.
  fieldLabel(ctx, 'Field 01 · Functioning', M, 336);
  dial(ctx, r.level, 40, 338, 1.45);
  const rx = 560;
  const colW = W - M - rx;
  ctx.font = `600 24px ${MONO}`;
  ctx.fillStyle = C.ink;
  if (r.serious) {
    // Levels 3-4: plain type, no funny label.
    spaced(ctx, `LEVEL ${r.level} OF 4`, rx, 404, 2.5);
    ctx.font = `600 18px ${MONO}`;
    ctx.fillStyle = C.soft;
    spaced(ctx, 'PROPOSAL’S LABEL', rx, 446, 2);
    const real = fitWrap(ctx, r.levelInfo.real, colW, [56, 48, 42], 2, (px) => `700 ${px}px ${SERIF}`);
    ctx.fillStyle = C.ink;
    const rlh = Math.round(real.size * 1.08);
    real.lines.forEach((ln, i) => ctx.fillText(ln, rx, 500 + i * rlh));
    ctx.font = `400 24px ${SANS}`;
    ctx.fillStyle = C.soft;
    const note = wrap(ctx, 'A joke quiz with made-up scoring. Not a diagnosis.', colW);
    const ny = 500 + (real.lines.length - 1) * rlh + 46;
    note.forEach((ln, i) => ctx.fillText(ln, rx, ny + i * 32));
  } else {
    spaced(ctx, `LEVEL ${r.level} OF 4`, rx, 410, 2.5);
    const funny = fitWrap(ctx, r.levelInfo.funny, colW, [66, 58, 50, 44], 2, (px) => `italic 900 ${px}px ${SERIF}`);
    const flh = Math.round(funny.size * 1.06);
    funny.lines.forEach((ln, i) => ctx.fillText(ln, rx, 482 + i * flh));
    ctx.font = `400 22px ${MONO}`;
    ctx.fillStyle = C.soft;
    const real = wrap(ctx, `Real label: ${r.levelInfo.real}`, colW);
    const ry = 482 + (funny.lines.length - 1) * flh + 46;
    real.forEach((ln, i) => ctx.fillText(ln, rx, ry + i * 30));
  }

  // Dashed rule.
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(M, 650);
  ctx.lineTo(W - M, 650);
  ctx.stroke();
  ctx.setLineDash([]);

  // Field 02: radar, with the same band words the page shows.
  fieldLabel(ctx, 'Field 02 · Six trait domains', M, 694);
  const rs = 0.92;
  radar(ctx, r.steps, r.bands, (W - RADAR.w * rs) / 2, 732, rs, r.serious);

  // Share line on a highlighter swipe, in the box left of the stamp. Long lines
  // step the size down until they fit the box.
  const boxTop = 1128;
  const boxH = 112;
  const boxW = 600;
  let size = 46;
  let lines = [];
  for (size of [46, 40, 34, 30, 26]) {
    ctx.font = `700 ${size}px ${SERIF}`;
    lines = wrap(ctx, r.line, boxW);
    if (lines.length * size * 1.2 <= boxH && lines.every((ln) => ctx.measureText(ln).width <= boxW)) break;
  }
  const lh = Math.round(size * 1.2);
  lines.forEach((ln, i) => {
    const y = boxTop + size + i * lh;
    const w = ctx.measureText(ln).width;
    ctx.fillStyle = C.hi;
    ctx.fillRect(M, y - size * 0.82, w + 24, size * 1.08);
    ctx.fillStyle = C.ink;
    ctx.fillText(ln, M + 12, y);
  });

  // Footer.
  ctx.fillStyle = C.ink;
  ctx.fillRect(M, 1250, W - 2 * M, 2);
  ctx.font = `600 22px ${MONO}`;
  const foot = r.example ? 'EXAMPLE RESULT · NOT A DIAGNOSIS' : 'NOT A DIAGNOSIS · JUST A JOKE QUIZ';
  ctx.fillText(foot, M, 1280);
  const urlW = W - 2 * M - ctx.measureText(foot).width - 28;
  let upx = 22;
  ctx.font = `400 ${upx}px ${MONO}`;
  while (upx > 14 && ctx.measureText(siteUrl()).width > urlW) {
    upx -= 1;
    ctx.font = `400 ${upx}px ${MONO}`;
  }
  ctx.fillStyle = C.soft;
  ctx.textAlign = 'right';
  ctx.fillText(siteUrl(), W - M, 1280);
  ctx.textAlign = 'left';

  stamp(ctx, 864, 1160, 0.88, rand);

  const blob = await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('toBlob failed'))), 'image/png'));
  return { blob, url: URL.createObjectURL(blob) };
}
