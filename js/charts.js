// Hand-drawn SVG dial (level 0-4) and six-domain radar (5 rings).
// Geometry helpers are exported so the canvas share card draws the same shapes.

const NS = 'http://www.w3.org/2000/svg';

export const DIAL = { w: 320, h: 206, cx: 160, cy: 172, ro: 142, ri: 90, gap: 1.4 };
export const RADAR = { w: 500, h: 440, cx: 250, cy: 215, r: 125, labelR: 146 };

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

/** Radar axis angle in radians for domain index i (0 at the top, clockwise). */
export const radarAngle = (i) => ((-90 + 60 * i) * Math.PI) / 180;
export function radarPoint(i, r, g = RADAR) {
  const t = radarAngle(i);
  return [g.cx + r * Math.cos(t), g.cy + r * Math.sin(t)];
}
/** Radius for a domain step 0-4: step 0 sits on ring 1, step 4 on ring 5. */
export const stepRadius = (step, g = RADAR) => (g.r * (step + 1)) / 5;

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

/**
 * Draw the radar into an <svg> element. domains: [{name, code}], steps: [0-4 x6], bands: [string x6].
 * Two label sets are drawn: full names with bands, and short codes. CSS shows the codes on
 * narrow screens so no label renders below 12px; the list under the chart spells them out.
 * In serious mode nothing is marked red.
 */
export function renderRadar(root, domains, steps, bands, serious = false) {
  clearKeepTitle(root);
  const g = RADAR;
  root.setAttribute('viewBox', `0 0 ${g.w} ${g.h}`);

  for (let ring = 1; ring <= 5; ring++) {
    const pts = [0, 1, 2, 3, 4, 5].map((i) => radarPoint(i, (g.r * ring) / 5).map(f).join(',')).join(' ');
    svg('polygon', { class: `radar__ring${ring === 5 ? ' radar__ring--outer' : ''}`, points: pts }, root);
  }
  for (let i = 0; i < 6; i++) {
    const [x, y] = radarPoint(i, g.r);
    svg('line', { class: 'radar__axis', x1: g.cx, y1: g.cy, x2: f(x), y2: f(y) }, root);
  }
  const shapePts = steps.map((s, i) => radarPoint(i, stepRadius(s)).map(f).join(',')).join(' ');
  svg('polygon', { class: 'radar__shape', points: shapePts }, root);
  steps.forEach((s, i) => {
    const [x, y] = radarPoint(i, stepRadius(s));
    const hot = s >= 3 && !serious;
    svg('circle', { class: `radar__dot${hot ? ' is-spicy' : ''}`, cx: f(x), cy: f(y), r: hot ? 7 : 5 }, root);
  });

  const full = svg('g', { class: 'radar__full' }, root);
  const short = svg('g', { class: 'radar__short' }, root);
  domains.forEach((dom, i) => {
    const t = radarAngle(i);
    const c = Math.cos(t);
    const [x, y] = radarPoint(i, g.labelR);
    const anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle';
    const words = dom.name.split(' ');
    const lines = i === 0 && words.length > 1 ? words : [dom.name];
    const lineH = 18;
    // Top label grows upward, bottom label grows downward, side labels centre on the axis.
    let y0;
    if (i === 0) y0 = y - 8 - lineH * lines.length;
    else if (i === 3) y0 = y + 18;
    else y0 = y - 4;
    const label = svg('text', { class: 'radar__label', 'text-anchor': anchor, x: f(x), y: f(y0) }, full);
    lines.forEach((ln, k) => {
      const ts = svg('tspan', { x: f(x), dy: k === 0 ? 0 : lineH }, label);
      ts.textContent = ln;
    });
    const band = svg('text', { class: 'radar__band', 'text-anchor': anchor, x: f(x), y: f(y0 + lineH * (lines.length - 1) + 17) }, full);
    band.textContent = bands[i].toUpperCase();
    // Short code: 24 units tall, so about 14px when the chart is 300px wide.
    const sy = i === 0 ? y - 10 : i === 3 ? y + 26 : y + 8;
    const code = svg('text', { class: 'radar__code', 'text-anchor': anchor, x: f(x), y: f(sy) }, short);
    code.textContent = dom.code;
  });
}
