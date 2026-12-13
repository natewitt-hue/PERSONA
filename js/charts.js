// Hand-drawn SVG dial (level 0-4). Geometry helpers are exported so the canvas
// share card draws the same shape. The six domains are drawn as labelled bars
// (in results.js and share.js), not a radar: bars read at a glance on a phone.

const NS = 'http://www.w3.org/2000/svg';

export const DIAL = { w: 320, h: 206, cx: 160, cy: 172, ro: 142, ri: 90, gap: 1.4 };

/** Point on the dial at math angle a (degrees, 180 = left, 0 = right). */
export function dialPoint(a, r, d = DIAL) {
  const t = (a * Math.PI) / 180;
  return [d.cx + r * Math.cos(t), d.cy - r * Math.sin(t)];
}
/** Start and end math angles of segment i (0-4). */
export function dialSegment(i, d = DIAL) {
  return [180 - 36 * i - d.gap / 2, 180 - 36 * (i + 1) + d.gap / 2];
}
/** Needle rotation in degrees from straight up, pointing at the middle of the level's segment. */
export const needleAngle = (level) => -90 + 36 * (level + 0.5);
/** The needle stops short of the segments so it never covers the active digit. */
export const needleLength = (d = DIAL) => d.ri - 6;

function svg(tag, attrs = {}, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (parent) parent.appendChild(node);
  return node;
}
const f = (n) => Math.round(n * 100) / 100;

function clearKeepTitle(root) {
  [...root.childNodes].forEach((c) => { if (c.nodeName !== 'title' && c.nodeName !== 'desc') root.removeChild(c); });
}

/** A fresh <svg> with a <title>, for dials made on the fly (compare view). */
export function makeDialSvg(label) {
  const root = svg('svg', { class: 'dial', role: 'img' });
  const t = svg('title', {}, root);
  t.textContent = label;
  return root;
}

/** Draw the dial into an <svg> element. */
export function renderDial(root, level) {
  clearKeepTitle(root);
  const d = DIAL;
  root.setAttribute('viewBox', `0 0 ${d.w} ${d.h}`);

  for (let i = 0; i < 5; i++) {
    const [a0, a1] = dialSegment(i);
    const [x0, y0] = dialPoint(a0, d.ro);
    const [x1, y1] = dialPoint(a1, d.ro);
    const [x2, y2] = dialPoint(a1, d.ri);
    const [x3, y3] = dialPoint(a0, d.ri);
    svg('path', {
      class: `dial__seg${i === level ? ' is-on' : ''}`,
      d: `M${f(x0)} ${f(y0)} A${d.ro} ${d.ro} 0 0 1 ${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)} A${d.ri} ${d.ri} 0 0 0 ${f(x3)} ${f(y3)} Z`,
    }, root);
    const [nx, ny] = dialPoint(180 - 36 * (i + 0.5), (d.ro + d.ri) / 2);
    const num = svg('text', { class: `dial__num${i === level ? ' is-on' : ''}`, x: f(nx), y: f(ny + 6), 'text-anchor': 'middle' }, root);
    num.textContent = String(i);
  }
  // Minor ticks on the outside, like a cheap pressure gauge.
  for (let k = 0; k <= 20; k++) {
    const a = 180 - 9 * k;
    const long = k % 4 === 0 ? 0 : 1;
    const [x0, y0] = dialPoint(a, d.ro + 4);
    const [x1, y1] = dialPoint(a, d.ro + (long ? 9 : 14));
    svg('line', { class: 'dial__tick', x1: f(x0), y1: f(y0), x2: f(x1), y2: f(y1) }, root);
  }
  const capL = svg('text', { class: 'dial__cap', x: d.cx - d.ro + 2, y: d.cy + 24, 'text-anchor': 'start' }, root);
  capL.textContent = 'LITTLE OR NONE';
  const capR = svg('text', { class: 'dial__cap', x: d.cx + d.ro - 2, y: d.cy + 24, 'text-anchor': 'end' }, root);
  capR.textContent = 'SEVERE';

  const needle = svg('g', { class: 'dial__needle' }, root);
  needle.style.setProperty('--needle', `${needleAngle(level)}deg`);
  svg('path', { d: `M${d.cx - 6} ${d.cy} L${d.cx} ${d.cy - needleLength()} L${d.cx + 6} ${d.cy} Z`, fill: '#1C1B19' }, needle);
  svg('circle', { cx: d.cx, cy: d.cy, r: 13, fill: '#1C1B19' }, root);
  svg('circle', { cx: d.cx, cy: d.cy, r: 4.5, fill: '#B8322A' }, root);
}
