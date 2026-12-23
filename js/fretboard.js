// Draws a guitar neck as SVG. Low E at the bottom, like tablature.
(function (global) {
  'use strict';

  const SVG = 'http://www.w3.org/2000/svg';
  const STRING_NAMES = ['E', 'A', 'D', 'G', 'B', 'E'];
  const INLAYS = [3, 5, 7, 9, 15];
  const GAP = 40; // between strings
  const TOP = 30;
  const LEFT = 34;
  const OPEN = 46; // room for open strings, left of the nut

  function node(name, attrs, text) {
    const n = document.createElementNS(SVG, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text != null) n.textContent = text;
    return n;
  }

  // from/to: first and last fret shown. from = 0 shows the nut and open strings.
  // dots: [{ string, fret, text, root, start }]   shapes: [[dot, dot, dot]] joined by a line.
  // numbers: false hides fret numbers, so an unanswered question gives nothing away.
  function draw({ from, to, dots = [], shapes = [], numbers = true, label }) {
    const open = from === 0;
    const first = open ? 1 : from;
    const count = to - first + 1;
    const width = count > 8 ? 62 : 88;
    const x0 = LEFT + (open ? OPEN : 0);
    const right = x0 + count * width;
    const bottom = TOP + 5 * GAP;
    const y = (string) => TOP + (5 - string) * GAP;
    const x = (fret) => (fret === 0 ? LEFT + OPEN / 2 : x0 + (fret - first + 0.5) * width);

    const svg = node('svg', { viewBox: `0 0 ${right + 10} ${bottom + 50}`, role: 'img', 'aria-label': label, class: count > 8 ? 'neck neck-long' : 'neck' });
    svg.append(node('rect', { x: x0, y: TOP - 12, width: right - x0, height: 5 * GAP + 24, class: 'board' }));

    for (let fret = first; fret <= to; fret++) {
      if (numbers && INLAYS.includes(fret)) svg.append(node('circle', { cx: x(fret), cy: TOP + 2.5 * GAP, r: 8, class: 'inlay' }));
      if (numbers && fret === 12) for (const row of [1.5, 3.5]) svg.append(node('circle', { cx: x(12), cy: TOP + row * GAP, r: 8, class: 'inlay' }));
      if (numbers) svg.append(node('text', { x: x(fret), y: bottom + 34, class: 'fret-number' }, fret));
    }
    for (let i = 0; i <= count; i++) {
      const at = x0 + i * width;
      svg.append(node('line', { x1: at, x2: at, y1: TOP - 12, y2: bottom + 12, class: i === 0 && first === 1 && numbers ? 'nut' : 'fret' }));
    }
    for (let s = 0; s < 6; s++) {
      svg.append(node('line', { x1: open ? LEFT : x0, x2: right, y1: y(s), y2: y(s), class: 'string', 'stroke-width': 2.6 - s * 0.32 }));
      svg.append(node('text', { x: 13, y: y(s), class: 'string-name' }, STRING_NAMES[s]));
    }
    for (const shape of shapes) {
      svg.append(node('polyline', { points: shape.map((d) => `${x(d.fret)},${y(d.string)}`).join(' '), class: 'shape' }));
    }
    for (const d of dots) {
      const [cx, cy] = [x(d.fret), y(d.string)];
      // Roots differ in shape as well as colour.
      svg.append(d.root
        ? node('rect', { x: cx - 17, y: cy - 17, width: 34, height: 34, rx: 8, class: 'dot root' })
        : node('circle', { cx, cy, r: 16.5, class: 'dot' }));
      if (d.start) svg.append(node('circle', { cx, cy, r: 24, class: 'start' }));
      svg.append(node('text', { x: cx, y: cy, class: d.root ? 'dot-text root-text' : 'dot-text' }, d.text));
    }
    return svg;
  }

  global.GP = Object.assign(global.GP || {}, { fretboard: { draw } });
})(window);
