// Three small charts for the progress page. Point, tap or use the arrow keys to read one mark;
// the words appear in the caption, so nothing depends on hovering.
(function (global) {
  'use strict';
  const { svg } = global.GP.dom;

  // Up to 100, axis steps a person would pick.
  const STEPS = [1, 2, 4, 5, 10, 20, 30, 40, 60, 90, 120, 180, 240, 300, 600, 1200, 3600];
  const axisTop = (max) => STEPS.find((s) => s >= max) || Math.ceil(max / 3600) * 3600;

  // marks: elements to highlight. locate(x, y): index of the mark nearest a point in drawing units.
  // move: how far each arrow key goes. say(index): shown in the caption; say(null) is the resting text.
  function explore(chart, { marks, locate, move, say, caption }) {
    let at = null;
    const show = (index) => {
      if (at !== null) marks[at].classList.remove('on');
      at = index;
      if (at !== null) marks[at].classList.add('on');
      caption.textContent = say(at);
    };
    const point = (event) => {
      const box = chart.getBoundingClientRect();
      const { width, height } = chart.viewBox.baseVal;
      show(locate((event.clientX - box.left) * width / box.width, (event.clientY - box.top) * height / box.height));
    };
    chart.addEventListener('pointermove', (event) => { if (event.pointerType === 'mouse') point(event); });
    chart.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse' && document.activeElement !== chart) show(null); });
    chart.addEventListener('click', point);
    chart.addEventListener('blur', () => show(null));
    chart.addEventListener('keydown', (event) => {
      if (!(event.key in move)) return;
      event.preventDefault();
      const next = at === null ? marks.length - 1 : at + move[event.key];
      if (next >= 0 && next < marks.length) show(next);
    });
    show(null);
  }

  const SIDEWAYS = { ArrowLeft: -1, ArrowRight: 1 };
  const nearest = (xs) => (x) => xs.reduce((best, v, i) => (Math.abs(v - x) < Math.abs(xs[best] - x) ? i : best), 0);

  // A year of days, one column a week, Sunday on top. days: [{ level: 0-4 }], ending today.
  // months: [[index of the first day of a month, name]]; weekdays: [[row, name]].
  function calendar({ days, firstRow, months, weekdays, label, say, caption }) {
    const PITCH = 16, SIZE = 13, LEFT = 34, TOP = 20;
    const column = (i) => Math.floor((i + firstRow) / 7);
    const row = (i) => (i + firstRow) % 7;
    const columns = column(days.length - 1) + 1;
    const marks = days.map(({ level }, i) => svg('rect', {
      x: LEFT + column(i) * PITCH, y: TOP + row(i) * PITCH, width: SIZE, height: SIZE, rx: 3, class: `day level-${level}`,
    }));
    const chart = svg('svg', { viewBox: `0 0 ${LEFT + columns * PITCH} ${TOP + 7 * PITCH}`, class: 'chart calendar', role: 'img', 'aria-label': label, tabindex: 0 },
      ...weekdays.map(([r, name]) => svg('text', { x: 0, y: TOP + r * PITCH + 10.5 }, name)),
      ...months.map(([i, name]) => svg('text', { x: LEFT + (column(i) + (row(i) ? 1 : 0)) * PITCH, y: 12 }, name)),
      ...marks);
    const clamp = (n, max) => Math.min(max, Math.max(0, n));
    explore(chart, {
      marks, say, caption,
      locate: (x, y) => clamp(clamp(Math.floor((x - LEFT) / PITCH), columns - 1) * 7 + clamp(Math.floor((y - TOP) / PITCH), 6) - firstRow, days.length - 1),
      move: { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 },
    });
    return chart;
  }

  const W = 360, H = 176, BASE = 148, HEAD = 22;

  // counts: one bar each. ticks: [[index, name]].
  function bars({ counts, ticks, label, say, caption }) {
    const pitch = W / counts.length;
    const middle = (i) => (i + 0.5) * pitch;
    const top = Math.max(...counts, 1);
    const marks = counts.map((n, i) => {
      const height = (n / top) * (BASE - HEAD);
      const [x, w, y] = [middle(i) - 8, 16, BASE - height];
      const r = Math.min(4, height);
      return svg('g', { class: 'bar' },
        n ? svg('path', { d: `M${x} ${BASE}V${y + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${BASE}z` }) : null,
        n ? svg('text', { x: middle(i), y: y - 7, 'text-anchor': 'middle' }, String(n)) : null);
    });
    const chart = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': label, tabindex: 0 },
      svg('line', { x1: 0, x2: W, y1: BASE + .5, y2: BASE + .5, class: 'axis' }),
      ...marks,
      ...ticks.map(([i, name]) => svg('text', { x: i === 0 ? 0 : i === counts.length - 1 ? W : middle(i), y: BASE + 20, 'text-anchor': i === 0 ? 'start' : i === counts.length - 1 ? 'end' : 'middle', class: 'quiet' }, name)));
    explore(chart, { marks, say, caption, locate: nearest(counts.map((_, i) => middle(i))), move: SIDEWAYS });
    return chart;
  }

  // points: [{ x: 0-1, value }]. top: value at the top line, or null to choose one.
  function line({ points, top, format, ends, label, say, caption }) {
    const LEFT = 44, RIGHT = W - 8;
    const high = top || axisTop(Math.max(...points.map((p) => p.value)));
    const x = (p) => LEFT + 6 + p.x * (RIGHT - LEFT - 6);
    const y = (v) => BASE - (v / high) * (BASE - HEAD);
    const marks = points.map((p) => svg('g', { class: 'point' },
      svg('line', { x1: x(p), x2: x(p), y1: HEAD, y2: BASE, class: 'guide' }),
      svg('circle', { cx: x(p), cy: y(p.value), r: 4 })));
    const chart = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': label, tabindex: 0 },
      ...[0, high / 2, high].flatMap((v) => [
        svg('line', { x1: LEFT, x2: W, y1: y(v) + .5, y2: y(v) + .5, class: 'axis' }),
        svg('text', { x: LEFT - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'quiet' }, format(v))]),
      svg('polyline', { points: points.map((p) => `${x(p)},${y(p.value)}`).join(' '), class: 'trend' }),
      ...marks,
      svg('text', { x: LEFT, y: BASE + 20, class: 'quiet' }, ends[0]),
      svg('text', { x: W, y: BASE + 20, 'text-anchor': 'end', class: 'quiet' }, ends[1]));
    explore(chart, { marks, say, caption, locate: nearest(points.map(x)), move: SIDEWAYS });
    return chart;
  }

  global.GP = Object.assign(global.GP || {}, { charts: { calendar, bars, line } });
})(window);
